<template>
  <div class="max-w-3xl mx-auto py-8">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div>
        <h1 class="font-display text-2xl font-bold text-slate-900">{{ $t('notifications.title') }}</h1>
        <p class="text-slate-600 mt-1">{{ $t('notifications.subtitle') }}</p>
      </div>
      <button
        v-if="notificationStore.hasUnread"
        @click="markAllRead"
        :disabled="markingAll"
        class="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg disabled:opacity-50 transition-colors"
      >
        {{ markingAll ? $t('common.loading') : $t('notifications.markAllRead') }}
      </button>
    </div>

    <AppErrorMessage
      v-if="notificationStore.error"
      :message="notificationStore.error"
      class="mb-6 text-sm"
    >
      <template #action>
        <button @click="notificationStore.clearError()" class="underline shrink-0">{{ $t('common.hide') }}</button>
      </template>
    </AppErrorMessage>

    <div v-if="notificationStore.loading && notificationStore.notifications.length === 0" class="py-16 text-center text-slate-500">
      {{ $t('common.loading') }}
    </div>

    <AppCard v-else-if="notificationStore.notifications.length === 0" padding="lg" class="text-center">
      <AppEmptyState
        :title="$t('notifications.empty')"
        :description="$t('notifications.emptyHint')"
      >
        <template #icon>
          <svg class="mx-auto h-14 w-14 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </template>
      </AppEmptyState>
    </AppCard>

    <ul v-else class="space-y-0 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
      <li
        v-for="n in notificationStore.notifications"
        :key="n.id"
        :class="{ 'bg-primary-50/30': !n.readAt }"
      >
        <router-link
          :to="notificationStore.getNotificationRoute(n)"
          @click="handleClick(n)"
          class="block px-6 py-4 hover:bg-slate-50 transition-colors"
        >
          <div class="flex items-start gap-4">
            <div class="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" :class="iconBgClass(n.type)">
              <svg class="w-5 h-5" :class="iconColorClass(n.type)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconPath(n.type)" />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-medium text-slate-900">{{ n.title }}</p>
              <p v-if="n.body" class="text-slate-600 text-sm mt-1">{{ n.body }}</p>
              <span class="text-slate-400 text-xs mt-2 block">{{ formatDateTime(n.createdAt, userTimezone) }}</span>
            </div>
            <span v-if="!n.readAt" class="shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-2" />
          </div>
        </router-link>
      </li>
    </ul>

    <div
      v-if="notificationStore.meta.totalPages > 1"
      class="mt-6 flex justify-center gap-2"
    >
      <button
        :disabled="notificationStore.meta.page <= 1"
        @click="goToPage(notificationStore.meta.page - 1)"
        class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ $t('common.back') }}
      </button>
      <span class="px-4 py-2 text-slate-600 text-sm">
        {{ notificationStore.meta.page }} / {{ notificationStore.meta.totalPages }}
      </span>
      <button
        :disabled="notificationStore.meta.page >= notificationStore.meta.totalPages"
        @click="goToPage(notificationStore.meta.page + 1)"
        class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ $t('nav.next', 'Siguiente') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useNotificationStore } from "@/stores/notification";
import { authService } from "@/services/auth.service";
import { formatDateTime } from "@/utils/format";
import AppErrorMessage from "@/components/ui/AppErrorMessage.vue";
import AppCard from "@/components/ui/AppCard.vue";
import AppEmptyState from "@/components/ui/AppEmptyState.vue";
import type { Notification, NotificationType } from "@/types/notification";

const notificationStore = useNotificationStore();
const markingAll = ref(false);
const userTimezone = ref<string | undefined>();

const ICON_PATHS: Record<string, string> = {
  purchase_success: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  new_announcement: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z",
  new_review: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
  comment_reply: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
  new_course_from_followed_instructor: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  course_approved: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  course_requested: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  instructor_request: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z",
};

function iconPath(type: NotificationType): string {
  return ICON_PATHS[type] ?? "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9";
}

function iconBgClass(type: NotificationType): string {
  const map: Record<string, string> = {
    purchase_success: "bg-emerald-100",
    new_announcement: "bg-amber-100",
    new_review: "bg-blue-100",
    comment_reply: "bg-violet-100",
    new_course_from_followed_instructor: "bg-cyan-100",
    course_approved: "bg-emerald-100",
    course_requested: "bg-amber-100",
    instructor_request: "bg-amber-100",
  };
  return map[type] ?? "bg-slate-100";
}

function iconColorClass(type: NotificationType): string {
  const map: Record<string, string> = {
    purchase_success: "text-emerald-600",
    new_announcement: "text-amber-600",
    new_review: "text-blue-600",
    comment_reply: "text-violet-600",
    new_course_from_followed_instructor: "text-cyan-600",
    course_approved: "text-emerald-600",
    course_requested: "text-amber-600",
    instructor_request: "text-amber-600",
  };
  return map[type] ?? "text-slate-600";
}

function handleClick(n: Notification) {
  if (!n.readAt) {
    notificationStore.markAsRead(n.id);
  }
}

async function markAllRead() {
  markingAll.value = true;
  try {
    await notificationStore.markAllAsRead();
  } finally {
    markingAll.value = false;
  }
}

function goToPage(page: number) {
  notificationStore.fetchNotifications(page, false);
}

onMounted(async () => {
  try {
    const info = await authService.getAccountInfo();
    userTimezone.value = info?.timezone;
  } catch {
    // use browser default
  }
  notificationStore.fetchNotifications(1, false);
});
</script>
