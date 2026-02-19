import { eq, desc, and, isNull } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import { notifications } from "../../db/schema";
import type { NotificationType } from "../../db/schema";

export type NotificationRow = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string | null;
  metadata: string | null;
  readAt: string | null;
  createdAt: string;
};

export class NotificationsRepository {
  constructor(private db: DrizzleDB) {}

  async findByUser(
    userId: string,
    limit: number,
    offset: number,
    unreadOnly?: boolean
  ): Promise<NotificationRow[]> {
    const conditions = unreadOnly
      ? and(eq(notifications.userId, userId), isNull(notifications.readAt))
      : eq(notifications.userId, userId);

    const rows = await this.db
      .select()
      .from(notifications)
      .where(conditions)
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);

    return rows as NotificationRow[];
  }

  async countByUser(userId: string, unreadOnly?: boolean): Promise<number> {
    const conditions = unreadOnly
      ? and(eq(notifications.userId, userId), isNull(notifications.readAt))
      : eq(notifications.userId, userId);

    const rows = await this.db
      .select()
      .from(notifications)
      .where(conditions);
    return rows.length;
  }

  async countUnread(userId: string): Promise<number> {
    const rows = await this.db
      .select()
      .from(notifications)
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
    return rows.length;
  }

  async findById(id: string): Promise<NotificationRow | null> {
    const [row] = await this.db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id))
      .limit(1);
    return (row as NotificationRow) ?? null;
  }

  async create(data: {
    id: string;
    userId: string;
    type: NotificationType | string;
    title: string;
    body?: string | null;
    metadata?: string | null;
  }): Promise<void> {
    await this.db.insert(notifications).values({
      id: data.id,
      userId: data.userId,
      type: data.type,
      title: data.title,
      body: data.body ?? null,
      metadata: data.metadata ?? null,
    });
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.db
      .update(notifications)
      .set({ readAt: now })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async markAllAsRead(userId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.db
      .update(notifications)
      .set({ readAt: now })
      .where(eq(notifications.userId, userId));
  }
}
