<template>
  <div class="relative" ref="containerRef">
    <button
      type="button"
      :class="[
        'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors',
        isOpen
          ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
      ]"
      @click="toggle"
    >
      <span class="flex items-center gap-2 min-w-0">
        <slot name="icon">
          <component v-if="icon" :is="icon" class="w-4 h-4 shrink-0 text-slate-400" />
        </slot>
        <span class="truncate">{{ displayLabel }}</span>
      </span>
      <svg
        :class="['w-4 h-4 shrink-0 text-slate-400 transition-transform', isOpen && 'rotate-180']"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
    <Transition name="dropdown">
      <div
        v-if="isOpen"
        class="absolute top-full left-0 right-0 mt-1 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-50 max-h-60 overflow-auto"
      >
        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          :class="[
            'w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors',
            modelValue === opt.value
              ? 'bg-primary-50 text-primary-700 font-medium'
              : 'text-slate-700 hover:bg-slate-50'
          ]"
          @click="select(opt.value)"
        >
          <span class="truncate">{{ opt.label }}</span>
          <svg
            v-if="modelValue === opt.value"
            class="w-4 h-4 ml-auto shrink-0 text-primary-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue: string;
    options: { value: string; label: string }[];
    placeholder?: string;
    icon?: object;
  }>(),
  { placeholder: "Seleccionar" }
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

const displayLabel = computed(() => {
  if (!props.modelValue) return props.placeholder;
  const opt = props.options.find((o) => o.value === props.modelValue);
  return opt?.label ?? props.placeholder;
});

function toggle() {
  isOpen.value = !isOpen.value;
}

function select(value: string) {
  emit("update:modelValue", value);
  isOpen.value = false;
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});
onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
