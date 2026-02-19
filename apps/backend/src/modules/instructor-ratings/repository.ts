import { eq, and, sql, desc } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import { instructorRatings, userProfiles, users } from "../../db/schema";

export class InstructorRatingsRepository {
  constructor(private db: DrizzleDB) {}

  async upsertRating(data: {
    id: string;
    raterUserId: string;
    instructorId: string;
    rating: number;
    comment?: string | null;
  }) {
    await this.db
      .insert(instructorRatings)
      .values({
        id: data.id,
        raterUserId: data.raterUserId,
        instructorId: data.instructorId,
        rating: data.rating,
        comment: data.comment ?? null,
      })
      .onConflictDoUpdate({
        target: [instructorRatings.raterUserId, instructorRatings.instructorId],
        set: {
          rating: data.rating,
          comment: data.comment ?? null,
        },
      });
  }

  async getAggregate(instructorId: string): Promise<{
    averageRating: number;
    totalRatings: number;
    distribution: Record<number, number>;
  }> {
    const rows = await this.db
      .select({
        rating: instructorRatings.rating,
      })
      .from(instructorRatings)
      .where(eq(instructorRatings.instructorId, instructorId));

    const total = rows.length;
    if (total === 0) {
      return { averageRating: 0, totalRatings: 0, distribution: {} };
    }

    const sum = rows.reduce((s, r) => s + r.rating, 0);
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of rows) {
      if (r.rating >= 1 && r.rating <= 5) {
        distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
      }
    }

    return {
      averageRating: Math.round((sum / total) * 10) / 10,
      totalRatings: total,
      distribution,
    };
  }

  async getUserRating(raterUserId: string, instructorId: string) {
    const [row] = await this.db
      .select()
      .from(instructorRatings)
      .where(
        and(
          eq(instructorRatings.raterUserId, raterUserId),
          eq(instructorRatings.instructorId, instructorId)
        )
      )
      .limit(1);
    return row ?? null;
  }

  async deleteRating(raterUserId: string, instructorId: string) {
    await this.db
      .delete(instructorRatings)
      .where(
        and(
          eq(instructorRatings.raterUserId, raterUserId),
          eq(instructorRatings.instructorId, instructorId)
        )
      );
  }

  async listRatings(instructorId: string, limit = 20, offset = 0) {
    const rows = await this.db
      .select({
        id: instructorRatings.id,
        raterUserId: instructorRatings.raterUserId,
        rating: instructorRatings.rating,
        comment: instructorRatings.comment,
        createdAt: instructorRatings.createdAt,
        displayName: userProfiles.displayName,
        avatarUrl: userProfiles.avatarUrl,
      })
      .from(instructorRatings)
      .leftJoin(users, eq(instructorRatings.raterUserId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(instructorRatings.instructorId, instructorId))
      .orderBy(desc(instructorRatings.createdAt))
      .limit(limit)
      .offset(offset);

    return rows;
  }

  async countRatings(instructorId: string): Promise<number> {
    const [r] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(instructorRatings)
      .where(eq(instructorRatings.instructorId, instructorId));
    return Number(r?.count ?? 0);
  }

  async getRanking(limit = 20): Promise<
    Array<{
      instructorId: string;
      displayName: string | null;
      avatarUrl: string | null;
      averageRating: number;
      totalRatings: number;
    }>
  > {
    const rows = await this.db
      .select({
        instructorId: instructorRatings.instructorId,
        avgRating: sql<number>`avg(${instructorRatings.rating})`.as("avg_rating"),
        totalRatings: sql<number>`count(*)`.as("total_ratings"),
        displayName: userProfiles.displayName,
        avatarUrl: userProfiles.avatarUrl,
      })
      .from(instructorRatings)
      .innerJoin(users, eq(instructorRatings.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .groupBy(instructorRatings.instructorId, userProfiles.displayName, userProfiles.avatarUrl)
      .orderBy(desc(sql`avg(${instructorRatings.rating})`), desc(sql`count(*)`))
      .limit(limit);

    return rows.map((r) => ({
      instructorId: r.instructorId,
      displayName: r.displayName,
      avatarUrl: r.avatarUrl,
      averageRating: Math.round(Number(r.avgRating) * 10) / 10,
      totalRatings: Number(r.totalRatings),
    }));
  }
}
