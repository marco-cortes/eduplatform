import { api } from "./api";

export type InstructorEarnings = {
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

export type CourseStats = {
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

export type EnrolledStudent = {
  enrollmentId: string;
  userId: string;
  displayName: string | null;
  email: string;
  enrolledAt: string;
  completedCount: number;
  totalLessons: number;
  percent: number;
  isCompleted: boolean;
};

export type InstructorAnalyticsOverview = {
  earnings: InstructorEarnings;
  topCourses: CourseStats[];
  earningsByMonth: InstructorEarningsByPeriod[];
};

export type InstructorAnalyticsQuery = {
  periodStart?: string;
  periodEnd?: string;
  months?: number;
  groupBy?: "day" | "week" | "month";
};

function buildQueryString(params: InstructorAnalyticsQuery): string {
  const search = new URLSearchParams();
  if (params.periodStart) search.set("periodStart", params.periodStart);
  if (params.periodEnd) search.set("periodEnd", params.periodEnd);
  if (params.months != null) search.set("months", String(params.months));
  if (params.groupBy) search.set("groupBy", params.groupBy);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const instructorAnalyticsService = {
  async getOverview(query: InstructorAnalyticsQuery = {}) {
    const res = await api.get<{ success: boolean; data: InstructorAnalyticsOverview }>(
      `/instructors/analytics/overview${buildQueryString(query)}`
    );
    return (res as { data: InstructorAnalyticsOverview }).data;
  },

  async getEarnings(query: InstructorAnalyticsQuery = {}) {
    const res = await api.get<{
      success: boolean;
      data: { earnings: InstructorEarningsByPeriod[] };
    }>(`/instructors/analytics/earnings${buildQueryString(query)}`);
    return (res as { data: { earnings: InstructorEarningsByPeriod[] } }).data;
  },

  async getCoursesStats(query: InstructorAnalyticsQuery = {}) {
    const res = await api.get<{
      success: boolean;
      data: { courses: CourseStats[] };
    }>(`/instructors/analytics/courses${buildQueryString(query)}`);
    return (res as { data: { courses: CourseStats[] } }).data;
  },

  async getCourseDetailStats(courseId: string, query: InstructorAnalyticsQuery = {}) {
    const res = await api.get<{ success: boolean; data: CourseStats }>(
      `/instructors/analytics/courses/${courseId}${buildQueryString(query)}`
    );
    return (res as { data: CourseStats }).data;
  },

  async getCourseEnrolledStudents(courseId: string): Promise<EnrolledStudent[]> {
    const res = await api.get<{ success: boolean; data: { students: EnrolledStudent[] } }>(
      `/instructors/analytics/courses/${courseId}/students`
    );
    return (res as { data: { students: EnrolledStudent[] } }).data?.students ?? [];
  },
};
