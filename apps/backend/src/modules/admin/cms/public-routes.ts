import { Hono } from "hono";
import { createDb } from "../../../db";
import { successResponse } from "../../../shared/responses";
import { NotFoundError } from "../../../shared/errors";
import { AdminCmsRepository } from "./repository";
import type { Env } from "../../../config";

/** Public routes for CMS pages - no auth required */
export function createCmsPublicRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();
  const db = createDb(env.DB);

  // Soporta sub-rutas: /pages/about, /pages/about/team, etc. Slug puede incluir /
  app.get("/pages/:slug{[^?]+}", async (c) => {
    const slug = decodeURIComponent(c.req.param("slug").replace(/\/$/, ""));
    const repo = new AdminCmsRepository(db);
    const page = await repo.findBySlug(slug, true); // published only
    if (!page) throw new NotFoundError("Page", slug);
    return successResponse(c, {
      slug: page.slug,
      title: page.title,
      content: page.content,
      metaDescription: page.metaDescription,
    });
  });

  return app;
}
