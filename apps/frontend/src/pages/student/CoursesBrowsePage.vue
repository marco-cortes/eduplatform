<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <div class="flex flex-col lg:flex-row gap-8">
      <aside class="lg:w-72 shrink-0">
        <div class="hidden lg:block">
          <DiscoveryFilters v-model="filters" />
        </div>
        <div class="lg:hidden">
          <button
            type="button"
            class="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium text-sm w-full justify-center"
            @click="showMobileFilters = !showMobileFilters"
          >
            <IconFilter class="w-4 h-4" />
            {{ $t('discovery.filters') }}
          </button>
          <Transition name="slide">
            <div v-if="showMobileFilters" class="mt-4">
              <DiscoveryFilters v-model="filters" />
            </div>
          </Transition>
        </div>
      </aside>
      <div class="flex-1 min-w-0">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 class="font-display text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <IconBookOpen class="w-7 h-7 text-primary-500" />
            {{ $t('discovery.browseCourses') }}
          </h1>
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <span class="text-sm text-slate-500 flex items-center gap-1.5">
              <IconFilter class="w-4 h-4" />
              {{ $t('discovery.sortBy') }}
            </span>
            <div class="w-full sm:w-48 min-w-0">
              <FilterDropdown
                :model-value="filters.sort ?? 'recent'"
              @update:model-value="(v: string) => { filters.sort = v as DiscoverSort; }"
                :options="sortOptions"
                placeholder=""
              >
                <template #icon>
                  <component :is="sortIcon" class="w-4 h-4 shrink-0 text-slate-400" />
                </template>
              </FilterDropdown>
            </div>
          </div>
        </div>

        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="i" class="animate-pulse rounded-xl bg-slate-100 aspect-video" />
        </div>

        <div v-else-if="error" class="rounded-lg bg-red-50 border border-red-200 p-6 flex items-start gap-3">
          <IconExclamation class="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p class="font-medium text-red-800">{{ $t('discovery.errorLoading') }}</p>
            <p class="text-red-700 text-sm mt-1">{{ error }}</p>
          </div>
        </div>

        <div v-else-if="items.length === 0" class="text-center py-16 rounded-xl border-2 border-dashed border-slate-200">
          <IconBookOpen class="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p class="text-slate-500 font-medium">{{ $t('discovery.noCoursesFound') }}</p>
          <p class="text-slate-400 text-sm mt-1">{{ $t('discovery.tryAdjustingFilters') }}</p>
        </div>

        <div v-else>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <CourseCard
              v-for="course in items"
              :key="course.id"
              :course="course"
            />
          </div>
          <div
            v-if="meta.totalPages > 1"
            class="mt-8 flex justify-center items-center gap-2"
          >
            <button
              :disabled="meta.page <= 1"
              class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              @click="goToPage(meta.page - 1)"
            >
              <IconChevronLeft class="w-5 h-5 text-slate-600" />
            </button>
            <span class="text-sm text-slate-600 px-4">
              {{ meta.page }} / {{ meta.totalPages }}
            </span>
            <button
              :disabled="meta.page >= meta.totalPages"
              class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              @click="goToPage(meta.page + 1)"
            >
              <IconChevronRight class="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { discoveryService } from "@/services/discovery.service";
import CourseCard from "@/components/discovery/CourseCard.vue";
import DiscoveryFilters from "@/components/discovery/DiscoveryFilters.vue";
import FilterDropdown from "@/components/discovery/FilterDropdown.vue";
import IconBookOpen from "@/components/icons/BookOpenIcon.vue";
import IconFilter from "@/components/icons/FilterIcon.vue";
import IconExclamation from "@/components/icons/ExclamationIcon.vue";
import IconChevronLeft from "@/components/icons/ChevronLeftIcon.vue";
import IconChevronRight from "@/components/icons/ChevronRightIcon.vue";
import IconClock from "@/components/icons/ClockIcon.vue";
import IconFire from "@/components/icons/FireIcon.vue";
import IconStar from "@/components/icons/StarIcon.vue";
import IconTrending from "@/components/icons/TrendingIcon.vue";
import type {
  DiscoverCourseCard,
  DiscoverFilters,
  DiscoverSort,
  PaginatedMeta,
  CourseLevel,
} from "@/types/discovery";

const { t } = useI18n();
const isValidLevel = (s: unknown): s is CourseLevel =>
  s === "beginner" || s === "intermediate" || s === "advanced";
const isValidSort = (s: unknown): s is DiscoverSort =>
  ["recent", "popular", "rating", "price_asc", "price_desc"].includes(String(s));

const sortOptions = computed(() => [
  { value: "recent", label: t("discovery.sortRecent") },
  { value: "popular", label: t("discovery.sortPopular") },
  { value: "rating", label: t("discovery.sortRating") },
  { value: "price_asc", label: t("discovery.sortPriceAsc") },
  { value: "price_desc", label: t("discovery.sortPriceDesc") },
]);

const route = useRoute();
const router = useRouter();
const items = ref<DiscoverCourseCard[]>([]);
const meta = ref<PaginatedMeta>({ page: 1, limit: 12, total: 0, totalPages: 0 });
const filters = ref<DiscoverFilters>({
  q: (route.query.q as string) || undefined,
  category: (route.query.category as string) || undefined,
  subcategory: (route.query.subcategory as string) || undefined,
  price: (route.query.price as "free" | "paid" | "all") ?? "all",
  level: isValidLevel(route.query.level) ? route.query.level : undefined,
  language: (route.query.language as string) || undefined,
  sort: isValidSort(route.query.sort) ? route.query.sort : "recent",
  page: Number(route.query.page) || 1,
  limit: 12,
});
const loading = ref(false);
const error = ref<string | null>(null);
const showMobileFilters = ref(false);

const sortIcon = computed(() => {
  const m: Record<string, object> = {
    recent: IconClock,
    popular: IconFire,
    rating: IconStar,
    price_asc: IconTrending,
    price_desc: IconTrending,
  };
  const sort = filters.value.sort ?? "recent";
  return m[sort] ?? IconClock;
});

async function fetchCourses() {
  loading.value = true;
  error.value = null;
  try {
    const { items: data, meta: m } = await discoveryService.discoverCourses(filters.value);
    items.value = data;
    meta.value = m;
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "Failed to load courses";
  } finally {
    loading.value = false;
  }
}

function goToPage(page: number) {
  filters.value = { ...filters.value, page };
}

function syncRoute() {
  const q: Record<string, string> = {};
  if (filters.value.q) q.q = filters.value.q;
  if (filters.value.category) q.category = filters.value.category;
  if (filters.value.subcategory) q.subcategory = filters.value.subcategory;
  if (filters.value.price && filters.value.price !== "all") q.price = filters.value.price;
  if (filters.value.level) q.level = filters.value.level;
  if (filters.value.language) q.language = filters.value.language;
  if (filters.value.sort && filters.value.sort !== "recent") q.sort = filters.value.sort;
  if (filters.value.page && filters.value.page > 1) q.page = String(filters.value.page);
  router.replace({ name: "courses", query: q });
}

watch(
  () => filters.value,
  () => {
    syncRoute();
    fetchCourses();
  },
  { deep: true }
);

watch(
  () => route.query,
  (query) => {
    const next: DiscoverFilters = {
      ...filters.value,
      q: (query.q as string) || undefined,
      category: (query.category as string) || undefined,
      subcategory: (query.subcategory as string) || undefined,
      price: (query.price as "free" | "paid" | "all") ?? "all",
      level: isValidLevel(query.level) ? query.level : undefined,
      language: (query.language as string) || undefined,
      sort: isValidSort(query.sort) ? query.sort : "recent",
      page: Number(query.page) || 1,
    };
    filters.value = next;
  }
);

fetchCourses();
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
