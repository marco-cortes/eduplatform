import { Hono } from "hono";
import { createDb } from "../../db";
import { EnrollmentsRepository } from "./repository";
import { EnrollmentsService } from "./service";
import { ProgressRepository } from "../progress/repository";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { authMiddleware } from "../../middleware/auth";
import { successResponse } from "../../shared/responses";
import { createCheckoutSchema, enrollFreeSchema, billingInfoSchema } from "./schemas";
import { constructWebhookEvent } from "../../lib/stripe";
import type { Env } from "../../config";

function createEnrollmentsRepo(env: Env) {
  const db = createDb(env.DB);
  return new EnrollmentsRepository(db);
}

function createProgressRepo(env: Env) {
  const db = createDb(env.DB);
  return new ProgressRepository(db);
}

export function createEnrollmentsRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.post("/validate-coupon", async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const { code, courseId, amount } = (body as { code?: string; courseId?: string; amount?: number });
    if (!code || !courseId || typeof amount !== "number") {
      return c.json({ success: false, error: { message: "code, courseId and amount are required" } }, 400);
    }
    const db = createDb(env.DB);
    const { AdminCouponsRepository } = await import("../admin/coupons/repository");
    const couponsRepo = new AdminCouponsRepository(db);
    const coupon = await couponsRepo.findByCode(code.trim());
    if (!coupon || !coupon.active) {
      return successResponse(c, { valid: false, message: "Invalid or inactive coupon" });
    }
    const now = new Date().toISOString();
    if (coupon.validFrom && now < coupon.validFrom) {
      return successResponse(c, { valid: false, message: "Coupon is not yet valid" });
    }
    if (coupon.validUntil && now > coupon.validUntil) {
      return successResponse(c, { valid: false, message: "Coupon has expired" });
    }
    if (coupon.minPurchase > 0 && amount < coupon.minPurchase) {
      return successResponse(c, {
        valid: false,
        message: `Minimum purchase of ${coupon.minPurchase} required`,
      });
    }
    if (coupon.maxUses != null && (coupon.usesCount ?? 0) >= coupon.maxUses) {
      return successResponse(c, { valid: false, message: "Coupon has reached maximum uses" });
    }
    let finalAmount = amount;
    if (coupon.discountType === "percentage") {
      finalAmount = Math.max(0, amount - (amount * coupon.discountValue) / 100);
    } else {
      finalAmount = Math.max(0, amount - coupon.discountValue);
    }
    return successResponse(c, {
      valid: true,
      discountedAmount: finalAmount,
      discountLabel:
        coupon.discountType === "percentage"
          ? `${coupon.discountValue}% off`
          : `${coupon.discountValue} off`,
    });
  });

  app.get("/check", authMiddleware, async (c) => {
    const courseId = c.req.query("courseId");
    if (!courseId) {
      return c.json({ success: false, error: { message: "courseId required" } }, 400);
    }
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const enrollment = await repo.findEnrollmentByUserAndCourse(user.sub, courseId);
    return successResponse(c, {
      enrolled: !!enrollment,
      enrollmentId: enrollment?.id ?? undefined,
    });
  });

  app.post("/checkout", authMiddleware, async (c) => {
    const body = await c.req.json();
    const input = createCheckoutSchema.parse(body);
    const user = c.get("user") as { sub: string; email?: string };
    const userEmail = user.email ?? "";
    const repo = createEnrollmentsRepo(env);
    const service = new EnrollmentsService(repo, env);
    const result = await service.createCheckout(user.sub, userEmail, input);
    return successResponse(c, result);
  });

  app.post("/confirm-session", authMiddleware, async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { sessionId?: string };
    const sessionId = body.sessionId ?? c.req.query("session_id");
    if (!sessionId || typeof sessionId !== "string") {
      return c.json({ success: false, error: { message: "session_id required" } }, 400);
    }
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const service = new EnrollmentsService(repo, env);
    try {
      const result = await service.confirmSessionAndEnroll(user.sub, sessionId);
      if (result.created && result.enrollmentId && result.courseId) {
        const notifRepo = new NotificationsRepository(createDb(env.DB));
        const notifService = new NotificationsService(notifRepo);
        await notifService.create({
          userId: user.sub,
          type: "purchase_success",
          title: "Compra exitosa",
          body: "Tu compra se ha completado correctamente.",
          metadata: {
            enrollmentId: result.enrollmentId,
            courseId: result.courseId,
          },
        });
      }
      return successResponse(c, { created: result.created });
    } catch (e) {
      console.error("Confirm session error:", e);
      return c.json({ success: false, error: { message: "Could not confirm session" } }, 500);
    }
  });

  app.post("/enroll-free", authMiddleware, async (c) => {
    const body = await c.req.json();
    const input = enrollFreeSchema.parse(body);
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const service = new EnrollmentsService(repo, env);
    const result = await service.enrollFree(user.sub, input.courseId);
    if (result.enrollmentId) {
      const notifRepo = new NotificationsRepository(createDb(env.DB));
      const notifService = new NotificationsService(notifRepo);
      await notifService.create({
        userId: user.sub,
        type: "purchase_success",
        title: "Inscripción exitosa",
        body: "Te has inscrito correctamente al curso.",
        metadata: { enrollmentId: result.enrollmentId, courseId: input.courseId },
      });
    }
    return successResponse(c, result, 201);
  });

  app.get("/my-courses", authMiddleware, async (c) => {
    const user = c.get("user") as { sub: string };
    const enrollmentsRepo = createEnrollmentsRepo(env);
    const progressRepo = createProgressRepo(env);
    const rows = await enrollmentsRepo.getEnrollmentsByUser(user.sub);
    const enrollments = await Promise.all(
      rows.map(async (row) => {
        const progress = await progressRepo.getProgressSummary(row.id, row.courseId);
        return {
          ...row,
          percent: progress.percent,
          completedCount: progress.completedCount,
          totalLessons: progress.totalLessons,
          isCompleted: progress.isCompleted,
        };
      })
    );
    return successResponse(c, { enrollments });
  });

  app.get("/my-courses/:enrollmentId", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const enrollment = await repo.getEnrollmentById(enrollmentId, user.sub);
    if (!enrollment) {
      return c.json({ success: false, error: { message: "Enrollment not found" } }, 404);
    }
    return successResponse(c, enrollment);
  });

  app.post("/my-courses/:enrollmentId/refund", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const service = new EnrollmentsService(repo, env);
    try {
      await service.requestRefund(user.sub, enrollmentId);
      return successResponse(c, { success: true });
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment not found" } }, 404);
      }
      if ((e as { name?: string }).name === "ConflictError") {
        return c.json({ success: false, error: { message: (e as Error).message } }, 409);
      }
      throw e;
    }
  });

  return app;
}

export function createBillingRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/info", authMiddleware, async (c) => {
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const info = await repo.getBillingInfoByUserId(user.sub);
    return successResponse(c, info ?? null);
  });

  app.put("/info", authMiddleware, async (c) => {
    const body = await c.req.json();
    const input = billingInfoSchema.parse(body);
    const user = c.get("user") as { sub: string };
    const repo = createEnrollmentsRepo(env);
    const { createId } = await import("../../db/schema/common");
    const id = createId();
    await repo.upsertBillingInfo(id, user.sub, {
      companyName: input.companyName,
      taxId: input.taxId,
      taxIdType: input.taxIdType,
      addressLine1: input.addressLine1,
      addressLine2: input.addressLine2,
      city: input.city,
      stateProvince: input.stateProvince,
      postalCode: input.postalCode,
      country: input.country,
    });
    return successResponse(c, { success: true });
  });

  return app;
}

export function createStripeWebhookRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.post("/stripe/webhook", async (c) => {
    const secret = env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      return c.json({ error: "Webhook not configured" }, 500);
    }

    const rawBody = await c.req.raw.clone().arrayBuffer();
    const signature = c.req.header("stripe-signature");

    let event: { type: string; data: { object: Record<string, unknown> } };
    try {
      event = await constructWebhookEvent(rawBody, signature, secret);
    } catch (e) {
      return c.json({ error: "Invalid signature" }, 400);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as {
        id: string;
        metadata?: { userId?: string; courseId?: string; couponId?: string };
        amount_total?: number;
        payment_intent?: string;
      };
      const db = createDb(env.DB);
      const repo = createEnrollmentsRepo(env);
      const service = new EnrollmentsService(repo, env);
      try {
        const result = await service.createEnrollmentFromStripeSession(session);
        if (result.created) {
          if (session.metadata?.couponId) {
            const { AdminCouponsRepository } = await import("../admin/coupons/repository");
            const couponsRepo = new AdminCouponsRepository(db);
            await couponsRepo.incrementUsesCount(session.metadata.couponId);
          }
          if (result.enrollmentId && result.courseId && session.metadata?.userId) {
            const notifRepo = new NotificationsRepository(db);
            const notifService = new NotificationsService(notifRepo);
            await notifService.create({
              userId: session.metadata.userId,
              type: "purchase_success",
              title: "Compra exitosa",
              body: "Tu compra se ha completado correctamente.",
              metadata: {
                enrollmentId: result.enrollmentId,
                courseId: result.courseId,
              },
            });
          }
        }
      } catch (e) {
        console.error("Webhook enrollment error:", e);
        return c.json({ error: "Enrollment failed" }, 500);
      }
    }

    return c.json({ received: true });
  });

  return app;
}
