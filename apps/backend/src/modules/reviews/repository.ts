import { eq, desc, and, sql } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  courseReviews,
  enrollments,
  users,
  userProfiles,
  courses,
} from "../../db/schema";

export class ReviewsRepository {
  constructor(private db: DrizzleDB) {}

  async findByCourse(courseId: string, limit: number, offset: number) {
    const rows = await this.db
      .select({
        id: courseReviews.id,
        userId: courseReviews.userId,
        rating: courseReviews.rating,
        reviewText: courseReviews.reviewText,
        createdAt: courseReviews.createdAt,
        displayName: userProfiles.displayName,
        avatarUrl: userProfiles.avatarUrl,
      })
      .from(courseReviews)
      .innerJoin(users, eq(courseReviews.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(courseReviews.courseId, courseId))
      .orderBy(desc(courseReviews.createdAt))
      .limit(limit)
      .offset(offset);
    return rows;
  }

  async countByCourse(courseId: string): Promise<number> {
    const [r] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(courseReviews)
      .where(eq(courseReviews.courseId, courseId));
    return Number(r?.count ?? 0);
  }

  async getAvgRating(courseId: string): Promise<number | null> {
    const [r] = await this.db
      .select({ avg: sql<number>`avg(${courseReviews.rating})` })
      .from(courseReviews)
      .where(eq(courseReviews.courseId, courseId));
    const avg = r?.avg;
    return avg != null ? Math.round(avg * 10) / 10 : null;
  }

  async findByUserAndCourse(userId: string, courseId: string) {
    const [row] = await this.db
      .select()
      .from(courseReviews)
      .where(
        and(
          eq(courseReviews.userId, userId),
          eq(courseReviews.courseId, courseId)
        )
      )
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    userId: string;
    courseId: string;
    enrollmentId?: string;
    rating: number;
    reviewText?: string;
  }) {
    await this.db.insert(courseReviews).values(data);
  }

  async update(
    userId: string,
    courseId: string,
    data: { rating: number; reviewText?: string }
  ) {
    await this.db
      .update(courseReviews)
      .set({
        rating: data.rating,
        reviewText: data.reviewText ?? null,
        updatedAt: new Date().toISOString(),
      })
      .where(
        and(
          eq(courseReviews.userId, userId),
          eq(courseReviews.courseId, courseId)
        )
      );
  }

  async hasEnrollment(userId: string, courseId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, userId),
          eq(enrollments.courseId, courseId),
          eq(enrollments.status, "active")
        )
      )
      .limit(1);
    return !!row;
  }
}
