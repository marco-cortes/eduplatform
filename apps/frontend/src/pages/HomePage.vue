<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-slate-200 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <router-link to="/" class="hover:opacity-90 transition-opacity">
            <img src="/logo.svg" alt="EduPlatform" class="h-9 w-auto max-w-[220px]" />
          </router-link>
          <nav class="flex items-center gap-4">
            <LanguageSwitcher />
            <UserMenuDropdown v-if="authStore.isAuthenticated" />
            <template v-else>
              <router-link to="/auth/login" class="text-slate-600 hover:text-primary-600 font-medium">
                {{ $t('nav.logIn') }}
              </router-link>
              <router-link
                to="/auth/register"
                class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
              >
                {{ $t('nav.signUp') }}
              </router-link>
            </template>
          </nav>
        </div>
      </div>
    </header>
    <main class="flex-1 flex items-center justify-center px-4">
      <div class="text-center">
        <h1 class="font-display text-4xl font-bold text-slate-900 mb-4">
          {{ $t('home.title') }}
        </h1>
        <p class="text-slate-600 mb-8 max-w-lg mx-auto">
          {{ $t('home.subtitle') }}
        </p>
        <div v-if="!authStore.isAuthenticated" class="flex flex-col gap-4 items-center">
          <div class="flex gap-4 justify-center">
            <router-link
              to="/auth/register"
              class="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
            >
              {{ $t('home.getStarted') }}
            </router-link>
            <router-link
              to="/auth/login"
              class="border border-slate-300 text-slate-700 px-6 py-3 rounded-lg font-semibold hover:bg-slate-50"
            >
              {{ $t('nav.logIn') }}
            </router-link>
          </div>
          <router-link
            to="/auth/register-instructor"
            class="text-slate-500 hover:text-primary-600 text-sm font-medium"
          >
            {{ $t('instructor.becomeInstructor') }}
          </router-link>
        </div>
        <router-link
          v-else
          to="/account"
          class="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
        >
          {{ $t('nav.goToAccount') }}
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from "@/stores/auth";
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const authStore = useAuthStore();
</script>
