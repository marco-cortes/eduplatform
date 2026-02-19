import { eq, and, gte, sql, inArray } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  courses,
  enrollments,
  courseCompletions,
  lessonProgress,
  courseSections,
  courseLessons,
  userProfiles,
  users,
} from "../../db/schema";

export type InstructorEarningsRow = {
  grossRevenue: number;
  totalEnrollments: number;
  platformFee: number;
  netEarnings: number;
};

export type InstructorEarningsByPeriod = {
  period: string;
  grossRevenue: number;
  netEarnings: number;
  enrollments: number;
};

export type CourseStatsRow = {
  courseId: string;
  title: string;
  status: string;
  totalEnrollments: number;
  completions: number;
  lessonsWatched: number;
  totalLessons: number;
  grossRevenue: number;
  netEarnings: number;
};

export class InstructorAnalyticsRepository {
  constructor(private db: DrizzleDB) {}

  async getInstructorCourseIds(instructorId: string): Promise<string[]> {
    const rows = await this.db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.instructorId, instructorId));
    return rows.map((r) => r.id);
  }

  async verifyCourseOwnership(instructorId: string, courseId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: courses.id })
      .from(courses)
      .where(and(eq(courses.id, courseId), eq(courses.instructorId, instructorId)))
      .limit(1);
    return !!row;
  }

  async getEarningsSummary(
    instructorId: string,
    periodStart?: string,
    periodEnd?: string,
    revenueShare = 0.7
  ): Promise<InstructorEarningsRow> {
    const courseIds = await this.getInstructorCourseIds(instructorId);
    if (courseIds.length === 0) {
      return {
        grossRevenue: 0,
        totalEnrollments: 0,
        platformFee: 0,
        netEarnings: 0,
      };
    }

    const conditions = [
      eq(enrollments.status, "active"),
      inArray(enrollments.courseId, courseIds),
    ];
    if (periodStart) conditions.push(gte(enrollments.enrolledAt, periodStart));
    if (periodEnd) conditions.push(sql`${enrollments.enrolledAt} <= ${periodEnd}`);

    const [row] = await this.db
      .select({
        grossRevenue: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
        totalEnrollments: sql<number>`COUNT(*)`,
      })
      .from(enrollments)
      .where(and(...conditions));

    const gross = Number(row?.grossRevenue ?? 0);
    const count = Number(row?.totalEnrollments ?? 0);
    const net = gross * revenueShare;
    const platformFee = gross - net;

    return {
      grossRevenue: gross,
      totalEnrollments: count,
      platformFee,
      netEarnings: net,
    };
  }

  async getEarningsByMonth(
    instructorId: string,
    months: number,
    revenueShare = 0.7
  ): Promise<InstructorEarningsByPeriod[]> {
    const courseIds = await this.getInstructorCourseIds(instructorId);
    if (courseIds.length === 0) {
      const results: InstructorEarningsByPeriod[] = [];
      const now = new Date();
      for (let i = 0; i < months; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        results.push({
          period: d.toISOString().slice(0, 7),
          grossRevenue: 0,
          netEarnings: 0,
          enrollments: 0,
        });
      }
      return results.reverse();
    }

    const results: InstructorEarningsByPeriod[] = [];
    const now = new Date();

    for (let i = 0; i < months; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = d.toISOString().slice(0, 10);
      const end =
        new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10) +
        "T23:59:59.999Z";

      const [row] = await this.db
        .select({
          grossRevenue: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
          enrollments: sql<number>`COUNT(*)`,
        })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.status, "active"),
            inArray(enrollments.courseId, courseIds),
            gte(enrollments.enrolledAt, start),
            sql`${enrollments.enrolledAt} <= ${end}`
          )
        );

      const gross = Number(row?.grossRevenue ?? 0);
      const count = Number(row?.enrollments ?? 0);
      results.push({
        period: d.toISOString().slice(0, 7),
        grossRevenue: gross,
        netEarnings: gross * revenueShare,
        enrollments: count,
      });
    }

    return results.reverse();
  }

  async getCoursesWithStats(
    instructorId: string,
    periodStart?: string,
    periodEnd?: string,
    revenueShare = 0.7
  ): Promise<CourseStatsRow[]> {
    const courseList = await this.db
      .select({
        id: courses.id,
        title: courses.title,
        status: courses.status,
      })
      .from(courses)
      .where(eq(courses.instructorId, instructorId));

    const result: CourseStatsRow[] = [];

    for (const course of courseList) {
      const enrollConditions = [
        eq(enrollments.courseId, course.id),
        eq(enrollments.status, "active"),
      ];
      if (periodStart) enrollConditions.push(gte(enrollments.enrolledAt, periodStart));
      if (periodEnd) enrollConditions.push(sql`${enrollments.enrolledAt} <= ${periodEnd}`);

      const [enrollRow] = await this.db
        .select({
          totalEnrollments: sql<number>`COUNT(*)`,
          grossRevenue: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
        })
        .from(enrollments)
        .where(and(...enrollConditions));

      const [completionsRow] = await this.db
        .select({
          count: sql<number>`COUNT(*)`,
        })
        .from(courseCompletions)
        .where(eq(courseCompletions.courseId, course.id));

      const [lessonsRow] = await this.db
        .select({
          count: sql<number>`COUNT(*)`,
        })
        .from(courseLessons)
        .innerJoin(courseSections, eq(courseLessons.sectionId, courseSections.id))
        .where(eq(courseSections.courseId, course.id));

      const [lpRow] = await this.db
        .select({
          count: sql<number>`COUNT(*)`,
        })
        .from(lessonProgress)
        .innerJoin(enrollments, eq(lessonProgress.enrollmentId, enrollments.id))
        .where(
          and(
            eq(enrollments.courseId, course.id),
            eq(enrollments.status, "active")
          )
        );
      const lessonsWatched = Number(lpRow?.count ?? 0);

      const gross = Number(enrollRow?.grossRevenue ?? 0);
      result.push({
        courseId: course.id,
        title: course.title,
        status: course.status,
        totalEnrollments: Number(enrollRow?.totalEnrollments ?? 0),
        completions: Number(completionsRow?.count ?? 0),
        lessonsWatched,
        totalLessons: Number(lessonsRow?.count ?? 0),
        grossRevenue: gross,
        netEarnings: gross * revenueShare,
      });
    }

    return result.sort((a, b) => b.totalEnrollments - a.totalEnrollments);
  }

  async getCourseDetailStats(
    instructorId: string,
    courseId: string,
    periodStart?: string,
    periodEnd?: string,
    revenueShare = 0.7
  ): Promise<CourseStatsRow | null> {
    const owned = await this.verifyCourseOwnership(instructorId, courseId);
    if (!owned) return null;

    const [course] = await this.db
      .select({
        id: courses.id,
        title: courses.title,
        status: courses.status,
      })
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1);

    if (!course) return null;

    const enrollConditions = [
      eq(enrollments.courseId, courseId),
      eq(enrollments.status, "active"),
    ];
    if (periodStart) enrollConditions.push(gte(enrollments.enrolledAt, periodStart));
    if (periodEnd) enrollConditions.push(sql`${enrollments.enrolledAt} <= ${periodEnd}`);

    const [enrollRow] = await this.db
      .select({
        totalEnrollments: sql<number>`COUNT(*)`,
        grossRevenue: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
      })
      .from(enrollments)
      .where(and(...enrollConditions));

    const [completionsRow] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(courseCompletions)
      .where(eq(courseCompletions.courseId, courseId));

    const [lessonsRow] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(courseLessons)
      .innerJoin(courseSections, eq(courseLessons.sectionId, courseSections.id))
      .where(eq(courseSections.courseId, courseId));

    const [lpRow] = await this.db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(lessonProgress)
      .innerJoin(enrollments, eq(lessonProgress.enrollmentId, enrollments.id))
      .where(
        and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.status, "active")
        )
      );

    const gross = Number(enrollRow?.grossRevenue ?? 0);
    return {
      courseId: course.id,
      title: course.title,
      status: course.status,
      totalEnrollments: Number(enrollRow?.totalEnrollments ?? 0),
      completions: Number(completionsRow?.count ?? 0),
      lessonsWatched: Number(lpRow?.count ?? 0),
      totalLessons: Number(lessonsRow?.count ?? 0),
      grossRevenue: gross,
      netEarnings: gross * revenueShare,
    };
  }

  async getCourseEnrolledStudents(
    instructorId: string,
    courseId: string
  ): Promise<
    Array<{
      enrollmentId: string;
      userId: string;
      displayName: string | null;
      email: string;
      enrolledAt: string;
      completedCount: number;
      totalLessons: number;
      percent: number;
      isCompleted: boolean;
    }>
  > {
    const owned = await this.verifyCourseOwnership(instructorId, courseId);
    if (!owned) return [];

    const [totalLessonsRow] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(courseLessons)
      .innerJoin(courseSections, eq(courseLessons.sectionId, courseSections.id))
      .where(eq(courseSections.courseId, courseId));
    const totalLessons = Number(totalLessonsRow?.count ?? 0);

    const enrollmentRows = await this.db
      .select({
        enrollmentId: enrollments.id,
        userId: enrollments.userId,
        enrolledAt: enrollments.enrolledAt,
        displayName: userProfiles.displayName,
        email: users.email,
      })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(and(eq(enrollments.courseId, courseId), eq(enrollments.status, "active")))
      .orderBy(enrollments.enrolledAt);

    const result = [];
    for (const row of enrollmentRows) {
      const [completedRow] = await this.db
        .select({ count: sql<number>`COUNT(*)` })
        .from(lessonProgress)
        .where(eq(lessonProgress.enrollmentId, row.enrollmentId));
      const completedCount = Number(completedRow?.count ?? 0);
      const [isCompletedRow] = await this.db
        .select()
        .from(courseCompletions)
        .where(eq(courseCompletions.enrollmentId, row.enrollmentId))
        .limit(1);
      const percent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
      result.push({
        enrollmentId: row.enrollmentId,
        userId: row.userId,
        displayName: row.displayName ?? null,
        email: row.email ?? "",
        enrolledAt: row.enrolledAt,
        completedCount,
        totalLessons,
        percent,
        isCompleted: !!isCompletedRow,
      });
    }
    return result;
  }
}
