import { Hono } from "hono";
import { createDb } from "../../db";
import { AuthService } from "./service";
import { successResponse } from "../../shared/responses";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  mfaDisableSchema,
  updateProfileSchema,
  verifyEmailSchema,
  mfaVerifySchema,
  mfaSetupVerifySchema,
  revokeSessionSchema,
} from "./schemas";
import {
  getGoogleAuthUrl,
  exchangeGoogleCode,
  getGoogleProfile,
  getFacebookAuthUrl,
  exchangeFacebookCode,
  getFacebookProfile,
} from "../../lib/oauth";
import { authMiddleware } from "../../middleware/auth";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

function createAuthService(env: Env) {
  const db = createDb(env.DB);
  return new AuthService(
    db,
    env.JWT_SECRET,
    env.RESEND_API_KEY ?? "",
    env.APP_URL ?? "http://localhost:5173"
  );
}

function getRequestMeta(c: { req: { header: (name: string) => string | undefined } }) {
  return {
    ip: c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? "unknown",
    ua: c.req.header("user-agent") ?? "",
  };
}

export function createAuthRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();
  const service = createAuthService(env);

  app.post("/register", async (c) => {
    const body = await c.req.json();
    const input = registerSchema.parse(body);
    const { ip, ua } = getRequestMeta(c);
    const result = await service.register(input, ip, ua);
    return successResponse(c, result, 201);
  });

  app.post("/login", async (c) => {
    const body = await c.req.json();
    const input = loginSchema.parse(body);
    const { ip, ua } = getRequestMeta(c);
    const result = await service.login(input, ip, ua);
    return successResponse(c, result);
  });

  app.post("/login/mfa", async (c) => {
    const body = await c.req.json();
    const { tempToken, code } = body;
    if (!tempToken || typeof tempToken !== "string") {
      return c.json({ success: false, error: { message: "tempToken requerido" } }, 400);
    }
    const parsed = mfaVerifySchema.parse({ code });
    const { ip, ua } = getRequestMeta(c);
    const result = await service.verifyMfaAndLogin(
      tempToken,
      parsed.code,
      ip,
      ua
    );
    return successResponse(c, result);
  });

  app.post("/refresh", async (c) => {
    const body = await c.req.json();
    const { refreshToken } = refreshSchema.parse(body);
    const result = await service.refresh(refreshToken);
    return successResponse(c, result);
  });

  app.post("/logout", async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const refreshToken = body?.refreshToken;
    if (refreshToken) {
      await service.logout(refreshToken);
    }
    return successResponse(c, { success: true });
  });

  app.post("/forgot-password", async (c) => {
    const body = await c.req.json();
    const { email } = forgotPasswordSchema.parse(body);
    await service.forgotPassword(email);
    return successResponse(c, { success: true });
  });

  app.post("/reset-password", async (c) => {
    const body = await c.req.json();
    const { token, password } = resetPasswordSchema.parse(body);
    await service.resetPassword(token, password);
    return successResponse(c, { success: true });
  });

  app.post("/verify-email", async (c) => {
    const body = await c.req.json();
    const { token } = verifyEmailSchema.parse(body);
    await service.verifyEmail(token);
    return successResponse(c, { success: true });
  });

  app.post("/verify-email/resend-by-email", async (c) => {
    const body = await c.req.json();
    const { email } = forgotPasswordSchema.parse(body);
    await service.resendVerificationByEmail(email);
    return successResponse(c, { success: true });
  });

  // OAuth - must be BEFORE protectedApp (route("/") catches all paths)
  app.get("/oauth/google", (c) => {
    const state = crypto.randomUUID();
    const backendOrigin = new URL(c.req.url).origin;
    const redirectUri = `${backendOrigin}/api/auth/oauth/google/callback`;
    if (!env.GOOGLE_CLIENT_ID) {
      return c.json({ success: false, error: { message: "OAuth no configurado" } }, 503);
    }
    const url = getGoogleAuthUrl(env.GOOGLE_CLIENT_ID, redirectUri, state);
    return c.redirect(url);
  });

  app.get("/oauth/google/callback", async (c) => {
    const code = c.req.query("code");
    const backendOrigin = new URL(c.req.url).origin;
    const redirectUri = `${backendOrigin}/api/auth/oauth/google/callback`;
    const frontendUrl = env.APP_URL ?? "http://localhost:5173";

    if (!code || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      return c.redirect(`${frontendUrl}/auth/login?error=oauth_config`);
    }

    try {
      const tokenRes = await exchangeGoogleCode(
        code,
        env.GOOGLE_CLIENT_ID,
        env.GOOGLE_CLIENT_SECRET,
        redirectUri
      );
      const profile = await getGoogleProfile(tokenRes.access_token);
      const { ip, ua } = getRequestMeta(c);
      const result = await service.handleOAuthCallback(
        "google",
        profile,
        ip,
        ua
      );
      return c.redirect(
        `${frontendUrl}/auth/oauth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`
      );
    } catch {
      return c.redirect(`${frontendUrl}/auth/login?error=oauth_failed`);
    }
  });

  app.get("/oauth/facebook", (c) => {
    const state = crypto.randomUUID();
    const backendOrigin = new URL(c.req.url).origin;
    const redirectUri = `${backendOrigin}/api/auth/oauth/facebook/callback`;
    if (!env.FACEBOOK_APP_ID) {
      return c.json({ success: false, error: { message: "OAuth no configurado" } }, 503);
    }
    const url = getFacebookAuthUrl(env.FACEBOOK_APP_ID, redirectUri, state);
    return c.redirect(url);
  });

  app.get("/oauth/facebook/callback", async (c) => {
    const code = c.req.query("code");
    const backendOrigin = new URL(c.req.url).origin;
    const redirectUri = `${backendOrigin}/api/auth/oauth/facebook/callback`;
    const frontendUrl = env.APP_URL ?? "http://localhost:5173";

    if (!code || !env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) {
      return c.redirect(`${frontendUrl}/auth/login?error=oauth_config`);
    }

    try {
      const tokenRes = await exchangeFacebookCode(
        code,
        env.FACEBOOK_APP_ID,
        env.FACEBOOK_APP_SECRET,
        redirectUri
      );
      const profile = await getFacebookProfile(tokenRes.access_token);
      const { ip, ua } = getRequestMeta(c);
      const result = await service.handleOAuthCallback(
        "facebook",
        profile,
        ip,
        ua
      );
      return c.redirect(
        `${frontendUrl}/auth/oauth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`
      );
    } catch {
      return c.redirect(`${frontendUrl}/auth/login?error=oauth_failed`);
    }
  });

  // Protected routes (must be last - route("/") catches all unmatched paths)
  const protectedApp = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware);

  protectedApp.get("/account-info", async (c) => {
    const user = c.get("user");
    const info = await service.getAccountInfo(user.sub);
    return successResponse(c, info);
  });

  protectedApp.post("/change-password", async (c) => {
    const body = await c.req.json();
    const input = changePasswordSchema.parse(body);
    const user = c.get("user");
    await service.changePassword(
      user.sub,
      input.newPassword,
      input.currentPassword
    );
    return successResponse(c, { success: true });
  });

  protectedApp.patch("/profile", async (c) => {
    const body = await c.req.json();
    const input = updateProfileSchema.parse(body);
    const user = c.get("user");
    const profile = await service.updateProfile(user.sub, input);
    return successResponse(c, profile);
  });

  protectedApp.post("/verify-email/resend", async (c) => {
    const user = c.get("user");
    await service.resendVerificationEmail(user.sub);
    return successResponse(c, { success: true });
  });

  protectedApp.get("/sessions", async (c) => {
    const user = c.get("user");
    const sessions = await service.listSessions(user.sub);
    return successResponse(c, { sessions });
  });

  protectedApp.delete("/sessions", async (c) => {
    const user = c.get("user");
    await service.revokeAllSessions(user.sub);
    return successResponse(c, { success: true });
  });

  protectedApp.delete("/sessions/:sessionId", async (c) => {
    const user = c.get("user");
    const sessionId = c.req.param("sessionId");
    revokeSessionSchema.parse({ sessionId });
    await service.revokeSession(user.sub, sessionId);
    return successResponse(c, { success: true });
  });

  protectedApp.get("/mfa/status", async (c) => {
    const user = c.get("user");
    const mfaEnabled = await service.getMfaStatus(user.sub);
    return successResponse(c, { mfaEnabled });
  });

  protectedApp.post("/mfa/setup", async (c) => {
    const user = c.get("user");
    const result = await service.setupMfa(user.sub);
    return successResponse(c, result);
  });

  protectedApp.post("/mfa/verify", async (c) => {
    const body = await c.req.json();
    const { code } = mfaSetupVerifySchema.parse(body);
    const user = c.get("user");
    await service.verifyMfaSetup(user.sub, code);
    return successResponse(c, { success: true });
  });

  protectedApp.post("/mfa/disable", async (c) => {
    const body = await c.req.json();
    const { currentPassword } = mfaDisableSchema.parse(body);
    const user = c.get("user");
    await service.disableMfa(user.sub, currentPassword);
    return successResponse(c, { success: true });
  });

  app.route("/", protectedApp);

  return app;
}
