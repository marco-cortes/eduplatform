import { eq, and } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  enrollments,
  userBillingInfo,
  courses,
  courseApprovedSnapshots,
  userProfiles,
  users,
} from "../../db/schema";

export type BillingInfoRow = typeof userBillingInfo.$inferSelect;
export type EnrollmentRow = typeof enrollments.$inferSelect;

export class EnrollmentsRepository {
  constructor(private db: DrizzleDB) {}

  async findEnrollmentByUserAndCourse(userId: string, courseId: string) {
    const [row] = await this.db
      .select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, userId),
          eq(enrollments.courseId, courseId),
          eq(enrollments.status, "active")
        )
      )
      .limit(1);
    return row ?? null;
  }

  async findEnrollmentByStripeSession(sessionId: string) {
    const [row] = await this.db
      .select()
      .from(enrollments)
      .where(eq(enrollments.stripeCheckoutSessionId, sessionId))
      .limit(1);
    return row ?? null;
  }

  async createEnrollment(data: {
    id: string;
    userId: string;
    courseId: string;
    amountPaid: number;
    currency?: string;
    stripeCheckoutSessionId?: string;
    stripePaymentIntentId?: string;
    billingInfoId?: string;
  }) {
    await this.db.insert(enrollments).values({
      id: data.id,
      userId: data.userId,
      courseId: data.courseId,
      amountPaid: data.amountPaid,
      currency: data.currency ?? "usd",
      stripeCheckoutSessionId: data.stripeCheckoutSessionId,
      stripePaymentIntentId: data.stripePaymentIntentId,
      billingInfoId: data.billingInfoId,
    });
  }

  async getEnrolledUserIdsByCourse(courseId: string): Promise<string[]> {
    const rows = await this.db
      .select({ userId: enrollments.userId })
      .from(enrollments)
      .where(and(eq(enrollments.courseId, courseId), eq(enrollments.status, "active")));
    return rows.map((r) => r.userId);
  }

  async getEnrollmentsByUser(userId: string) {
    return this.db
      .select({
        id: enrollments.id,
        courseId: enrollments.courseId,
        status: enrollments.status,
        amountPaid: enrollments.amountPaid,
        currency: enrollments.currency,
        enrolledAt: enrollments.enrolledAt,
        title: courseApprovedSnapshots.title,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        instructorName: userProfiles.displayName,
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(and(eq(enrollments.userId, userId), eq(enrollments.status, "active")));
  }

  async getEnrollmentRowById(enrollmentId: string, userId: string) {
    const [row] = await this.db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.id, enrollmentId), eq(enrollments.userId, userId)))
      .limit(1);
    return row ?? null;
  }

  async updateEnrollmentStatus(enrollmentId: string, userId: string, status: "active" | "cancelled" | "refunded") {
    await this.db
      .update(enrollments)
      .set({ status })
      .where(and(eq(enrollments.id, enrollmentId), eq(enrollments.userId, userId)));
  }

  async getEnrollmentById(enrollmentId: string, userId: string) {
    const conditions = and(
      eq(enrollments.id, enrollmentId),
      eq(enrollments.userId, userId)
    );
    const [row] = await this.db
      .select({
        id: enrollments.id,
        courseId: enrollments.courseId,
        status: enrollments.status,
        amountPaid: enrollments.amountPaid,
        enrolledAt: enrollments.enrolledAt,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        instructorName: userProfiles.displayName,
        instructorId: courses.instructorId,
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(conditions)
      .limit(1);
    return row ?? null;
  }

  async getBillingInfoByUserId(userId: string) {
    const [row] = await this.db
      .select()
      .from(userBillingInfo)
      .where(eq(userBillingInfo.userId, userId))
      .limit(1);
    return row ?? null;
  }

  async upsertBillingInfo(
    id: string,
    userId: string,
    data: {
      companyName?: string;
      taxId?: string;
      taxIdType?: string;
      addressLine1: string;
      addressLine2?: string;
      city: string;
      stateProvince?: string;
      postalCode: string;
      country: string;
    }
  ) {
    const existing = await this.getBillingInfoByUserId(userId);
    const values = {
      companyName: data.companyName ?? null,
      taxId: data.taxId ?? null,
      taxIdType: data.taxIdType ?? null,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 ?? null,
      city: data.city,
      stateProvince: data.stateProvince ?? null,
      postalCode: data.postalCode,
      country: data.country,
      updatedAt: new Date().toISOString(),
    };
    if (existing) {
      await this.db
        .update(userBillingInfo)
        .set(values)
        .where(eq(userBillingInfo.id, existing.id));
      return existing.id;
    }
    await this.db.insert(userBillingInfo).values({
      id,
      userId,
      ...values,
    });
    return id;
  }
}
