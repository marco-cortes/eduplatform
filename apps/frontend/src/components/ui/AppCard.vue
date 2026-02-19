<template>
  <div
    class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
    :class="paddingClass"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    padding?: "none" | "sm" | "md" | "lg";
  }>(),
  { padding: "md" }
);

const paddingClass = computed(() => {
  switch (props.padding) {
    case "none":
      return "";
    case "sm":
      return "p-4";
    case "lg":
      return "p-8";
    default:
      return "p-6";
  }
});
</script>
