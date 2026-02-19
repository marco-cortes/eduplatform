import { createId } from "../../db/schema/common";
import { NotificationsRepository } from "./repository";
import type { NotificationType } from "../../db/schema";

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  metadata?: Record<string, unknown> | null;
};

export class NotificationsService {
  constructor(private repo: NotificationsRepository) {}

  async create(input: CreateNotificationInput): Promise<string> {
    const id = createId();
    await this.repo.create({
      id,
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body ?? null,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    });
    return id;
  }

  async listForUser(
    userId: string,
    page: number,
    limit: number,
    unreadOnly?: boolean
  ) {
    const offset = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.repo.findByUser(userId, limit, offset, unreadOnly),
      this.repo.countByUser(userId, unreadOnly),
    ]);
    return {
      notifications: items.map((row) => ({
        id: row.id,
        userId: row.userId,
        type: row.type,
        title: row.title,
        body: row.body,
        metadata: row.metadata ? (JSON.parse(row.metadata) as Record<string, unknown>) : null,
        readAt: row.readAt,
        createdAt: row.createdAt,
      })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.repo.countUnread(userId);
  }

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    const notification = await this.repo.findById(notificationId);
    if (!notification || notification.userId !== userId) {
      return;
    }
    await this.repo.markAsRead(notificationId, userId);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.repo.markAllAsRead(userId);
  }
}
