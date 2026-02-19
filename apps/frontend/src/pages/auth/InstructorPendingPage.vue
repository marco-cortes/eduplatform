<template>
  <div class="w-full max-w-md">
    <div class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center">
      <div class="w-16 h-16 mx-auto mb-6 rounded-full bg-amber-100 flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-8 w-8 text-amber-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h1 class="font-display text-2xl font-bold text-slate-900 mb-4">
        {{ $t('instructor.pendingTitle') }}
      </h1>
      <p class="text-slate-600 mb-6">
        {{ $t('instructor.pendingMessage') }}
      </p>
      <p class="text-slate-500 text-sm mb-6">
        {{ $t('instructor.pendingNote') }}
      </p>
      <router-link
        to="/auth/login"
        class="inline-block text-primary-600 hover:underline font-medium"
      >
        {{ $t('auth.backToLogin') }}
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
