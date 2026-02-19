<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="border-b border-slate-200 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14 sm:h-16">
          <router-link to="/" class="flex items-center gap-2">
            <span class="font-display font-bold text-lg sm:text-xl text-primary-600">EduPlatform</span>
          </router-link>
          <nav class="flex items-center gap-4">
            <LanguageSwitcher />
            <router-link
              v-if="$route.name !== 'login'"
              to="/auth/login"
              class="text-slate-600 hover:text-primary-600 font-medium"
            >
              {{ $t('nav.logIn') }}
            </router-link>
            <router-link
              v-else
              to="/auth/register"
              class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
            >
              {{ $t('nav.signUp') }}
            </router-link>
          </nav>
        </div>
      </div>
    </header>
    <main class="flex-1 flex items-center justify-center px-4 py-8 sm:py-12 w-full min-h-0">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
</script>
