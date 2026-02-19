<template>
  <div class="relative" ref="containerRef">
    <button
      type="button"
      @click="toggle"
      class="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
      :aria-label="$t('notifications.bellLabel')"
    >
      <svg
        class="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
      <span
        v-if="notificationStore.hasUnread"
        class="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white"
      >
        {{ notificationStore.unreadCount > 9 ? "9+" : notificationStore.unreadCount }}
      </span>
    </button>

    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open"
        class="absolute right-0 mt-2 w-96 max-h-[480px] rounded-xl bg-white shadow-xl ring-1 ring-slate-200 z-50 overflow-hidden flex flex-col"
      >
        <div class="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-semibold text-slate-900">{{ $t('notifications.title') }}</h3>
          <router-link
            to="/account/notifications"
            @click="open = false"
            class="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {{ $t('notifications.viewAll') }}
          </router-link>
        </div>

        <div v-if="notificationStore.loading" class="p-8 text-center text-slate-500 text-sm">
          {{ $t('common.loading') }}
        </div>

        <div
          v-else-if="notificationStore.notifications.length === 0"
          class="p-8 text-center text-slate-500 text-sm"
        >
          {{ $t('notifications.empty') }}
        </div>

        <ul v-else class="overflow-y-auto flex-1 divide-y divide-slate-100">
          <li
            v-for="n in notificationStore.notifications.slice(0, 10)"
            :key="n.id"
            class="hover:bg-slate-50"
          >
            <router-link
              :to="notificationStore.getNotificationRoute(n)"
              @click="handleClick(n)"
              :class="[
                'block px-4 py-3',
                !n.readAt ? 'bg-primary-50/50' : ''
              ]"
            >
              <p class="font-medium text-slate-900 text-sm line-clamp-1">{{ n.title }}</p>
              <p v-if="n.body" class="text-slate-600 text-xs mt-0.5 line-clamp-2">{{ n.body }}</p>
              <span class="text-slate-400 text-xs mt-1 block">{{ formatDate(n.createdAt) }}</span>
            </router-link>
          </li>
        </ul>

        <div class="p-3 border-t border-slate-100 bg-slate-50">
          <router-link
            to="/account/notifications"
            @click="open = false"
            class="block text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {{ $t('notifications.viewAll') }}
          </router-link>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import { useNotificationStore } from "@/stores/notification";
import type { Notification } from "@/types/notification";

const notificationStore = useNotificationStore();
const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function toggle() {
  open.value = !open.value;
  if (open.value) {
    notificationStore.fetchNotifications(1, false);
  }
}

function handleClick(n: Notification) {
  if (!n.readAt) {
    notificationStore.markAsRead(n.id);
  }
  open.value = false;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});

watch(open, (isOpen) => {
  if (isOpen && notificationStore.notifications.length === 0) {
    notificationStore.fetchNotifications(1, false);
  }
});
</script>
