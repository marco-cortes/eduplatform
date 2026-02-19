<template>
  <div class="relative w-full" ref="containerRef">
    <form
      role="search"
      class="flex overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-inset focus-within:ring-offset-0 rounded-xl"
      :class="variant === 'header' ? 'bg-transparent border-0 shadow-none' : 'rounded-lg border border-slate-200 bg-white shadow-sm focus-within:border-primary-500'"
      @submit.prevent="onSubmit"
    >
      <label for="course-search" class="sr-only">{{ $t('discovery.searchPlaceholder') }}</label>
      <input
        id="course-search"
        ref="inputRef"
        v-model="query"
        type="search"
        :placeholder="$t('discovery.searchPlaceholder')"
        autocomplete="off"
        class="flex-1 text-slate-900 placeholder-slate-400 focus:outline-none min-w-0 bg-transparent"
        :class="variant === 'header' ? 'px-3 py-2 text-sm' : 'px-4 py-3'"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown.down.prevent="navigateSuggestions(1)"
        @keydown.up.prevent="navigateSuggestions(-1)"
        @keydown.enter="selectHighlighted"
      />
      <button
        type="submit"
        class="shrink-0 bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg"
        :class="variant === 'header' ? 'p-2' : 'px-4 py-3'"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </form>
    <Transition name="dropdown">
      <ul
        v-if="showSuggestions && suggestions.length > 0"
        class="absolute top-full left-0 right-0 mt-1 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-50 max-h-60 overflow-auto"
        role="listbox"
      >
        <li
          v-for="(suggestion, idx) in suggestions"
          :key="suggestion.id"
          role="option"
          :aria-selected="idx === highlightedIndex"
          :class="[
            'px-4 py-2 cursor-pointer transition-colors',
            idx === highlightedIndex ? 'bg-primary-50 text-primary-700' : 'hover:bg-slate-50 text-slate-700'
          ]"
          @mousedown.prevent="selectSuggestion(suggestion)"
        >
          <span class="line-clamp-1">{{ suggestion.title }}</span>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useDebounceFn } from "@vueuse/core";
import { discoveryService } from "@/services/discovery.service";
import type { AutocompleteSuggestion } from "@/types/discovery";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    autoFocus?: boolean;
    variant?: "default" | "header";
  }>(),
  { modelValue: "", autoFocus: false, variant: "default" }
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  search: [query: string];
}>();

const router = useRouter();
const containerRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const query = ref(props.modelValue);
const suggestions = ref<AutocompleteSuggestion[]>([]);
const highlightedIndex = ref(-1);
const showSuggestions = ref(false);
const loading = ref(false);

const hasSuggestions = computed(() => suggestions.value.length > 0);

const fetchSuggestions = useDebounceFn(async () => {
  const q = query.value.trim();
  if (q.length < 2) {
    suggestions.value = [];
    return;
  }
  loading.value = true;
  try {
    suggestions.value = await discoveryService.autocomplete(q, 6);
    highlightedIndex.value = -1;
  } catch {
    suggestions.value = [];
  } finally {
    loading.value = false;
  }
}, 250);

function onInput() {
  emit("update:modelValue", query.value);
  fetchSuggestions();
}

function onFocus() {
  if (suggestions.value.length > 0) showSuggestions.value = true;
}

function onBlur() {
  setTimeout(() => {
    showSuggestions.value = false;
  }, 150);
}

function navigateSuggestions(delta: number) {
  if (!hasSuggestions.value) return;
  const next = highlightedIndex.value + delta;
  highlightedIndex.value = Math.max(-1, Math.min(next, suggestions.value.length - 1));
}

function selectHighlighted() {
  if (highlightedIndex.value >= 0 && suggestions.value[highlightedIndex.value]) {
    selectSuggestion(suggestions.value[highlightedIndex.value]);
  } else {
    onSubmit();
  }
}

function selectSuggestion(suggestion: AutocompleteSuggestion) {
  query.value = suggestion.title;
  emit("update:modelValue", suggestion.title);
  suggestions.value = [];
  showSuggestions.value = false;
  router.push({
    name: "courses",
    query: { q: suggestion.title },
  });
}

function onSubmit() {
  const q = query.value.trim();
  emit("search", q);
  router.push({
    name: "courses",
    query: q ? { q } : undefined,
  });
  showSuggestions.value = false;
}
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
