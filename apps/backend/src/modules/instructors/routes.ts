import { Hono } from "hono";
import { createDb } from "../../db";
import { InstructorService } from "./service";
import { createInstructorAnalyticsRouter } from "../instructor-analytics/routes";
import { DiscoveryRepository } from "../discovery/repository";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { successResponse } from "../../shared/responses";
import {
  registerInstructorSchema,
  approveInstructorSchema,
  rejectInstructorSchema,
} from "./schemas";
import { authMiddleware } from "../../middleware/auth";
import { requireRoles } from "../../middleware/rbac";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

function createInstructorService(env: Env) {
  const db = createDb(env.DB);
  const notifRepo = new NotificationsRepository(db);
  const notifService = new NotificationsService(notifRepo);
  return new InstructorService(
    db,
    env.RESEND_API_KEY ?? "",
    env.APP_URL ?? "http://localhost:5173",
    notifService
  );
}

function getRequestMeta(c: {
  req: { header: (name: string) => string | undefined };
}) {
  return {
    ip:
      c.req.header("cf-connecting-ip") ??
      c.req.header("x-forwarded-for") ??
      "unknown",
    ua: c.req.header("user-agent") ?? "",
  };
}

export function createInstructorRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.route("/analytics", createInstructorAnalyticsRouter(env));

  app.get("/:id/public", async (c) => {
    const instructorId = c.req.param("id");
    const db = createDb(env.DB);
    const repo = new DiscoveryRepository(db);
    const profile = await repo.getInstructorPublicProfile(instructorId);
    if (!profile) {
      return c.json({ success: false, error: { message: "Instructor not found" } }, 404);
    }
    return successResponse(c, profile);
  });

  app.post("/register", async (c) => {
    const body = await c.req.json();
    const input = registerInstructorSchema.parse(body);
    const service = createInstructorService(env);
    const result = await service.registerInstructor(input);
    return successResponse(c, result, 201);
  });

  const adminApp = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware)
    .use("*", requireRoles("admin"));

  adminApp.get("/pending", async (c) => {
    const service = createInstructorService(env);
    const list = await service.listPendingApplications();
    return successResponse(c, { applications: list });
  });

  adminApp.get("/applications", async (c) => {
    const service = createInstructorService(env);
    const status = c.req.query("status") as "pending" | "approved" | "rejected" | undefined;
    const search = c.req.query("search");
    const list = await service.listApplications({
      ...(status && { status }),
      ...(search && { search }),
    });
    return successResponse(c, { applications: list });
  });

  adminApp.get("/applications/:id", async (c) => {
    const id = c.req.param("id");
    const service = createInstructorService(env);
    const app = await service.getApplicationById(id);
    return successResponse(c, app);
  });

  adminApp.post("/approve", async (c) => {
    const body = await c.req.json();
    const { applicationId } = approveInstructorSchema.parse(body);
    const user = c.get("user");
    const service = createInstructorService(env);
    await service.approveInstructor(applicationId, user.sub);
    return successResponse(c, { success: true });
  });

  adminApp.post("/reject", async (c) => {
    const body = await c.req.json();
    const input = rejectInstructorSchema.parse(body);
    const user = c.get("user");
    const service = createInstructorService(env);
    await service.rejectInstructor(
      input.applicationId,
      user.sub,
      input.reason
    );
    return successResponse(c, { success: true });
  });

  app.route("/admin", adminApp);

  return app;
}
