import { createDb } from "../../db";
import { AuthRepository } from "./repository";
import { hashPassword, verifyPassword, hashToken } from "../../lib/hash";
import {
  signAccessToken,
  signRefreshToken,
  signMfaTempToken,
  verifyToken,
} from "../../lib/jwt";
import { sendEmail, getVerificationEmailHtml, getPasswordResetEmailHtml } from "../../lib/email";
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from "../../shared/errors";
import type { RegisterInput, LoginInput } from "./schemas";
import { authenticator } from "otplib";

const REFRESH_EXP_DAYS = 7;
const VERIFICATION_EXP_HOURS = 24;
const PASSWORD_RESET_EXP_HOURS = 1;

function generateSecureToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

export class AuthService {
  constructor(
    private db: ReturnType<typeof createDb>,
    private jwtSecret: string,
    private resendKey: string,
    private appUrl: string
  ) {}

  private get repo() {
    return new AuthRepository(this.db);
  }

  // --- Register ---
  async register(input: RegisterInput, _ipAddress?: string, _userAgent?: string) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) {
      throw new ConflictError("Email ya registrado");
    }

    const passwordHash = await hashPassword(input.password);
    const userId = crypto.randomUUID();

    await this.repo.createUser({
      id: userId,
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });

    const token = generateSecureToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + VERIFICATION_EXP_HOURS);

    await this.repo.createEmailVerificationToken({
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      expiresAt,
    });

    await sendEmail(this.resendKey, {
      to: input.email,
      subject: "Verifica tu email - EduPlatform",
      html: getVerificationEmailHtml(this.appUrl, token),
    });

    return { success: true, message: "Verifica tu email para activar tu cuenta" };
  }

  // --- Login ---
  async login(
    input: LoginInput,
    ipAddress?: string,
    userAgent?: string
  ) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    if (user.status === "suspended" || user.status === "deleted") {
      throw new UnauthorizedError("Cuenta no activa");
    }

    if (!user.emailVerifiedAt) {
      throw new UnauthorizedError(
        "Debes verificar tu email antes de iniciar sesión. Revisa tu bandeja de entrada.",
        "EMAIL_VERIFICATION_REQUIRED"
      );
    }

    if (user.role === "instructor_pending") {
      throw new UnauthorizedError(
        "Tu solicitud de instructor está en revisión. Te notificaremos cuando sea aprobada.",
        "AUTHORIZATION_PENDING"
      );
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    if (user.mfaEnabled) {
      const tempToken = await signMfaTempToken(
        {
          sub: user.id,
          email: user.email,
          role: user.role ?? "student",
        },
        this.jwtSecret
      );
      return {
        requiresMfa: true,
        tempToken,
        userId: user.id,
      };
    }

    await this.repo.updateUser(user.id, {
      lastLoginAt: new Date().toISOString(),
    });

    return this.issueTokens(user, ipAddress ?? "", userAgent ?? "");
  }

  // --- MFA verify (complete login) ---
  async verifyMfaAndLogin(
    tempToken: string,
    code: string,
    ipAddress?: string,
    userAgent?: string
  ) {
    const payload = await verifyToken(tempToken, this.jwtSecret);
    if (payload.type !== "mfa_temp") {
      throw new UnauthorizedError("Token inválido");
    }

    const user = await this.repo.findUserById(payload.sub);
    if (!user || !user.mfaEnabled) {
      throw new UnauthorizedError("Usuario no encontrado o MFA no habilitado");
    }

    const mfa = await this.repo.findMfaByUserId(user.id);
    if (!mfa?.secret) {
      throw new UnauthorizedError("Configuración MFA no encontrada");
    }

    const valid = authenticator.check(code, mfa.secret);

    if (!valid) {
      throw new UnauthorizedError("Código MFA inválido");
    }

    await this.repo.updateUser(user.id, {
      lastLoginAt: new Date().toISOString(),
    });

    return this.issueTokens(user, ipAddress ?? "", userAgent ?? "");
  }

  // --- Refresh ---
  async refresh(refreshToken: string) {
    const payload = await verifyToken(refreshToken, this.jwtSecret);
    if (payload.type !== "refresh") {
      throw new UnauthorizedError("Tipo de token inválido");
    }

    const hash = hashToken(refreshToken);
    const session = await this.repo.findSessionByRefreshHash(hash);
    if (!session || session.revokedAt) {
      throw new UnauthorizedError("Sesión expirada o revocada");
    }

    if (new Date(session.expiresAt) < new Date()) {
      await this.repo.revokeSession(session.id);
      throw new UnauthorizedError("Sesión expirada");
    }

    const user = await this.repo.findUserById(payload.sub);
    if (!user || user.status !== "active") {
      throw new UnauthorizedError("Usuario no encontrado o inactivo");
    }

    return this.rotateTokensInSession(user, session);
  }

  // --- Logout ---
  async logout(refreshToken: string) {
    const hash = hashToken(refreshToken);
    const session = await this.repo.findSessionByRefreshHash(hash);
    if (session) {
      await this.repo.revokeSession(session.id);
    }
    return { success: true };
  }

  // --- Forgot password ---
  async forgotPassword(email: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user) {
      return { success: true };
    }

    if (user.oauthProvider) {
      return { success: true };
    }

    const token = generateSecureToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + PASSWORD_RESET_EXP_HOURS);

    await this.repo.createPasswordResetToken({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await sendEmail(this.resendKey, {
      to: user.email,
      subject: "Recuperar contraseña - EduPlatform",
      html: getPasswordResetEmailHtml(this.appUrl, token),
    });

    return { success: true };
  }

  // --- Reset password ---
  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const resetToken = await this.repo.findValidPasswordResetToken(tokenHash);
    if (!resetToken) {
      throw new UnauthorizedError("Token inválido o expirado");
    }

    const passwordHash = await hashPassword(newPassword);
    await this.repo.updateUser(resetToken.userId, { passwordHash });
    await this.repo.markPasswordResetUsed(resetToken.id);

    return { success: true };
  }

  // --- Change/Set password (authenticated) ---
  // For OAuth users (no passwordHash): setPassword with just newPassword
  // For email users: changePassword requires currentPassword
  async changePassword(
    userId: string,
    newPassword: string,
    currentPassword?: string
  ) {
    const user = await this.repo.findUserById(userId);
    if (!user) {
      throw new UnauthorizedError("Usuario no encontrado");
    }

    if (user.passwordHash) {
      if (!currentPassword) {
        throw new ForbiddenError("Contraseña actual requerida");
      }
      const valid = await verifyPassword(currentPassword, user.passwordHash);
      if (!valid) {
        throw new ForbiddenError("Contraseña actual incorrecta");
      }
    }
    // OAuth users (no passwordHash) can set password without currentPassword

    const passwordHash = await hashPassword(newPassword);
    await this.repo.updateUser(userId, { passwordHash });

    return { success: true };
  }

  async getAccountInfo(userId: string) {
    const user = await this.repo.findUserById(userId);
    if (!user) throw new UnauthorizedError("Usuario no encontrado");
    const profile = await this.repo.findProfileByUserId(userId);
    return {
      hasPassword: !!user.passwordHash,
      oauthProvider: user.oauthProvider ?? null,
      email: user.email,
      timezone: user.timezone ?? "UTC",
      profile: profile
        ? {
            displayName: profile.displayName ?? null,
            bio: profile.bio ?? null,
            avatarUrl: profile.avatarUrl ?? null,
            headline: profile.headline ?? null,
            websiteUrl: profile.websiteUrl ?? null,
            linkedinUrl: profile.linkedinUrl ?? null,
            twitterUrl: profile.twitterUrl ?? null,
            youtubeUrl: profile.youtubeUrl ?? null,
            expertise: profile.expertise ?? null,
            experienceYears: profile.experienceYears ?? null,
            languagesSpoken: profile.languagesSpoken ?? null,
            phone: profile.phone ?? null,
          }
        : null,
    };
  }

  async updateProfile(userId: string, data: {
    displayName?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    headline?: string | null;
    websiteUrl?: string | null;
    linkedinUrl?: string | null;
    twitterUrl?: string | null;
    youtubeUrl?: string | null;
    expertise?: string | null;
    experienceYears?: number | null;
    languagesSpoken?: string | null;
    phone?: string | null;
  }) {
    const profile = await this.repo.findProfileByUserId(userId);
    if (!profile) throw new NotFoundError("Perfil");
    const updateData: Record<string, string | number | null> = {};
    if (data.displayName !== undefined) updateData.displayName = data.displayName || null;
    if (data.bio !== undefined) updateData.bio = data.bio || null;
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl || null;
    if (data.headline !== undefined) updateData.headline = data.headline || null;
    if (data.websiteUrl !== undefined) updateData.websiteUrl = data.websiteUrl || null;
    if (data.linkedinUrl !== undefined) updateData.linkedinUrl = data.linkedinUrl || null;
    if (data.twitterUrl !== undefined) updateData.twitterUrl = data.twitterUrl || null;
    if (data.youtubeUrl !== undefined) updateData.youtubeUrl = data.youtubeUrl || null;
    if (data.expertise !== undefined) updateData.expertise = data.expertise || null;
    if (data.experienceYears !== undefined) updateData.experienceYears = data.experienceYears ?? null;
    if (data.languagesSpoken !== undefined) updateData.languagesSpoken = data.languagesSpoken || null;
    if (data.phone !== undefined) updateData.phone = data.phone || null;
    await this.repo.updateProfile(userId, updateData);
    const updated = await this.repo.findProfileByUserId(userId);
    return {
      displayName: updated?.displayName ?? null,
      bio: updated?.bio ?? null,
      avatarUrl: updated?.avatarUrl ?? null,
      headline: updated?.headline ?? null,
      websiteUrl: updated?.websiteUrl ?? null,
      linkedinUrl: updated?.linkedinUrl ?? null,
      twitterUrl: updated?.twitterUrl ?? null,
      youtubeUrl: updated?.youtubeUrl ?? null,
      expertise: updated?.expertise ?? null,
      experienceYears: updated?.experienceYears ?? null,
      languagesSpoken: updated?.languagesSpoken ?? null,
      phone: updated?.phone ?? null,
    };
  }

  // --- Verify email ---
  async verifyEmail(token: string) {
    const tokenHash = hashToken(token);
    const evToken = await this.repo.findEmailVerificationByTokenHash(tokenHash);
    if (!evToken || evToken.usedAt || new Date(evToken.expiresAt) < new Date()) {
      throw new UnauthorizedError("Token inválido o expirado");
    }

    await this.repo.updateUser(evToken.userId, {
      emailVerifiedAt: new Date().toISOString(),
    });
    await this.repo.markEmailVerificationUsed(evToken.id);

    return { success: true };
  }

  // --- Resend verification email (authenticated) ---
  async resendVerificationEmail(userId: string) {
    const user = await this.repo.findUserById(userId);
    if (!user) throw new NotFoundError("Usuario");
    if (user.emailVerifiedAt) {
      throw new ConflictError("Email ya verificado");
    }

    const token = generateSecureToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + VERIFICATION_EXP_HOURS);

    await this.repo.createEmailVerificationToken({
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      expiresAt,
    });

    await sendEmail(this.resendKey, {
      to: user.email,
      subject: "Verifica tu email - EduPlatform",
      html: getVerificationEmailHtml(this.appUrl, token),
    });

    return { success: true };
  }

  // --- Resend verification email (public, by email) ---
  async resendVerificationByEmail(email: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user) {
      return;
    }
    if (user.emailVerifiedAt) {
      return;
    }
    if (user.oauthProvider) {
      return;
    }

    const token = generateSecureToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + VERIFICATION_EXP_HOURS);

    await this.repo.createEmailVerificationToken({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await sendEmail(this.resendKey, {
      to: user.email,
      subject: "Verifica tu email - EduPlatform",
      html: getVerificationEmailHtml(this.appUrl, token),
    });
  }

  // --- MFA status ---
  async getMfaStatus(userId: string): Promise<boolean> {
    const user = await this.repo.findUserById(userId);
    return !!user?.mfaEnabled;
  }

  // --- MFA setup ---
  async setupMfa(userId: string) {
    const existing = await this.repo.findMfaByUserId(userId);
    if (existing?.verifiedAt) {
      throw new ConflictError("MFA ya configurado");
    }

    const secret = authenticator.generateSecret();
    const backupCodes = Array.from({ length: 8 }, () =>
      crypto.randomUUID().replace(/-/g, "").slice(0, 8)
    );

    const id = crypto.randomUUID();
    if (existing) {
      await this.repo.updateMfaSetting(userId, {
        secret,
        backupCodes: JSON.stringify(backupCodes),
        verifiedAt: null,
      });
    } else {
      await this.repo.createMfaSetting({
        id,
        userId,
        secret,
        backupCodes: JSON.stringify(backupCodes),
      });
    }

    const user = await this.repo.findUserById(userId);
    const otpauth = authenticator.keyuri(
      user?.email ?? userId,
      "EduPlatform",
      secret
    );

    return {
      secret,
      otpauth,
      backupCodes,
    };
  }

  // --- MFA verify setup ---
  async verifyMfaSetup(userId: string, code: string) {
    const mfa = await this.repo.findMfaByUserId(userId);
    if (!mfa) throw new NotFoundError("Configuración MFA");

    const valid = authenticator.check(code, mfa.secret);

    if (!valid) {
      throw new UnauthorizedError("Código inválido");
    }

    await this.repo.updateMfaSetting(userId, {
      verifiedAt: new Date().toISOString(),
    });
    await this.repo.updateUser(userId, { mfaEnabled: true });

    return { success: true };
  }

  // --- MFA disable ---
  async disableMfa(userId: string, password: string) {
    const user = await this.repo.findUserById(userId);
    if (!user?.passwordHash) throw new UnauthorizedError("Usuario no encontrado");

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new ForbiddenError("Contraseña incorrecta");
    }

    await this.repo.deleteMfaSetting(userId);
    await this.repo.updateUser(userId, { mfaEnabled: false });

    return { success: true };
  }

  // --- Sessions ---
  async listSessions(userId: string) {
    const sessions = await this.repo.listSessionsForUser(userId);
    return sessions.map((s) => ({
      id: s.id,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
    }));
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await this.repo.findSessionById(sessionId);
    if (!session) throw new NotFoundError("Sesión");
    if (session.userId !== userId) {
      throw new ForbiddenError("No autorizado para revocar esta sesión");
    }
    await this.repo.revokeSession(sessionId);
    return { success: true };
  }

  async revokeAllSessions(userId: string) {
    await this.repo.revokeAllSessionsForUser(userId);
    return { success: true };
  }

  // --- OAuth ---
  async handleOAuthCallback(
    provider: "google" | "facebook" | "apple",
    profile: { id: string; email: string; name?: string; picture?: string },
    ipAddress?: string,
    userAgent?: string
  ) {
    let user = await this.repo.findUserByOAuth(provider, profile.id);

    if (!user) {
      user = await this.repo.findUserByEmail(profile.email);
      if (user) {
        await this.repo.updateUser(user.id, {
          oauthProvider: provider,
          oauthId: profile.id,
          emailVerifiedAt: user.emailVerifiedAt ?? new Date().toISOString(),
        });
        if (profile.picture) {
          await this.repo.updateProfile(user.id, { avatarUrl: profile.picture });
        }
      } else {
        const userId = crypto.randomUUID();
        user = await this.repo.createUser({
          id: userId,
          email: profile.email,
          displayName: profile.name,
          avatarUrl: profile.picture,
          oauthProvider: provider,
          oauthId: profile.id,
          emailVerifiedAt: new Date().toISOString(),
        });
      }
    } else if (profile.picture) {
      await this.repo.updateProfile(user.id, { avatarUrl: profile.picture });
    }

    if (user.status !== "active") {
      throw new UnauthorizedError("Cuenta no activa");
    }

    await this.repo.updateUser(user.id, {
      lastLoginAt: new Date().toISOString(),
    });

    return this.issueTokens(user, ipAddress ?? "", userAgent ?? "");
  }

  // --- Internal ---
  private async rotateTokensInSession(
    user: { id: string; email: string; role: string | null },
    session: { id: string }
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role ?? "student",
    };

    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(payload, this.jwtSecret),
      signRefreshToken(payload, this.jwtSecret),
    ]);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXP_DAYS);

    await this.repo.updateSession(session.id, {
      refreshTokenHash: hashToken(refreshToken),
      expiresAt,
    });

    return {
      user: {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      },
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  private async issueTokens(
    user: { id: string; email: string; role: string | null },
    ipAddress: string,
    userAgent: string
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role ?? "student",
    };

    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(payload, this.jwtSecret),
      signRefreshToken(payload, this.jwtSecret),
    ]);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXP_DAYS);

    await this.repo.createSession({
      id: crypto.randomUUID(),
      userId: user.id,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt,
      ipAddress,
      userAgent,
    });

    return {
      user: {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      },
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }
}
