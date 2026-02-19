<template>
  <router-link
    :to="to"
    class="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors"
  >
    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
    <slot>{{ label }}</slot>
  </router-link>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    to: string | object;
    label?: string;
  }>(),
  { label: "" }
);
</script>
