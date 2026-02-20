<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14 sm:h-16">
          <router-link to="/" class="flex items-center min-w-0 hover:opacity-90 transition-opacity">
            <img src="/logo.svg" alt="EduPlatform" class="h-8 sm:h-9 w-auto max-w-[200px]" />
          </router-link>
          <nav class="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <NotificationBell />
            <UserMenuDropdown />
          </nav>
        </div>
      </div>
    </header>
    <main
      class="flex-1 w-full max-w-7xl mx-auto px-4 py-6 sm:py-8"
    >
      <nav
        class="flex items-center gap-2 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
        aria-label="Account sections"
      >
        <router-link
          to="/account"
          class="shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
          :class="$route.path === '/account' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          {{ $t('common.myAccount') }}
        </router-link>
        <router-link
          to="/account/my-courses"
          class="shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
          :class="$route.path.startsWith('/account/my-courses') ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          {{ $t('nav.enrolledCourses') }}
        </router-link>
        <router-link
          to="/account/billing"
          class="shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
          :class="$route.path === '/account/billing' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          {{ $t('billing.title') }}
        </router-link>
        <router-link
          to="/account/notifications"
          class="shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
          :class="$route.path === '/account/notifications' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          {{ $t('notifications.title') }}
        </router-link>
      </nav>
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import NotificationBell from "@/components/notifications/NotificationBell.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
</script>
