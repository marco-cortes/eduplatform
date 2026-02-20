import { eq, and, isNull, gt } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  users,
  userProfiles,
  userSessions,
  userNotificationSettings,
  emailVerificationTokens,
  passwordResetTokens,
  mfaSettings,
} from "../../db/schema";

export class AuthRepository {
  constructor(private db: DrizzleDB) {}

  async findUserByEmail(email: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);
    return user;
  }

  async findUserById(id: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user;
  }

  async listUserIdsByRole(role: string): Promise<string[]> {
    const rows = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, role));
    return rows.map((r) => r.id);
  }

  async findUserByOAuth(provider: string, oauthId: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(
        and(
          eq(users.oauthProvider, provider),
          eq(users.oauthId, oauthId)
        )
      )
      .limit(1);
    return user;
  }

  async createUser(data: {
    id: string;
    email: string;
    passwordHash?: string;
    displayName?: string;
    avatarUrl?: string;
    headline?: string;
    bio?: string;
    expertise?: string | null;
    experienceYears?: number | null;
    websiteUrl?: string | null;
    phone?: string | null;
    linkedinUrl?: string | null;
    oauthProvider?: string;
    oauthId?: string;
    emailVerifiedAt?: string;
    role?: "student" | "instructor" | "instructor_pending" | "admin";
  }) {
    const [user] = await this.db
      .insert(users)
      .values({
        id: data.id,
        email: data.email.toLowerCase(),
        passwordHash: data.passwordHash ?? null,
        role: data.role ?? "student",
        status: "active",
        oauthProvider: data.oauthProvider ?? null,
        oauthId: data.oauthId ?? null,
        emailVerifiedAt: data.emailVerifiedAt ?? null,
      })
      .returning();
    if (!user) throw new Error("Failed to create user");

    await this.db.insert(userProfiles).values({
      id: crypto.randomUUID(),
      userId: user.id,
      displayName: data.displayName ?? data.email.split("@")[0],
      avatarUrl: data.avatarUrl ?? null,
      headline: data.headline ?? null,
      bio: data.bio ?? null,
      expertise: data.expertise ?? null,
      experienceYears: data.experienceYears ?? null,
      websiteUrl: data.websiteUrl ?? null,
      phone: data.phone ?? null,
      linkedinUrl: data.linkedinUrl ?? null,
    });

    await this.db.insert(userNotificationSettings).values({
      id: crypto.randomUUID(),
      userId: user.id,
    });

    return user;
  }

  async updateUser(id: string, data: Record<string, unknown>) {
    const [updated] = await this.db
      .update(users)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  // Sessions
  async createSession(data: {
    id: string;
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const [session] = await this.db
      .insert(userSessions)
      .values({
        ...data,
        expiresAt: data.expiresAt.toISOString(),
      })
      .returning();
    return session!;
  }

  async findSessionByRefreshHash(hash: string) {
    const [session] = await this.db
      .select()
      .from(userSessions)
      .where(eq(userSessions.refreshTokenHash, hash))
      .limit(1);
    return session;
  }

  async findSessionById(id: string) {
    const [session] = await this.db
      .select()
      .from(userSessions)
      .where(eq(userSessions.id, id))
      .limit(1);
    return session;
  }

  async listSessionsForUser(userId: string) {
    const sessions = await this.db
      .select()
      .from(userSessions)
      .where(
        and(
          eq(userSessions.userId, userId),
          isNull(userSessions.revokedAt),
          gt(userSessions.expiresAt, new Date().toISOString())
        )
      );
    return sessions;
  }

  async updateSession(
    id: string,
    data: { refreshTokenHash: string; expiresAt: Date }
  ) {
    await this.db
      .update(userSessions)
      .set({
        refreshTokenHash: data.refreshTokenHash,
        expiresAt: data.expiresAt.toISOString(),
      })
      .where(eq(userSessions.id, id));
  }

  async revokeSession(id: string) {
    await this.db
      .update(userSessions)
      .set({ revokedAt: new Date().toISOString() })
      .where(eq(userSessions.id, id));
  }

  async revokeAllSessionsForUser(userId: string) {
    await this.db
      .update(userSessions)
      .set({ revokedAt: new Date().toISOString() })
      .where(eq(userSessions.userId, userId));
  }

  // Email verification
  async createEmailVerificationToken(data: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await this.db.insert(emailVerificationTokens).values({
      ...data,
      expiresAt: data.expiresAt.toISOString(),
    });
  }

  async findValidEmailVerificationToken(userId: string, tokenHash: string) {
    const [row] = await this.db
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.userId, userId),
          eq(emailVerificationTokens.tokenHash, tokenHash)
        )
      )
      .limit(1);
    if (!row || row.usedAt || new Date(row.expiresAt) < new Date()) return null;
    return row;
  }

  async findEmailVerificationByTokenHash(tokenHash: string) {
    const [row] = await this.db
      .select()
      .from(emailVerificationTokens)
      .where(eq(emailVerificationTokens.tokenHash, tokenHash))
      .limit(1);
    return row;
  }

  async markEmailVerificationUsed(id: string) {
    await this.db
      .update(emailVerificationTokens)
      .set({ usedAt: new Date().toISOString() })
      .where(eq(emailVerificationTokens.id, id));
  }

  // Password reset
  async createPasswordResetToken(data: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await this.db.insert(passwordResetTokens).values({
      ...data,
      expiresAt: data.expiresAt.toISOString(),
    });
  }

  async findValidPasswordResetToken(tokenHash: string) {
    const [row] = await this.db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash))
      .limit(1);
    if (!row || row.usedAt || new Date(row.expiresAt) < new Date()) return null;
    return row;
  }

  async markPasswordResetUsed(id: string) {
    await this.db
      .update(passwordResetTokens)
      .set({ usedAt: new Date().toISOString() })
      .where(eq(passwordResetTokens.id, id));
  }

  // MFA
  async createMfaSetting(data: {
    id: string;
    userId: string;
    secret: string;
    backupCodes?: string;
  }) {
    await this.db.insert(mfaSettings).values(data);
  }

  async findMfaByUserId(userId: string) {
    const [row] = await this.db
      .select()
      .from(mfaSettings)
      .where(eq(mfaSettings.userId, userId))
      .limit(1);
    return row;
  }

  async updateMfaSetting(userId: string, data: Record<string, unknown>) {
    await this.db
      .update(mfaSettings)
      .set(data)
      .where(eq(mfaSettings.userId, userId));
  }

  async deleteMfaSetting(userId: string) {
    await this.db.delete(mfaSettings).where(eq(mfaSettings.userId, userId));
  }

  // Profile
  async findProfileByUserId(userId: string) {
    const [profile] = await this.db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    return profile;
  }

  async updateProfile(userId: string, data: Record<string, unknown>) {
    const [updated] = await this.db
      .update(userProfiles)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }
}
