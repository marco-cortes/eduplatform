import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { requestIdMiddleware } from "./middleware/requestId";
import { errorHandler } from "./middleware/errorHandler";
import { createAuthRouter } from "./modules/auth/routes";
import { createMediaRouter } from "./modules/media/routes";
import { createInstructorRouter } from "./modules/instructors/routes";
import { createInstructorRatingsRouter } from "./modules/instructor-ratings/routes";
import { createCourseRouter } from "./modules/courses/routes";
import { createDiscoveryRouter } from "./modules/discovery/routes";
import {
  createEnrollmentsRouter,
  createBillingRouter,
  createStripeWebhookRouter,
} from "./modules/enrollments/routes";
import { createProgressRouter } from "./modules/progress/routes";
import {
  createCertificatesRouter,
  createCertificateValidationRouter,
} from "./modules/certificates/routes";
import { createReviewsRouter } from "./modules/reviews/routes";
import { createCommentsRouter } from "./modules/comments/routes";
import { createNotificationsRouter } from "./modules/notifications/routes";
import { createAdminRouter } from "./modules/admin/routes";
import { createCmsPublicRouter } from "./modules/admin/cms/public-routes";
import type { Env } from "./config";

export function createApp(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.use("*", requestIdMiddleware);
  app.use("*", logger());

  const corsOrigins = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
    : env.ENVIRONMENT === "production"
      ? (env.APP_URL ? [env.APP_URL] : [])
      : ["http://localhost:5173", "http://127.0.0.1:5173"];

  const origin = corsOrigins.length > 0 ? corsOrigins : ["http://localhost:5173"];

  app.use(
    "*",
    cors({
      origin,
      credentials: true,
    })
  );

  app.get("/health", (c) => c.json({ status: "ok", timestamp: new Date().toISOString() }));

  app.route("/api/auth", createAuthRouter(env));
  app.route("/api/media", createMediaRouter(env));
  app.route("/api/instructors", createInstructorRouter(env));
  app.route("/api/instructor-ratings", createInstructorRatingsRouter(env));
  app.route("/api/courses", createCourseRouter(env));
  app.route("/api/discover", createDiscoveryRouter(env));
  app.route("/api/enrollments", createEnrollmentsRouter(env));
  app.route("/api/billing", createBillingRouter(env));
  app.route("/api/progress", createProgressRouter(env));
  app.route("/api/certificates", createCertificatesRouter(env));
  app.route("/api/certificates", createCertificateValidationRouter(env));
  app.route("/api/reviews", createReviewsRouter(env));
  app.route("/api/comments", createCommentsRouter(env));
  app.route("/api/notifications", createNotificationsRouter(env));
  app.route("/api/webhooks", createStripeWebhookRouter(env));
  app.route("/api/admin", createAdminRouter(env));
  app.route("/api", createCmsPublicRouter(env));

  app.onError(errorHandler);

  return app;
}
