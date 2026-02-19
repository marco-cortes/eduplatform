import { eq, and, sql, desc } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  instructorApplications,
  users,
  userProfiles,
} from "../../db/schema";

export type InstructorApplicationStatus = "pending" | "approved" | "rejected";

export type ListInstructorApplicationsFilters = {
  status?: InstructorApplicationStatus;
  search?: string;
};

export class InstructorRepository {
  constructor(private db: DrizzleDB) {}

  async createApplication(data: {
    id: string;
    userId: string;
    headline: string;
    bio: string;
    expertise: string;
    experienceYears: number;
    websiteUrl?: string | null;
    phone?: string | null;
    linkedinUrl?: string | null;
  }) {
    const [app] = await this.db
      .insert(instructorApplications)
      .values({
        ...data,
        status: "pending",
      })
      .returning();
    return app!;
  }

  async findApplicationByUserId(userId: string) {
    const [app] = await this.db
      .select()
      .from(instructorApplications)
      .where(eq(instructorApplications.userId, userId))
      .limit(1);
    return app;
  }

  async findApplicationById(id: string) {
    const [app] = await this.db
      .select()
      .from(instructorApplications)
      .where(eq(instructorApplications.id, id))
      .limit(1);
    return app;
  }

  async approveApplication(
    id: string,
    reviewedBy: string
  ): Promise<{ userId: string } | null> {
    const [app] = await this.db
      .select({ userId: instructorApplications.userId })
      .from(instructorApplications)
      .where(
        and(
          eq(instructorApplications.id, id),
          eq(instructorApplications.status, "pending")
        )
      )
      .limit(1);

    if (!app) return null;

    await this.db
      .update(instructorApplications)
      .set({
        status: "approved",
        reviewedAt: new Date().toISOString(),
        reviewedBy,
      })
      .where(eq(instructorApplications.id, id));

    return { userId: app.userId };
  }

  async rejectApplication(
    id: string,
    reviewedBy: string,
    reason: string
  ): Promise<{ userId: string } | null> {
    const [app] = await this.db
      .select({ userId: instructorApplications.userId })
      .from(instructorApplications)
      .where(
        and(
          eq(instructorApplications.id, id),
          eq(instructorApplications.status, "pending")
        )
      )
      .limit(1);

    if (!app) return null;

    await this.db
      .update(instructorApplications)
      .set({
        status: "rejected",
        rejectionReason: reason,
        reviewedAt: new Date().toISOString(),
        reviewedBy,
      })
      .where(eq(instructorApplications.id, id));

    return { userId: app.userId };
  }

  async listPendingApplications() {
    return this.db
      .select({
        id: instructorApplications.id,
        userId: instructorApplications.userId,
        headline: instructorApplications.headline,
        expertise: instructorApplications.expertise,
        appliedAt: instructorApplications.appliedAt,
        status: instructorApplications.status,
        email: users.email,
        displayName: userProfiles.displayName,
      })
      .from(instructorApplications)
      .innerJoin(users, eq(instructorApplications.userId, users.id))
      .innerJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(instructorApplications.status, "pending"));
  }

  async listApplications(filters: ListInstructorApplicationsFilters = {}) {
    const whereCond = filters.status
      ? eq(instructorApplications.status, filters.status)
      : sql`1=1`;

    const rows = await this.db
      .select({
        id: instructorApplications.id,
        userId: instructorApplications.userId,
        headline: instructorApplications.headline,
        expertise: instructorApplications.expertise,
        appliedAt: instructorApplications.appliedAt,
        status: instructorApplications.status,
        reviewedAt: instructorApplications.reviewedAt,
        rejectionReason: instructorApplications.rejectionReason,
        email: users.email,
        displayName: userProfiles.displayName,
      })
      .from(instructorApplications)
      .innerJoin(users, eq(instructorApplications.userId, users.id))
      .innerJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(whereCond)
      .orderBy(desc(instructorApplications.appliedAt));

    if (filters.search && filters.search.trim()) {
      const term = filters.search.trim().toLowerCase();
      return rows.filter(
        (r) =>
          (r.email?.toLowerCase() ?? "").includes(term) ||
          (r.displayName?.toLowerCase() ?? "").includes(term) ||
          (r.headline?.toLowerCase() ?? "").includes(term) ||
          (r.expertise?.toLowerCase() ?? "").includes(term)
      );
    }
    return rows;
  }

  async getApplicationWithUser(id: string) {
    const [row] = await this.db
      .select({
        id: instructorApplications.id,
        userId: instructorApplications.userId,
        headline: instructorApplications.headline,
        bio: instructorApplications.bio,
        expertise: instructorApplications.expertise,
        experienceYears: instructorApplications.experienceYears,
        websiteUrl: instructorApplications.websiteUrl,
        phone: instructorApplications.phone,
        linkedinUrl: instructorApplications.linkedinUrl,
        status: instructorApplications.status,
        rejectionReason: instructorApplications.rejectionReason,
        appliedAt: instructorApplications.appliedAt,
        reviewedAt: instructorApplications.reviewedAt,
        email: users.email,
        displayName: userProfiles.displayName,
      })
      .from(instructorApplications)
      .innerJoin(users, eq(instructorApplications.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(instructorApplications.id, id))
      .limit(1);
    return row ?? null;
  }
}
