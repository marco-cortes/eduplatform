import type { Context, Next } from "hono";
import { getCookie, deleteCookie } from "hono/cookie";
import { verifyToken, type JWTPayload } from "../lib/jwt";
import { UnauthorizedError } from "../shared/errors";

export type AuthVariables = {
  user: JWTPayload;
};

export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");
  const token =
    authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : getCookie(c, "access_token");

  if (!token) {
    throw new UnauthorizedError("No token provided");
  }

  const secret = c.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }

  try {
    const payload = await verifyToken(token, secret);
    if (payload.type !== "access") {
      throw new UnauthorizedError("Invalid token type");
    }
    c.set("user", payload);
    await next();
  } catch {
    deleteCookie(c, "access_token");
    throw new UnauthorizedError("Invalid or expired token");
  }
}

export function optionalAuth(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");
  const token =
    authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : getCookie(c, "access_token");

  if (!token) {
    return next();
  }

  const secret = c.env.JWT_SECRET;
  if (!secret) {
    return next();
  }

  return verifyToken(token, secret)
    .then((payload) => {
      if (payload.type === "access") {
        c.set("user", payload);
      }
      return next();
    })
    .catch(() => next());
}
