<template>
  <div
    class="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 flex flex-wrap items-center justify-between gap-2"
    role="alert"
  >
    <span class="flex-1 min-w-0"><slot>{{ message }}</slot></span>
    <slot name="action" />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string;
  }>(),
  { message: "" }
);
</script>
