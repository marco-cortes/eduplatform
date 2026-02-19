import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import { notificationService } from "@/services/notification.service";
import type { Notification } from "@/types/notification";
import { useAuthStore } from "./auth";

const POLL_INTERVAL_MS = 60_000;
const DEV_POLL_INTERVAL_MS = 30_000;

export const useNotificationStore = defineStore("notification", () => {
  const authStore = useAuthStore();

  const notifications = ref<Notification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const meta = ref<{
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }>({ page: 1, limit: 20, total: 0, totalPages: 0 });

  const hasUnread = computed(() => unreadCount.value > 0);
  const pollInterval = computed(() =>
    import.meta.env.DEV ? DEV_POLL_INTERVAL_MS : POLL_INTERVAL_MS
  );

  let pollTimer: ReturnType<typeof setTimeout> | null = null;

  function clearError() {
    error.value = null;
  }

  async function fetchUnreadCount() {
    if (!authStore.isAuthenticated) return;
    try {
      const count = await notificationService.getUnreadCount();
      unreadCount.value = count;
    } catch {
      // Silently fail for unread count polling
    }
  }

  async function fetchNotifications(page = 1, unreadOnly = false) {
    if (!authStore.isAuthenticated) return;
    loading.value = true;
    error.value = null;
    try {
      const res = await notificationService.getNotifications(
        page,
        meta.value.limit,
        unreadOnly
      );
      notifications.value = res.notifications;
      meta.value = res.meta;
      await fetchUnreadCount();
    } catch (e) {
      error.value = e instanceof Error ? e.message : "Failed to load notifications";
    } finally {
      loading.value = false;
    }
  }

  async function markAsRead(id: string) {
    try {
      await notificationService.markAsRead(id);
      const n = notifications.value.find((x) => x.id === id);
      if (n) n.readAt = new Date().toISOString();
      await fetchUnreadCount();
    } catch {
      // ignore
    }
  }

  async function markAllAsRead() {
    try {
      await notificationService.markAllAsRead();
      notifications.value.forEach((n) => {
        n.readAt = n.readAt ?? new Date().toISOString();
      });
      unreadCount.value = 0;
    } catch {
      // ignore
    }
  }

  function startPolling() {
    stopPolling();
    if (!authStore.isAuthenticated) return;
    pollTimer = setInterval(fetchUnreadCount, pollInterval.value);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function getNotificationRoute(n: Notification): string {
    const m = n.metadata ?? {};
    switch (n.type) {
      case "purchase_success":
      case "new_announcement":
      case "new_review":
      case "comment_reply":
      case "new_course_from_followed_instructor":
        return m.enrollmentId
          ? `/account/my-courses/${m.enrollmentId}`
          : m.courseId
            ? `/courses/${m.courseId}`
            : "/account/my-courses";
      case "course_approved":
        return m.courseId ? `/instructor/courses/${m.courseId}/edit` : "/instructor";
      case "course_requested":
        return m.courseId ? `/admin/courses/${m.courseId}` : "/admin/courses";
      case "instructor_request":
        return "/admin/instructors";
      default:
        return "/account/notifications";
    }
  }

  watch(
    () => authStore.isAuthenticated,
    (authenticated) => {
      if (authenticated) {
        fetchUnreadCount();
        startPolling();
      } else {
        stopPolling();
        notifications.value = [];
        unreadCount.value = 0;
      }
    },
    { immediate: true }
  );

  return {
    notifications,
    unreadCount,
    hasUnread,
    loading,
    error,
    meta,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    startPolling,
    stopPolling,
    clearError,
    getNotificationRoute,
  };
});
