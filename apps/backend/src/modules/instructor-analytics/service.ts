import { InstructorAnalyticsRepository } from "./repository";
import type { InstructorAnalyticsQuery } from "./schemas";
import { NotFoundError } from "../../shared/errors";
import type {
  InstructorEarningsRow,
  InstructorEarningsByPeriod,
  CourseStatsRow,
} from "./repository";

export type InstructorAnalyticsOverview = {
  earnings: InstructorEarningsRow;
  topCourses: CourseStatsRow[];
  earningsByMonth: InstructorEarningsByPeriod[];
};

export class InstructorAnalyticsService {
  constructor(
    private repo: InstructorAnalyticsRepository,
    private revenueShare: number
  ) {
    if (revenueShare <= 0 || revenueShare > 1) {
      throw new Error("Revenue share must be between 0 and 1");
    }
  }

  async getOverview(
    instructorId: string,
    query: InstructorAnalyticsQuery
  ): Promise<InstructorAnalyticsOverview> {
    const now = new Date();
    const periodStart =
      query.periodStart ?? new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const periodEnd =
      query.periodEnd ?? new Date().toISOString().slice(0, 10) + "T23:59:59.999Z";

    const [earnings, coursesWithStats, earningsByMonth] = await Promise.all([
      this.repo.getEarningsSummary(instructorId, periodStart, periodEnd, this.revenueShare),
      this.repo.getCoursesWithStats(instructorId, periodStart, periodEnd, this.revenueShare),
      this.repo.getEarningsByMonth(instructorId, query.months, this.revenueShare),
    ]);

    const topCourses = coursesWithStats.slice(0, 5);

    return {
      earnings,
      topCourses,
      earningsByMonth,
    };
  }

  async getEarnings(
    instructorId: string,
    query: InstructorAnalyticsQuery
  ): Promise<{ earnings: InstructorEarningsByPeriod[] }> {
    const earningsByMonth = await this.repo.getEarningsByMonth(
      instructorId,
      query.months,
      this.revenueShare
    );
    return { earnings: earningsByMonth };
  }

  async getCoursesStats(
    instructorId: string,
    query: InstructorAnalyticsQuery
  ): Promise<{ courses: CourseStatsRow[] }> {
    const now = new Date();
    const periodStart = query.periodStart;
    const periodEnd =
      query.periodEnd ?? new Date().toISOString().slice(0, 10) + "T23:59:59.999Z";

    const courses = await this.repo.getCoursesWithStats(
      instructorId,
      periodStart,
      periodEnd,
      this.revenueShare
    );
    return { courses };
  }

  async getCourseDetailStats(
    instructorId: string,
    courseId: string,
    query: InstructorAnalyticsQuery
  ): Promise<CourseStatsRow> {
    const periodStart = query.periodStart;
    const periodEnd = query.periodEnd;

    const stats = await this.repo.getCourseDetailStats(
      instructorId,
      courseId,
      periodStart,
      periodEnd,
      this.revenueShare
    );
    if (!stats) {
      throw new NotFoundError("Course", courseId);
    }
    return stats;
  }

  async getCourseEnrolledStudents(instructorId: string, courseId: string) {
    return this.repo.getCourseEnrolledStudents(instructorId, courseId);
  }
}
