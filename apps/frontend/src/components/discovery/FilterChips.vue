<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      :class="[
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all',
        modelValue === opt.value
          ? 'bg-primary-600 text-white shadow-sm'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      ]"
      @click="$emit('update:modelValue', opt.value)"
    >
      <component v-if="opt.icon" :is="opt.icon" class="w-4 h-4" />
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string;
  options: { value: string; label: string; icon?: object }[];
}>();

defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>
