import { AdminAnalyticsRepository } from "./repository";
import type { AnalyticsQuery } from "./schemas";

export class AdminAnalyticsService {
  constructor(private repo: AdminAnalyticsRepository) {}

  async getDashboardMetrics(query: AnalyticsQuery) {
    const now = new Date();
    const periodStart =
      query.periodStart ??
      new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const periodEnd =
      query.periodEnd ?? now.toISOString().slice(0, 10) + "T23:59:59.999Z";

    const [gmv, newUsers, activeCourses, activeUsers, monthlyGrowth] =
      await Promise.all([
        this.repo.getGmv(periodStart, periodEnd),
        this.repo.getNewUsersCount(periodStart, periodEnd),
        this.repo.getActiveCoursesCount(),
        this.repo.getActiveUsersCount(periodStart, periodEnd),
        this.repo.getMonthlyGrowth(query.months),
      ]);

    return {
      gmv,
      newUsers,
      activeCourses,
      activeUsers,
      monthlyGrowth,
      period: { start: periodStart, end: periodEnd },
    };
  }
}
