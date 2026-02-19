import { eq, and } from "drizzle-orm";
import { createId } from "../../db/schema/common";
import { createDb } from "../../db";
import {
  courses,
  courseApprovedSnapshots,
  enrollments,
} from "../../db/schema";
import { EnrollmentsRepository } from "./repository";
import { createCheckoutSession, retrieveCheckoutSession, createRefund } from "../../lib/stripe";
import { NotFoundError, ConflictError } from "../../shared/errors";
import type { Env } from "../../config";
import type { CreateCheckoutInput, BillingInfoInput } from "./schemas";
import { AdminCouponsRepository } from "../admin/coupons/repository";

export class EnrollmentsService {
  constructor(
    private repo: EnrollmentsRepository,
    private env: Env
  ) {}

  async createCheckout(userId: string, userEmail: string, input: CreateCheckoutInput) {
    const { courseId, billingInfo, couponCode } = input;
    const db = createDb(this.env.DB);

    const [courseRow] = await db
      .select({
        id: courses.id,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        price: courseApprovedSnapshots.price,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .where(
        and(eq(courses.id, courseId), eq(courses.status, "published"))
      )
      .limit(1);

    if (!courseRow) {
      throw new NotFoundError("Course", courseId);
    }

    let finalPrice = courseRow.price;
    let couponId: string | undefined;

    if (couponCode?.trim()) {
      const couponsRepo = new AdminCouponsRepository(db);
      const coupon = await couponsRepo.findByCode(couponCode.trim());
      if (!coupon) {
        throw new ConflictError("Invalid coupon code");
      }
      if (!coupon.active) {
        throw new ConflictError("Coupon is not active");
      }
      const now = new Date().toISOString();
      if (coupon.validFrom && now < coupon.validFrom) {
        throw new ConflictError("Coupon is not yet valid");
      }
      if (coupon.validUntil && now > coupon.validUntil) {
        throw new ConflictError("Coupon has expired");
      }
      if (coupon.minPurchase > 0 && courseRow.price < coupon.minPurchase) {
        throw new ConflictError(`Minimum purchase of ${coupon.minPurchase} required for this coupon`);
      }
      if (coupon.maxUses != null && (coupon.usesCount ?? 0) >= coupon.maxUses) {
        throw new ConflictError("Coupon has reached maximum uses");
      }

      if (coupon.discountType === "percentage") {
        const discount = (courseRow.price * coupon.discountValue) / 100;
        finalPrice = Math.max(0, courseRow.price - discount);
      } else {
        finalPrice = Math.max(0, courseRow.price - coupon.discountValue);
      }
      couponId = coupon.id;
    }

    const priceCents = Math.round(finalPrice * 100);
    if (priceCents <= 0) {
      throw new ConflictError("Use enroll-free for free courses");
    }

    const existing = await this.repo.findEnrollmentByUserAndCourse(userId, courseId);
    if (existing) {
      throw new ConflictError("Already enrolled in this course");
    }

    const secretKey = this.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error("Stripe is not configured");
    }

    const metadata: Record<string, string> = { courseId, userId };
    if (couponId) metadata.couponId = couponId;

    const appUrl = (this.env.APP_URL ?? "http://localhost:5173").replace(/\/$/, "");
    const session = await createCheckoutSession(secretKey, {
      successUrl: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${appUrl}/courses/${courseId}`,
      mode: "payment",
      clientReferenceId: userId,
      metadata,
      customerEmail: userEmail,
      lineItems: [
        {
          quantity: 1,
          priceData: {
            currency: "usd",
            unitAmount: priceCents,
            productData: {
              name: courseRow.title,
              description: courseRow.description?.slice(0, 500),
              images: courseRow.thumbnailUrl ? [courseRow.thumbnailUrl] : undefined,
            },
          },
        },
      ],
    });

    return { checkoutUrl: session.url, sessionId: session.id };
  }

  async enrollFree(userId: string, courseId: string) {
    const db = createDb(this.env.DB);

    const [courseRow] = await db
      .select({ id: courses.id, price: courseApprovedSnapshots.price })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .where(
        and(eq(courses.id, courseId), eq(courses.status, "published"))
      )
      .limit(1);

    if (!courseRow) {
      throw new NotFoundError("Course", courseId);
    }

    if (courseRow.price > 0) {
      throw new ConflictError("Use checkout for paid courses");
    }

    const existing = await this.repo.findEnrollmentByUserAndCourse(userId, courseId);
    if (existing) {
      throw new ConflictError("Already enrolled in this course");
    }

    const id = createId();
    await this.repo.createEnrollment({
      id,
      userId,
      courseId,
      amountPaid: 0,
    });

    return { enrollmentId: id };
  }

  /**
   * Fallback: when user lands on success page, confirm session with Stripe
   * and create enrollment if webhook didn't run (e.g. local dev without Stripe CLI).
   * Returns { created, enrollmentId?, courseId? } when enrollment was created.
   */
  async confirmSessionAndEnroll(
    userId: string,
    sessionId: string
  ): Promise<{ created: boolean; enrollmentId?: string; courseId?: string }> {
    const existing = await this.repo.findEnrollmentByStripeSession(sessionId);
    if (existing) return { created: false };

    const secretKey = this.env.STRIPE_SECRET_KEY;
    if (!secretKey) return { created: false };

    const session = await retrieveCheckoutSession(secretKey, sessionId);
    if (!session) return { created: false };
    if (session.status !== "complete" || session.payment_status !== "paid")
      return { created: false };

    if (session.metadata?.userId !== userId) return { created: false };

    const result = await this.createEnrollmentFromStripeSession(session);
    return result.created
      ? { created: true, enrollmentId: result.enrollmentId, courseId: result.courseId }
      : { created: false };
  }

  async createEnrollmentFromStripeSession(session: {
    id: string;
    metadata?: { userId?: string; courseId?: string };
    amount_total?: number;
    payment_intent?: string;
  }): Promise<
    | { created: true; enrollmentId: string; courseId: string }
    | { created: false }
  > {
    const userId = session.metadata?.userId;
    const courseId = session.metadata?.courseId;
    if (!userId || !courseId) {
      throw new Error("Invalid session metadata: missing userId or courseId");
    }

    const existing = await this.repo.findEnrollmentByUserAndCourse(userId, courseId);
    if (existing) {
      return { created: false };
    }

    const id = createId();
    const amountPaid = (session.amount_total ?? 0) / 100;
    await this.repo.createEnrollment({
      id,
      userId,
      courseId,
      amountPaid,
      stripeCheckoutSessionId: session.id,
      stripePaymentIntentId: session.payment_intent ?? undefined,
    });

    return { created: true, enrollmentId: id, courseId };
  }

  async requestRefund(userId: string, enrollmentId: string): Promise<void> {
    const row = await this.repo.getEnrollmentRowById(enrollmentId, userId);
    if (!row) {
      throw new NotFoundError("Enrollment", enrollmentId);
    }
    if (row.status !== "active") {
      throw new ConflictError("Enrollment is not active");
    }
    if (row.amountPaid <= 0) {
      throw new ConflictError("Free courses cannot be refunded");
    }

    const enrolledAt = new Date(row.enrolledAt);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    if (enrolledAt < thirtyDaysAgo) {
      throw new ConflictError("Refund period has expired (30 days)");
    }

    if (!row.stripePaymentIntentId) {
      throw new ConflictError("Refund not available for this purchase");
    }
    const secretKey = this.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error("Stripe is not configured");
    }
    await createRefund(secretKey, row.stripePaymentIntentId);
    await this.repo.updateEnrollmentStatus(enrollmentId, userId, "refunded");
  }
}
