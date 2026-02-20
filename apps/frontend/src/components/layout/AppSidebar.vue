<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-primary-900 text-primary-100 shadow-xl transition-transform duration-200 ease-out lg:translate-x-0"
    :class="{ '-translate-x-full': !open }"
    aria-label="Navegación principal"
  >
    <!-- Logo -->
    <div class="flex h-14 shrink-0 items-center justify-between border-b border-primary-800/60 px-4 lg:border-0">
      <router-link
        to="/"
        class="flex items-center gap-2.5 hover:opacity-90 transition-opacity min-w-0"
        @click="onNavigate"
      >
        <img src="/logo-icon.svg" alt="" class="h-10 w-10 shrink-0" aria-hidden="true" />
        <span class="font-display font-bold text-lg text-white truncate">EduPlatform</span>
      </router-link>
      <button
        type="button"
        class="lg:hidden p-2 rounded-lg text-primary-300 hover:bg-primary-800/60 hover:text-white"
        aria-label="Cerrar menú"
        @click="emit('update:open', false)"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <nav class="sidebar-nav flex-1 overflow-y-auto py-4 px-3 space-y-6">
      <!-- Descubrir (todos) -->
      <div>
        <p class="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-primary-400">
          {{ $t('nav.sidebar.discover') }}
        </p>
        <ul class="space-y-0.5">
          <li>
            <router-link
              to="/"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/') && $route.path === '/' ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              {{ $t('nav.sidebar.home') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/courses"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/courses') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {{ $t('discovery.browseCourses') }}
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Mi cuenta (autenticado) -->
      <div v-if="authStore.isAuthenticated">
        <p class="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-primary-400">
          {{ $t('nav.sidebar.account') }}
        </p>
        <ul class="space-y-0.5">
          <li>
            <router-link
              to="/account"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/account') && $route.path === '/account' ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {{ $t('common.myAccount') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/account/my-courses"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/account/my-courses') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ $t('nav.enrolledCourses') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/account/billing"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/account/billing') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {{ $t('billing.title') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/account/notifications"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/account/notifications') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {{ $t('notifications.title') }}
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Instructor (rol instructor o admin) -->
      <div v-if="isInstructor">
        <p class="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-primary-400">
          {{ $t('nav.sidebar.instructor') }}
        </p>
        <ul class="space-y-0.5">
          <li>
            <router-link
              to="/instructor"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/instructor') && $route.path === '/instructor' ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
              {{ $t('course.myCourses') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/instructor/analytics"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/instructor/analytics') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {{ $t('instructorAnalytics.title') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/instructor/courses/new"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/instructor/courses/new') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              {{ $t('course.addCourse') }}
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Admin (solo rol admin) -->
      <div v-if="authStore.user?.role === 'admin'">
        <p class="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-primary-400">
          {{ $t('nav.sidebar.admin') }}
        </p>
        <ul class="space-y-0.5">
          <li>
            <router-link
              to="/admin"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin') && $route.path === '/admin' ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" />
              </svg>
              {{ $t('admin.dashboard') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/users"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/users') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              {{ $t('admin.users.title') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/instructors"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/instructors') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
              {{ $t('admin.instructors') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/courses"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/courses') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              {{ $t('admin.courses') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/categories"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/categories') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              {{ $t('admin.categories') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/coupons"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/coupons') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              {{ $t('admin.coupons') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/banners"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/banners') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ $t('admin.banners') }}
            </router-link>
          </li>
          <li>
            <router-link
              to="/admin/cms"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              :class="isActive('/admin/cms') ? 'bg-primary-600 text-white' : 'text-primary-200 hover:bg-primary-800/70 hover:text-white'"
              @click="onNavigate"
            >
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              {{ $t('admin.cms') }}
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Ver sitio (si estamos en admin o instructor) -->
    <div
      v-if="authStore.isAuthenticated && (isInstructor || authStore.user?.role === 'admin')"
      class="shrink-0 border-t border-primary-800/60 p-3"
    >
      <router-link
        to="/"
        class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-primary-300 hover:bg-primary-800/70 hover:text-white transition-colors"
        @click="onNavigate"
      >
        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
        {{ $t('admin.viewSite') }}
      </router-link>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const authStore = useAuthStore();
const route = useRoute();

const isInstructor = computed(() => {
  const r = authStore.user?.role;
  return r === "instructor" || r === "admin";
});

function isActive(path: string): boolean {
  const p = route.path;
  if (path === "/") return p === "/";
  return p === path || p.startsWith(path + "/");
}

function onNavigate() {
  emit("update:open", false);
}
</script>

<style scoped>
.sidebar-nav {
  scrollbar-color: rgb(7 89 133) rgb(12 74 110); /* primary-800, primary-900 */
  scrollbar-width: thin;
}
.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}
.sidebar-nav::-webkit-scrollbar-track {
  background: rgb(12 74 110); /* primary-900 */
}
.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgb(7 89 133); /* primary-800 */
  border-radius: 3px;
}
.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgb(3 105 161); /* primary-700 */
}
</style>
