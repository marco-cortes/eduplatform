import { eq, gte, sql, and } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import {
  users,
  courses,
  enrollments,
} from "../../../db/schema";

export class AdminAnalyticsRepository {
  constructor(private db: DrizzleDB) {}

  async getGmv(periodStart?: string, periodEnd?: string): Promise<number> {
    const conditions = [eq(enrollments.status, "active")];
    if (periodStart) conditions.push(gte(enrollments.enrolledAt, periodStart));
    if (periodEnd) conditions.push(sql`${enrollments.enrolledAt} <= ${periodEnd}`);

    const [row] = await this.db
      .select({
        total: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
      })
      .from(enrollments)
      .where(and(...conditions));
    return Number(row?.total ?? 0);
  }

  async getNewUsersCount(periodStart: string, periodEnd: string): Promise<number> {
    const [row] = await this.db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(users)
      .where(
        and(
          gte(users.createdAt, periodStart),
          sql`${users.createdAt} <= ${periodEnd}`
        )
      );
    return Number(row?.count ?? 0);
  }

  async getActiveCoursesCount(): Promise<number> {
    const [row] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(courses)
      .where(eq(courses.status, "published"));
    return Number(row?.count ?? 0);
  }

  async getActiveUsersCount(periodStart: string, periodEnd: string): Promise<number> {
    const [row] = await this.db
      .select({ count: sql<number>`COUNT(DISTINCT ${enrollments.userId})` })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.status, "active"),
          gte(enrollments.enrolledAt, periodStart),
          sql`${enrollments.enrolledAt} <= ${periodEnd}`
        )
      );
    return Number(row?.count ?? 0);
  }

  async getMonthlyGrowth(months: number): Promise<{ month: string; gmv: number; newUsers: number }[]> {
    const results: { month: string; gmv: number; newUsers: number }[] = [];
    const now = new Date();

    for (let i = 0; i < months; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = d.toISOString().slice(0, 10);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10) + "T23:59:59.999Z";

      const [gmvRow] = await this.db
        .select({
          total: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
        })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.status, "active"),
            gte(enrollments.enrolledAt, start),
            sql`${enrollments.enrolledAt} <= ${end}`
          )
        );

      const [usersRow] = await this.db
        .select({ count: sql<number>`COUNT(*)` })
        .from(users)
        .where(and(gte(users.createdAt, start), sql`${users.createdAt} <= ${end}`));

      results.push({
        month: d.toISOString().slice(0, 7),
        gmv: Number(gmvRow?.total ?? 0),
        newUsers: Number(usersRow?.count ?? 0),
      });
    }

    return results.reverse();
  }
}
