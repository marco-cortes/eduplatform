<template>
  <div class="relative">
    <span
      class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      aria-hidden="true"
    >
      <slot name="icon">
        <component v-if="icon" :is="icon" class="w-4 h-4" />
      </slot>
    </span>
    <input
      :value="modelValue"
      type="text"
      :placeholder="placeholder"
      :class="[
        'w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm placeholder-slate-400',
        'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
        'hover:border-slate-300 transition-colors'
      ]"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string;
    placeholder?: string;
    icon?: object;
  }>(),
  { placeholder: "" }
);

defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>
