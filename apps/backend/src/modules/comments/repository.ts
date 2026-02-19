import { eq, desc, and, isNull } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  courseComments,
  users,
  userProfiles,
} from "../../db/schema";

export type CommentWithAuthor = {
  id: string;
  userId: string;
  courseId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  displayName: string | null;
  avatarUrl: string | null;
  replies?: CommentWithAuthor[];
};

export class CommentsRepository {
  constructor(private db: DrizzleDB) {}

  async findByCourse(courseId: string, limit: number, offset: number, parentId: string | null = null) {
    const rows = await this.db
      .select({
        id: courseComments.id,
        userId: courseComments.userId,
        courseId: courseComments.courseId,
        parentId: courseComments.parentId,
        content: courseComments.content,
        createdAt: courseComments.createdAt,
        updatedAt: courseComments.updatedAt,
        displayName: userProfiles.displayName,
        avatarUrl: userProfiles.avatarUrl,
      })
      .from(courseComments)
      .innerJoin(users, eq(courseComments.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(
        parentId === null
          ? and(eq(courseComments.courseId, courseId), isNull(courseComments.parentId))
          : and(eq(courseComments.courseId, courseId), eq(courseComments.parentId, parentId))
      )
      .orderBy(desc(courseComments.createdAt))
      .limit(limit)
      .offset(offset);

    if (parentId !== null) {
      return rows as unknown as CommentWithAuthor[];
    }

    const withReplies: CommentWithAuthor[] = [];
    for (const row of rows) {
      const replies = await this.findByCourse(courseId, 20, 0, row.id);
      withReplies.push({
        ...row,
        parentId: row.parentId,
        replies: replies as CommentWithAuthor[],
      } as CommentWithAuthor);
    }
    return withReplies;
  }

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(courseComments)
      .where(eq(courseComments.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    userId: string;
    courseId: string;
    parentId?: string;
    content: string;
  }) {
    await this.db.insert(courseComments).values({
      ...data,
      parentId: data.parentId ?? null,
    });
  }

  async update(id: string, userId: string, content: string) {
    await this.db
      .update(courseComments)
      .set({
        content,
        updatedAt: new Date().toISOString(),
      })
      .where(and(eq(courseComments.id, id), eq(courseComments.userId, userId)));
  }

  async delete(id: string, userId: string) {
    await this.db
      .delete(courseComments)
      .where(and(eq(courseComments.id, id), eq(courseComments.userId, userId)));
  }

  async moderateComment(id: string, adminId: string, status: "approved" | "rejected" | "hidden") {
    await this.db
      .update(courseComments)
      .set({
        moderationStatus: status,
        moderatedAt: new Date().toISOString(),
        moderatedBy: adminId,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(courseComments.id, id));
  }
}
