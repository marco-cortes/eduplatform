<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="buttonClass"
    @click="onClick"
  >
    <AppLoadingSpinner v-if="loading" size="sm" class="shrink-0" />
    <slot v-else name="icon" />
    <span v-if="$slots.default" :class="{ 'ml-2': $slots.icon || loading }">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
import AppLoadingSpinner from "./AppLoadingSpinner.vue";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    loading?: boolean;
    type?: "button" | "submit";
    class?: string;
  }>(),
  {
    variant: "primary",
    size: "md",
    disabled: false,
    loading: false,
    type: "button",
    class: "",
  }
);

const emit = defineEmits<{ click: [e: MouseEvent] }>();

const baseClass =
  "inline-flex items-center justify-center font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

const variantClass = {
  primary:
    "bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-900/20",
  secondary:
    "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200",
  outline:
    "border border-slate-300 text-slate-700 hover:bg-slate-50 bg-white",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
};

const sizeClass = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const buttonClass = computed(
  () =>
    `${baseClass} ${variantClass[props.variant]} ${sizeClass[props.size]} ${props.class || ""}`.trim()
);

function onClick(e: MouseEvent) {
  if (!props.loading && !props.disabled) emit("click", e);
}

defineOptions({ inheritAttrs: false });
</script>
