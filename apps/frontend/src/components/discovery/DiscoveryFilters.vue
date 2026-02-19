<template>
  <aside class="w-72 shrink-0">
    <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div class="flex items-center gap-2 mb-4">
        <div class="p-1.5 rounded-lg bg-primary-100">
          <IconFilter class="w-4 h-4 text-primary-600" />
        </div>
        <h3 class="text-sm font-semibold text-slate-900">{{ $t('discovery.filters') }}</h3>
      </div>
      <div class="space-y-4">
        <!-- Category -->
        <div>
          <label class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IconFolder class="w-3.5 h-3.5" />
            {{ $t('course.category') }}
          </label>
          <FilterDropdown
            :model-value="localFilters.category ?? ''"
            @update:model-value="(v: string) => { localFilters.category = v || undefined; emitChange(); }"
            :options="categoryOptions"
            :placeholder="$t('discovery.allCategories')"
          >
            <template #icon>
              <IconFolder class="w-4 h-4 shrink-0 text-slate-400" />
            </template>
          </FilterDropdown>
        </div>

        <!-- Subcategory -->
        <div v-if="subcategoriesList.length > 0">
          <label class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IconCollection class="w-3.5 h-3.5" />
            {{ $t('course.subcategory') }}
          </label>
          <FilterDropdown
            :model-value="localFilters.subcategory ?? ''"
            @update:model-value="(v: string) => { localFilters.subcategory = v || undefined; emitChange(); }"
            :options="subcategoryOptions"
            :placeholder="$t('discovery.allSubcategories')"
          >
            <template #icon>
              <IconCollection class="w-4 h-4 shrink-0 text-slate-400" />
            </template>
          </FilterDropdown>
        </div>

        <!-- Price -->
        <div>
          <label class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IconCurrency class="w-3.5 h-3.5" />
            {{ $t('course.price') }}
          </label>
          <FilterChips
            :model-value="localFilters.price ?? 'all'"
            @update:model-value="(v: string) => { localFilters.price = v as 'all' | 'free' | 'paid'; emitChange(); }"
            :options="priceOptions"
          />
        </div>

        <!-- Level -->
        <div>
          <label class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IconTrending class="w-3.5 h-3.5" />
            {{ $t('course.level') }}
          </label>
          <FilterChips
            :model-value="localFilters.level ?? ''"
            :options="levelOptions"
            @update:model-value="onLevelChange"
          />
        </div>

        <!-- Language -->
        <div>
          <label class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IconGlobe class="w-3.5 h-3.5" />
            {{ $t('course.language') }}
          </label>
          <FilterInput
            :model-value="localFilters.language ?? ''"
            @update:model-value="onLanguageInput"
            :placeholder="$t('discovery.languagePlaceholder')"
          >
            <template #icon>
              <IconGlobe class="w-4 h-4 text-slate-400" />
            </template>
          </FilterInput>
        </div>

        <button
          type="button"
          class="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          @click="resetFilters"
        >
          <IconX class="w-4 h-4" />
          {{ $t('discovery.clearFilters') }}
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useDebounceFn } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import { courseService } from "@/services/course.service";
import FilterDropdown from "./FilterDropdown.vue";
import FilterChips from "./FilterChips.vue";
import FilterInput from "./FilterInput.vue";
import IconFilter from "@/components/icons/FilterIcon.vue";
import IconFolder from "@/components/icons/FolderIcon.vue";
import IconCollection from "@/components/icons/CollectionIcon.vue";
import IconCurrency from "@/components/icons/CurrencyIcon.vue";
import IconTrending from "@/components/icons/TrendingIcon.vue";
import IconGlobe from "@/components/icons/GlobeIcon.vue";
import IconX from "@/components/icons/XIcon.vue";
import type { DiscoverFilters } from "@/types/discovery";
import type { Category, Subcategory } from "@/services/course.service";

const { t } = useI18n();
const props = defineProps<{
  modelValue: DiscoverFilters;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: DiscoverFilters];
}>();

const localFilters = ref<DiscoverFilters>({ ...props.modelValue });
const categories = ref<Category[]>([]);
const subcategoriesList = ref<Subcategory[]>([]);

const debouncedEmitChange = useDebounceFn(() => emitChange(), 400);

function onLanguageInput(v: string) {
  localFilters.value = { ...localFilters.value, language: v || undefined };
  debouncedEmitChange();
}

const categoryOptions = computed(() => [
  { value: "", label: t("discovery.allCategories") },
  ...categories.value.map((c) => ({ value: c.id, label: c.name })),
]);

const subcategoryOptions = computed(() => [
  { value: "", label: t("discovery.allSubcategories") },
  ...subcategoriesList.value.map((s) => ({ value: s.id, label: s.name })),
]);

const priceOptions = computed(() => [
  { value: "all", label: t("discovery.allPrices") },
  { value: "free", label: t("discovery.free") },
  { value: "paid", label: t("discovery.paid") },
]);

const levelOptions = computed(() => [
  { value: "", label: t("discovery.allLevels") },
  { value: "beginner", label: t("course.levelBeginner") },
  { value: "intermediate", label: t("course.levelIntermediate") },
  { value: "advanced", label: t("course.levelAdvanced") },
]);

watch(
  () => props.modelValue,
  (v) => {
    localFilters.value = { ...v };
  },
  { deep: true }
);

watch(
  () => localFilters.value.category,
  async (categoryId) => {
    if (!categoryId) {
      subcategoriesList.value = [];
      localFilters.value.subcategory = undefined;
    } else {
      try {
        subcategoriesList.value = await courseService.listSubcategories(categoryId);
        localFilters.value.subcategory = undefined;
      } catch {
        subcategoriesList.value = [];
      }
    }
    emitChange();
  }
);

async function loadCategories() {
  try {
    categories.value = await courseService.listCategories();
  } catch {
    categories.value = [];
  }
}

function onLevelChange(v: string) {
  const level: DiscoverFilters["level"] =
    v && (v === "beginner" || v === "intermediate" || v === "advanced") ? v : undefined;
  localFilters.value = { ...localFilters.value, level };
  emitChange();
}

function emitChange() {
  const f = { ...localFilters.value };
  if (f.category === "") f.category = undefined;
  if (f.subcategory === "") f.subcategory = undefined;
  emit("update:modelValue", f);
}

function resetFilters() {
  localFilters.value = {
    ...localFilters.value,
    category: undefined,
    subcategory: undefined,
    price: "all",
    level: undefined as DiscoverFilters["level"],
    language: undefined,
    rating: undefined,
    durationMin: undefined,
    durationMax: undefined,
  };
  subcategoriesList.value = [];
  emit("update:modelValue", { ...localFilters.value });
}

loadCategories();
</script>
