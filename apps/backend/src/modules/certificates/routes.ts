import { Hono } from "hono";
import { createDb } from "../../db";
import { CertificatesRepository } from "./repository";
import { CertificatesService } from "./service";
import { authMiddleware } from "../../middleware/auth";
import { successResponse } from "../../shared/responses";
import type { Env } from "../../config";

function createCertificatesRepo(env: Env) {
  const db = createDb(env.DB);
  return new CertificatesRepository(db);
}

export function createCertificatesRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/enrollments/:enrollmentId/certificate", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const user = c.get("user") as { sub: string };
    const repo = createCertificatesRepo(env);
    const service = new CertificatesService(repo, env);
    try {
      const cert = await service.getOrCreate(enrollmentId, user.sub);
      return successResponse(c, cert);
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

export function createCertificateValidationRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/validate/:certificateNumber", async (c) => {
    const certificateNumber = c.req.param("certificateNumber");
    const repo = createCertificatesRepo(env);
    const service = new CertificatesService(repo, env);
    const result = await service.validate(certificateNumber);
    if (!result) {
      return c.json({ valid: false, error: "Certificate not found" }, 404);
    }
    return successResponse(c, result);
  });

  return app;
}
