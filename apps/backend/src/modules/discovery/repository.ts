import { eq, and, sql, desc, asc, like, or, inArray } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  courses,
  courseApprovedSnapshots,
  categories,
  subcategories,
  users,
  userProfiles,
  instructorRatings,
} from "../../db/schema";
import type { DiscoverCoursesInput } from "./schemas";

function computeDurationFromContentJson(contentJson: string): number {
  try {
    const structure = JSON.parse(contentJson) as Array<{
      lessons?: Array<{ durationSeconds?: number }>;
    }>;
    let total = 0;
    for (const item of structure) {
      for (const lesson of item.lessons ?? []) {
        total += lesson.durationSeconds ?? 0;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export class DiscoveryRepository {
  constructor(private db: DrizzleDB) {}

  async discoverCourses(input: DiscoverCoursesInput) {
    const { q, category, subcategory, price, level, language, sort, page, limit } =
      input;
    const offset = (page - 1) * limit;

    const conditions = [
      eq(courses.status, "published"),
      sql`${courseApprovedSnapshots.courseId} IS NOT NULL`,
    ];

    if (category) {
      conditions.push(eq(courseApprovedSnapshots.categoryId, category));
    }
    if (subcategory) {
      conditions.push(eq(courseApprovedSnapshots.subcategoryId, subcategory));
    }
    if (level) {
      conditions.push(eq(courseApprovedSnapshots.level, level));
    }
    if (language) {
      conditions.push(eq(courseApprovedSnapshots.language, language));
    }
    if (price === "free") {
      conditions.push(sql`${courseApprovedSnapshots.price} = 0`);
    } else if (price === "paid") {
      conditions.push(sql`${courseApprovedSnapshots.price} > 0`);
    }

    let searchCondition = sql`1=1`;
    if (q && q.length > 0) {
      const pattern = `%${q}%`;
      searchCondition = or(
        like(courseApprovedSnapshots.title, pattern),
        like(courseApprovedSnapshots.description, pattern),
        like(courseApprovedSnapshots.tags, pattern)
      )!;
    }

    const orderBy =
      sort === "recent"
        ? desc(courseApprovedSnapshots.approvedAt)
        : sort === "popular"
          ? desc(courses.publishedAt)
          : sort === "price_asc"
            ? asc(courseApprovedSnapshots.price)
            : sort === "price_desc"
              ? desc(courseApprovedSnapshots.price)
              : desc(courseApprovedSnapshots.approvedAt);

    const baseQuery = this.db
      .select({
        id: courses.id,
        instructorId: courses.instructorId,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        price: courseApprovedSnapshots.price,
        language: courseApprovedSnapshots.language,
        level: courseApprovedSnapshots.level,
        categoryId: courseApprovedSnapshots.categoryId,
        subcategoryId: courseApprovedSnapshots.subcategoryId,
        contentJson: courseApprovedSnapshots.contentJson,
        publishedAt: courses.publishedAt,
        instructorName: userProfiles.displayName,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(and(...conditions, searchCondition));

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .where(and(...conditions, searchCondition));

    const rows = await baseQuery.orderBy(orderBy).limit(limit).offset(offset);

    const total = Number(countResult?.count ?? 0);
    const items = rows.map((r) => ({
      ...r,
      durationSeconds: computeDurationFromContentJson(r.contentJson),
      rating: null as number | null,
      studentsCount: 0,
      categoryName: null as string | null,
      subcategoryName: null as string | null,
    }));

    const categoryIds = [...new Set(items.map((i) => i.categoryId).filter(Boolean))] as string[];
    const subcategoryIds = [...new Set(items.map((i) => i.subcategoryId).filter(Boolean))] as string[];

    if (categoryIds.length > 0) {
      const cats = await this.db
        .select({ id: categories.id, name: categories.name })
        .from(categories)
        .where(inArray(categories.id, categoryIds));
      const catMap = Object.fromEntries(cats.map((c) => [c.id, c.name]));
      for (const item of items) {
        if (item.categoryId) item.categoryName = catMap[item.categoryId] ?? null;
      }
    }
    if (subcategoryIds.length > 0) {
      const subs = await this.db
        .select({ id: subcategories.id, name: subcategories.name })
        .from(subcategories)
        .where(inArray(subcategories.id, subcategoryIds));
      const subMap = Object.fromEntries(subs.map((s) => [s.id, s.name]));
      for (const item of items) {
        if (item.subcategoryId) item.subcategoryName = subMap[item.subcategoryId] ?? null;
      }
    }

    for (const item of items) {
      delete (item as Record<string, unknown>).contentJson;
    }

    return { items, total };
  }

  async autocomplete(query: string, limit: number) {
    const pattern = `%${query}%`;
    const rows = await this.db
      .select({
        id: courses.id,
        title: courseApprovedSnapshots.title,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .where(
        and(
          eq(courses.status, "published"),
          or(
            like(courseApprovedSnapshots.title, pattern),
            like(courseApprovedSnapshots.description, pattern)
          )!
        )
      )
      .limit(limit);

    return rows;
  }

  async getRecommended(limit: number) {
    const rows = await this.db
      .select({
        id: courses.id,
        instructorId: courses.instructorId,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        price: courseApprovedSnapshots.price,
        language: courseApprovedSnapshots.language,
        level: courseApprovedSnapshots.level,
        contentJson: courseApprovedSnapshots.contentJson,
        publishedAt: courses.publishedAt,
        instructorName: userProfiles.displayName,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(courses.status, "published"))
      .orderBy(desc(courseApprovedSnapshots.approvedAt))
      .limit(limit);

    return rows.map((r) => {
      const { contentJson, ...rest } = r;
      return {
        ...rest,
        durationSeconds: computeDurationFromContentJson(contentJson),
        rating: null as number | null,
        studentsCount: 0,
      };
    });
  }

  async getTrending(limit: number) {
    return this.getRecommended(limit);
  }

  async getCourseForStudent(courseId: string) {
    const [row] = await this.db
      .select({
        id: courses.id,
        instructorId: courses.instructorId,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        price: courseApprovedSnapshots.price,
        language: courseApprovedSnapshots.language,
        level: courseApprovedSnapshots.level,
        requirements: courseApprovedSnapshots.requirements,
        learningObjectives: courseApprovedSnapshots.learningObjectives,
        targetAudience: courseApprovedSnapshots.targetAudience,
        contentJson: courseApprovedSnapshots.contentJson,
        publishedAt: courses.publishedAt,
        instructorName: userProfiles.displayName,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(
        and(eq(courses.id, courseId), eq(courses.status, "published"))
      )
      .limit(1);

    if (!row) return null;
    const { contentJson, ...rest } = row;
    type QuizPublic = { id: string; title: string; passingScore: number };
    type StructureItem = {
      section: { id: string; title: string };
      lessons: Array<{ id: string; title: string; durationSeconds?: number; isPreviewFree?: boolean }>;
      quizzes?: Array<QuizPublic & { questions?: unknown[] }>;
    };
    let structure: StructureItem[] = [];
    try {
      const parsed = typeof contentJson === "string" ? contentJson : JSON.stringify(contentJson);
      const raw = JSON.parse(parsed) as StructureItem[];
      structure = raw.map((item) => ({
        section: item.section,
        lessons: item.lessons ?? [],
        quizzes: Array.isArray(item.quizzes)
          ? item.quizzes.map((q) => ({ id: q.id, title: q.title, passingScore: q.passingScore ?? 70 }))
          : undefined,
      }));
    } catch (e) {
      console.error("Invalid contentJson for course", courseId, e);
    }
    return {
      ...rest,
      structure,
    };
  }

  async getInstructorPublicProfile(instructorId: string) {
    const [instructor] = await this.db
      .select({
        id: users.id,
        displayName: userProfiles.displayName,
        headline: userProfiles.headline,
        bio: userProfiles.bio,
        avatarUrl: userProfiles.avatarUrl,
        websiteUrl: userProfiles.websiteUrl,
        expertise: userProfiles.expertise,
        experienceYears: userProfiles.experienceYears,
        languagesSpoken: userProfiles.languagesSpoken,
        phone: userProfiles.phone,
      })
      .from(users)
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(
        and(eq(users.id, instructorId), eq(users.role, "instructor"))
      )
      .limit(1);

    if (!instructor) return null;

    const [ratingAgg] = await this.db
      .select({
        avgRating: sql<number>`coalesce(avg(${instructorRatings.rating}), 0)`,
        total: sql<number>`count(*)`,
      })
      .from(instructorRatings)
      .where(eq(instructorRatings.instructorId, instructorId));

    const totalRatings = Number(ratingAgg?.total ?? 0);
    const averageRating =
      totalRatings > 0 ? Math.round(Number(ratingAgg?.avgRating ?? 0) * 10) / 10 : 0;

    const coursesList = await this.db
      .select({
        id: courses.id,
        title: courseApprovedSnapshots.title,
        description: courseApprovedSnapshots.description,
        thumbnailUrl: courseApprovedSnapshots.thumbnailUrl,
        price: courseApprovedSnapshots.price,
        language: courseApprovedSnapshots.language,
        level: courseApprovedSnapshots.level,
        contentJson: courseApprovedSnapshots.contentJson,
      })
      .from(courses)
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .where(
        and(eq(courses.instructorId, instructorId), eq(courses.status, "published"))
      )
      .orderBy(desc(courseApprovedSnapshots.approvedAt));

    const coursesListClean = coursesList.map((c) => {
      const { contentJson, ...rest } = c;
      return {
        ...rest,
        durationSeconds: computeDurationFromContentJson(contentJson),
        rating: null as number | null,
        studentsCount: 0,
      };
    });

    return {
      ...instructor,
      averageRating,
      totalRatings,
      courses: coursesListClean,
    };
  }
}
