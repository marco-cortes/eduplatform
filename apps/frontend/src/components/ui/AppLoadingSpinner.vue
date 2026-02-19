<template>
  <div
    class="animate-spin rounded-full border-2 border-primary-600 border-t-transparent"
    :class="sizeClass"
    role="status"
    aria-label="Loading"
  />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
  }>(),
  { size: "md" }
);

const sizeClass = {
  sm: "w-5 h-5",
  md: "w-10 h-10",
  lg: "w-12 h-12",
};
</script>
