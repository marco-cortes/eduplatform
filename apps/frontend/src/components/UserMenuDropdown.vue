<template>
  <div class="relative shrink-0 self-center" ref="containerRef">
    <button
      type="button"
      @click="open = !open"
      class="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
    >
      <div class="w-9 h-9 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
        <img
          v-if="avatarUrl"
          :src="avatarUrl"
          alt="Profile"
          class="w-full h-full object-cover"
          @error="onAvatarError"
        />
        <span v-else class="text-sm font-semibold text-slate-600">
          {{ (displayName || authStore.user?.email || '?')[0].toUpperCase() }}
        </span>
      </div>
      <svg
        class="w-4 h-4 text-slate-500 transition-transform"
        :class="{ 'rotate-180': open }"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div
        v-if="open"
        class="absolute right-0 mt-2 w-48 rounded-lg bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 z-50"
      >
        <router-link
          v-if="authStore.user?.role === 'instructor' || authStore.user?.role === 'admin'"
          to="/instructor"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
          {{ $t('nav.teachCourses') }}
        </router-link>
        <router-link
          v-if="authStore.user?.role === 'admin'"
          to="/admin"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          {{ $t('admin.dashboard') }}
        </router-link>
        <router-link
          to="/account/notifications"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {{ $t('notifications.title') }}
        </router-link>
        <router-link
          to="/account/my-courses"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {{ $t('nav.enrolledCourses') }}
        </router-link>
        <router-link
          to="/account"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {{ $t('common.myAccount') }}
        </router-link>
        <router-link
          to="/account/billing"
          @click="open = false"
          class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {{ $t('billing.title') }}
        </router-link>
        <button
          type="button"
          @click="showLogoutModal = true; open = false"
          class="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {{ $t('common.logout') }}
        </button>
      </div>
    </Transition>

    <!-- Logout confirmation modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition ease-in duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="showLogoutModal"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4"
          @click.self="showLogoutModal = false"
        >
          <div class="absolute inset-0 bg-black/50" aria-hidden="true" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <h3 class="font-semibold text-lg text-slate-900 mb-2">{{ $t('logout.title') }}</h3>
            <p class="text-slate-600 text-sm mb-6">{{ $t('logout.confirm') }}</p>
            <div class="flex gap-3 justify-end">
              <button
                type="button"
                @click="showLogoutModal = false"
                class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
              >
                {{ $t('logout.cancel') }}
              </button>
              <button
                type="button"
                @click="confirmLogout"
                class="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                {{ $t('common.logout') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { authService } from "@/services/auth.service";

const authStore = useAuthStore();
const router = useRouter();

const open = ref(false);
const showLogoutModal = ref(false);
const containerRef = ref<HTMLElement | null>(null);
const avatarUrl = ref("");
const displayName = ref("");

onMounted(async () => {
  if (authStore.isAuthenticated) {
    try {
      const info = await authService.getAccountInfo();
      avatarUrl.value = info.profile?.avatarUrl ?? "";
      displayName.value = info.profile?.displayName ?? "";
    } catch {
      // Keep defaults
    }
  }
});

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

function onAvatarError() {
  avatarUrl.value = "";
}

async function confirmLogout() {
  showLogoutModal.value = false;
  await authStore.logout();
  router.push("/");
}
</script>
