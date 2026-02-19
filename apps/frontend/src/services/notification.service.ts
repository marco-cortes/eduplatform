import { api, ApiError } from "./api";
import type { Notification, NotificationListResponse } from "@/types/notification";

const sanitize = (s: string): string =>
  s.replace(/[<>"']/g, "").slice(0, 500);

export const notificationService = {
  async getNotifications(
    page = 1,
    limit = 20,
    unreadOnly = false
  ): Promise<NotificationListResponse> {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (unreadOnly) params.set("unreadOnly", "true");

    type ApiResponse = {
      success: boolean;
      data: Notification[];
      meta?: NotificationListResponse["meta"];
    };
    const res = await api.get<ApiResponse>(`/notifications?${params.toString()}`);

    if (!res || !(res as ApiResponse).success) {
      throw new ApiError("Failed to load notifications");
    }

    const { data, meta } = res as ApiResponse;
    return {
      notifications: (data ?? []).map((n) => sanitizeNotification(n)),
      meta: meta ?? {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
    };
  },

  async getUnreadCount(): Promise<number> {
    type ApiResponse = { success: boolean; data: { count: number } };
    const res = await api.get<ApiResponse>("/notifications/unread-count");
    const count = (res as ApiResponse)?.data?.count ?? 0;
    return typeof count === "number" ? Math.max(0, count) : 0;
  },

  async markAsRead(id: string): Promise<void> {
    await api.patch<{ success: boolean }>(`/notifications/${id}/read`, {
      read: true,
    });
  },

  async markAllAsRead(): Promise<void> {
    await api.post<{ success: boolean }>("/notifications/mark-all-read");
  },
};

function sanitizeNotification(n: Notification): Notification {
  return {
    ...n,
    title: sanitize(n.title ?? ""),
    body: n.body ? sanitize(n.body) : null,
    metadata: n.metadata ?? null,
  };
}
