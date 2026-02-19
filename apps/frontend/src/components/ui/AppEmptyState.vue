<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div
      v-if="$slots.icon"
      class="mb-4 text-slate-400"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>
    <p class="font-medium text-slate-700">
      <slot name="title">{{ title }}</slot>
    </p>
    <p v-if="description || $slots.description" class="mt-1 text-sm text-slate-500 max-w-sm">
      <slot name="description">{{ description }}</slot>
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
  }>(),
  { title: "", description: "" }
);
</script>
