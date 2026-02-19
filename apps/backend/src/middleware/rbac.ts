import type { Context, Next } from "hono";
import { ForbiddenError } from "../shared/errors";
import type { AuthVariables } from "./auth";

type Role = "student" | "instructor" | "admin" | "support" | "finance" | "corporate_admin";

export function requireRoles(...allowedRoles: Role[]) {
  return async (c: Context<{ Variables: AuthVariables }>, next: Next) => {
    const user = c.get("user");
    if (!user) {
      throw new ForbiddenError("Authentication required");
    }
    if (!allowedRoles.includes(user.role as Role)) {
      throw new ForbiddenError(
        `Access denied. Required role: ${allowedRoles.join(" or ")}`
      );
    }
    await next();
  };
}
