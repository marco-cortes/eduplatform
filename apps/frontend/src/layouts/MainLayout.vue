<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <!-- Overlay móvil -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-black/50 lg:hidden"
      aria-hidden="true"
      @click="sidebarOpen = false"
    />

    <AppSidebar :open="sidebarOpen" @update:open="sidebarOpen = $event" />

    <div class="flex flex-1 flex-col lg:pl-64">
      <header class="border-b border-slate-200 bg-white sticky top-0 z-40 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col gap-3 py-3 sm:py-0 sm:flex-row sm:items-center sm:gap-6 sm:h-14 sm:h-16">
          <div class="flex items-center gap-3 sm:gap-6 h-14 shrink-0 w-full">
            <button
              type="button"
              class="lg:hidden p-2.5 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0 transition-colors"
              aria-label="Abrir menú"
              @click="sidebarOpen = true"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <router-link
              to="/"
              class="font-display font-bold text-lg sm:text-xl text-primary-600 hover:text-primary-700 shrink-0"
            >
              EduPlatform
            </router-link>
            <div class="flex-1 min-w-0 max-w-xl hidden sm:block">
              <SearchBar v-model="searchQuery" />
            </div>
            <nav class="flex items-center gap-2 sm:gap-4 shrink-0 ml-auto">
            <router-link
              to="/courses"
              class="flex items-center gap-1.5 text-slate-600 hover:text-primary-600 font-medium text-sm"
              :title="$t('discovery.browseCourses')"
            >
              <svg class="w-5 h-5 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span class="hidden sm:inline">{{ $t('discovery.browseCourses') }}</span>
            </router-link>
            <NotificationBell v-if="authStore.isAuthenticated" />
            <LanguageSwitcher />
            <UserMenuDropdown v-if="authStore.isAuthenticated" />
            <template v-else>
              <router-link to="/auth/login" class="hidden sm:inline text-slate-600 hover:text-primary-600 font-medium text-sm">
                {{ $t('nav.logIn') }}
              </router-link>
              <router-link
                to="/auth/register"
                class="bg-primary-600 text-white px-3 sm:px-4 py-2 rounded-lg font-medium hover:bg-primary-700 text-sm"
              >
                {{ $t('nav.signUp') }}
              </router-link>
            </template>
          </nav>
          </div>
          <div class="sm:hidden w-full min-w-0">
            <SearchBar v-model="searchQuery" variant="header" />
          </div>
        </div>
      </div>
    </header>

      <main class="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <router-view :key="$route.fullPath" />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import AppSidebar from "@/components/layout/AppSidebar.vue";
import SearchBar from "@/components/discovery/SearchBar.vue";
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import NotificationBell from "@/components/notifications/NotificationBell.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const authStore = useAuthStore();
const route = useRoute();
const sidebarOpen = ref(false);
const searchQuery = ref((route.query.q as string) ?? "");

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false;
  }
);
</script>
