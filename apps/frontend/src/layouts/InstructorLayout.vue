<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14 sm:h-16">
          <div class="flex items-center gap-4 sm:gap-8 min-w-0">
            <button
              type="button"
              class="md:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Menu"
              @click="mobileMenuOpen = !mobileMenuOpen"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <router-link to="/instructor" class="flex items-center gap-2 shrink-0 hover:opacity-90 transition-opacity" @click="mobileMenuOpen = false">
              <img src="/logo.svg" alt="EduPlatform" class="h-8 sm:h-9 w-auto max-w-[200px]" />
              <span class="text-slate-500 text-xs sm:text-sm hidden sm:inline">Instructor</span>
            </router-link>
            <nav class="hidden md:flex items-center gap-1">
              <router-link
                to="/instructor"
                class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
                :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor' }"
              >
                {{ $t('course.myCourses') }}
              </router-link>
              <router-link
                to="/instructor/analytics"
                class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
                :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor/analytics' }"
              >
                {{ $t('instructorAnalytics.title') }}
              </router-link>
              <router-link
                to="/instructor/courses/new"
                class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
                :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor/courses/new' }"
              >
                {{ $t('course.addCourse') }}
              </router-link>
            </nav>
          </div>
          <div class="flex items-center gap-1 sm:gap-2 shrink-0">
            <router-link to="/" class="hidden sm:inline text-slate-600 hover:text-slate-900 text-sm">
              {{ $t('admin.viewSite') }}
            </router-link>
            <LanguageSwitcher />
            <NotificationBell />
            <UserMenuDropdown />
          </div>
        </div>
      </div>

      <!-- Mobile nav -->
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition ease-in duration-150"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <nav
          v-if="mobileMenuOpen"
          class="md:hidden border-t border-slate-200 bg-white py-2 px-4"
        >
          <router-link
            to="/instructor"
            class="block px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
            :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor' }"
            @click="mobileMenuOpen = false"
          >
            {{ $t('course.myCourses') }}
          </router-link>
          <router-link
            to="/instructor/analytics"
            class="block px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
            :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor/analytics' }"
            @click="mobileMenuOpen = false"
          >
            {{ $t('instructorAnalytics.title') }}
          </router-link>
          <router-link
            to="/instructor/courses/new"
            class="block px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
            :class="{ 'bg-slate-100 text-slate-900': $route.path === '/instructor/courses/new' }"
            @click="mobileMenuOpen = false"
          >
            {{ $t('course.addCourse') }}
          </router-link>
          <router-link
            to="/"
            class="block px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 text-sm"
            @click="mobileMenuOpen = false"
          >
            {{ $t('admin.viewSite') }}
          </router-link>
        </nav>
      </Transition>
    </header>
    <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import NotificationBell from "@/components/notifications/NotificationBell.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const mobileMenuOpen = ref(false);
</script>
