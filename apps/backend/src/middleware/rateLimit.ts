/**
 * Conceptual rate limit for admin routes.
 * Uses KV for distributed state (Cloudflare Workers).
 * In production, consider Cloudflare Rate Limiting rules or a dedicated rate limit service.
 */
import type { Context, Next } from "hono";
import type { Env } from "../config";

const ADMIN_RATE_LIMIT_KEY = "admin:ratelimit:";
const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 100; // per window per IP

export function adminRateLimitMiddleware() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const ip = c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? "unknown";
    const key = `${ADMIN_RATE_LIMIT_KEY}${ip}`;
    const kv = c.env.KV;

    try {
      const data = await kv.get<{ count: number; resetAt: number }>(key, "json");
      const now = Date.now();

      if (!data) {
        await kv.put(key, JSON.stringify({ count: 1, resetAt: now + WINDOW_MS }), {
          expirationTtl: Math.ceil(WINDOW_MS / 1000),
        });
        return next();
      }

      if (now > data.resetAt) {
        await kv.put(key, JSON.stringify({ count: 1, resetAt: now + WINDOW_MS }), {
          expirationTtl: Math.ceil(WINDOW_MS / 1000),
        });
        return next();
      }

      if (data.count >= MAX_REQUESTS) {
        return c.json(
          { success: false, error: { message: "Too many requests", code: "RATE_LIMIT" } },
          429
        );
      }

      await kv.put(
        key,
        JSON.stringify({ count: data.count + 1, resetAt: data.resetAt }),
        { expirationTtl: Math.ceil((data.resetAt - now) / 1000) }
      );
      return next();
    } catch {
      // If KV fails, allow request (fail open for availability)
      return next();
    }
  };
}

const INSTRUCTOR_ANALYTICS_RATE_LIMIT_KEY = "instructor:analytics:ratelimit:";
const INSTRUCTOR_WINDOW_MS = 60_000; // 1 minute
const INSTRUCTOR_MAX_REQUESTS = 60; // per window per IP (analytics can be heavier)

export function instructorAnalyticsRateLimitMiddleware() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const ip = c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? "unknown";
    const key = `${INSTRUCTOR_ANALYTICS_RATE_LIMIT_KEY}${ip}`;
    const kv = c.env.KV;

    try {
      const data = await kv.get<{ count: number; resetAt: number }>(key, "json");
      const now = Date.now();

      if (!data) {
        await kv.put(key, JSON.stringify({ count: 1, resetAt: now + INSTRUCTOR_WINDOW_MS }), {
          expirationTtl: Math.ceil(INSTRUCTOR_WINDOW_MS / 1000),
        });
        return next();
      }

      if (now > data.resetAt) {
        await kv.put(key, JSON.stringify({ count: 1, resetAt: now + INSTRUCTOR_WINDOW_MS }), {
          expirationTtl: Math.ceil(INSTRUCTOR_WINDOW_MS / 1000),
        });
        return next();
      }

      if (data.count >= INSTRUCTOR_MAX_REQUESTS) {
        return c.json(
          { success: false, error: { message: "Too many requests", code: "RATE_LIMIT" } },
          429
        );
      }

      await kv.put(
        key,
        JSON.stringify({ count: data.count + 1, resetAt: data.resetAt }),
        { expirationTtl: Math.ceil((data.resetAt - now) / 1000) }
      );
      return next();
    } catch {
      return next();
    }
  };
}
