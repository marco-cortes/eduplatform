<template>
  <div class="space-y-8">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('instructorAnalytics.title') }}
          </h1>
          <p class="mt-0.5 text-sm text-slate-500">{{ periodLabel }}</p>
        </div>
      </div>
      <div class="flex gap-2">
        <select
          v-model="months"
          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-primary-500"
          @change="fetchData"
        >
          <option :value="1">{{ $t('instructorAnalytics.month') }} (1)</option>
          <option :value="3">3 {{ $t('instructorAnalytics.month') }}s</option>
          <option :value="6">6 {{ $t('instructorAnalytics.month') }}s</option>
          <option :value="12">12 {{ $t('instructorAnalytics.month') }}s</option>
        </select>
      </div>
    </header>

    <div v-if="loading" class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="h-28 rounded-xl bg-slate-100 animate-pulse" />
      </div>
      <div class="h-64 rounded-xl bg-slate-100 animate-pulse" />
    </div>

    <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50/80 p-6">
      <div class="flex gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </span>
        <p class="text-red-700">{{ error }}</p>
      </div>
    </div>

    <div v-else class="space-y-8">
      <!-- Earnings cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {{ $t('instructorAnalytics.netEarnings') }}
          </p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-emerald-900">
            {{ formatCurrency(overview?.earnings.netEarnings ?? 0) }}
          </p>
        </div>
        <div class="rounded-xl border-2 border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {{ $t('instructorAnalytics.grossRevenue') }}
          </p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {{ formatCurrency(overview?.earnings.grossRevenue ?? 0) }}
          </p>
        </div>
        <div class="rounded-xl border-2 border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {{ $t('instructorAnalytics.platformFee') }}
          </p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {{ formatCurrency(overview?.earnings.platformFee ?? 0) }}
          </p>
        </div>
        <div class="rounded-xl border-2 border-primary-200 bg-primary-50/50 p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary-700">
            {{ $t('instructorAnalytics.totalEnrollments') }}
          </p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-primary-900">
            {{ overview?.earnings.totalEnrollments ?? 0 }}
          </p>
        </div>
      </div>

      <!-- Earnings chart (simple bar representation) -->
      <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-6 py-4">
          <h2 class="font-display text-lg font-semibold text-slate-900">
            {{ $t('instructorAnalytics.earningsOverTime') }}
          </h2>
        </div>
        <div class="p-6">
          <div v-if="!earningsByMonth?.length" class="py-12 text-center text-slate-500">
            {{ $t('instructorAnalytics.noData') }}
          </div>
          <div
            v-else
            class="flex items-end gap-2 sm:gap-4 min-h-[200px]"
          >
            <div
              v-for="(item, idx) in earningsByMonth"
              :key="idx"
              class="flex-1 min-w-0 flex flex-col items-center gap-2"
            >
              <div class="w-full flex flex-col items-center justify-end flex-1 min-h-[120px]">
                <span
                  v-if="item.netEarnings > 0"
                  class="text-xs font-semibold text-emerald-700 mb-1"
                >
                  {{ formatCurrency(item.netEarnings) }}
                </span>
                <div
                  class="w-full max-w-[48px] rounded-t bg-emerald-500 min-h-[8px] transition-all"
                  :style="{
                    height: barHeight(item) + 'px',
                  }"
                />
              </div>
              <span class="text-xs font-medium text-slate-600 truncate max-w-full text-center">
                {{ formatPeriod(item.period) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top courses -->
      <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-6 py-4">
          <h2 class="font-display text-lg font-semibold text-slate-900">
            {{ $t('instructorAnalytics.topCourses') }}
          </h2>
          <router-link
            to="/instructor"
            class="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            {{ $t('instructorAnalytics.viewCourse') }} →
          </router-link>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/50">
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">
                  {{ $t('course.title') }}
                </th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">
                  {{ $t('instructorAnalytics.enrollments') }}
                </th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">
                  {{ $t('instructorAnalytics.completions') }}
                </th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">
                  {{ $t('instructorAnalytics.lessonsWatched') }}
                </th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">
                  {{ $t('instructorAnalytics.avgProgress') }}
                </th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">
                  {{ $t('instructorAnalytics.netEarnings') }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="c in overview?.topCourses ?? []"
                :key="c.courseId"
                class="border-b border-slate-100 hover:bg-slate-50/50"
              >
                <td class="px-6 py-4">
                  <router-link
                    :to="`/instructor/courses/${c.courseId}/edit`"
                    class="font-medium text-slate-900 hover:text-primary-600"
                  >
                    {{ c.title }}
                  </router-link>
                  <span
                    :class="statusClass(c.status)"
                    class="ml-2 px-2 py-0.5 rounded text-xs font-medium"
                  >
                    {{ $t(`course.status${statusKey(c.status)}`) }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right tabular-nums text-slate-700">
                  {{ c.totalEnrollments }}
                </td>
                <td class="px-6 py-4 text-right tabular-nums text-slate-700">
                  {{ c.completions }}
                </td>
                <td class="px-6 py-4 text-right tabular-nums text-slate-700">
                  {{ c.lessonsWatched }} / {{ c.totalLessons }}
                </td>
                <td class="px-6 py-4 text-right">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-medium tabular-nums"
                    :class="avgProgressClass(avgProgress(c))"
                    :title="$t('instructorAnalytics.avgProgressHint')"
                  >
                    {{ avgProgress(c) }}%
                  </span>
                </td>
                <td class="px-6 py-4 text-right tabular-nums font-medium text-emerald-700">
                  {{ formatCurrency(c.netEarnings) }}
                </td>
              </tr>
              <tr v-if="!overview?.topCourses?.length">
                <td colspan="6" class="px-6 py-12 text-center text-slate-500">
                  {{ $t('instructorAnalytics.noData') }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { instructorAnalyticsService } from "@/services/instructorAnalytics.service";
import type { InstructorAnalyticsOverview } from "@/services/instructorAnalytics.service";

const { t: $t } = useI18n();
const overview = ref<InstructorAnalyticsOverview | null>(null);
const loading = ref(true);
const error = ref("");
const months = ref(6);

const periodLabel = computed(() => {
  if (months.value === 1) return $t("instructorAnalytics.lastMonth");
  return $t("instructorAnalytics.lastMonths", { count: months.value });
});

const earningsByMonth = computed(() => {
  const data = overview.value?.earningsByMonth ?? [];
  return Array.isArray(data) ? data : [];
});

const maxEarnings = computed(() => {
  const data = earningsByMonth.value;
  if (data.length === 0) return 1;
  return Math.max(1, ...data.map((d) => d.netEarnings ?? 0));
});

function barHeight(item: { netEarnings?: number }) {
  const max = maxEarnings.value;
  const val = item.netEarnings ?? 0;
  if (max <= 0) return 8;
  const pct = val / max;
  return Math.max(8, Math.round(pct * 120));
}

function statusKey(status: string) {
  const map: Record<string, string> = {
    draft: "Draft",
    pending_review: "PendingReview",
    approved: "Approved",
    rejected: "Rejected",
    published: "Published",
    unpublished: "Unpublished",
  };
  return map[status] ?? status;
}

function avgProgress(c: { totalEnrollments: number; lessonsWatched: number; totalLessons: number }): number {
  if (c.totalEnrollments === 0 || c.totalLessons === 0) return 0;
  const avgLessonsPerStudent = c.lessonsWatched / c.totalEnrollments;
  return Math.round((avgLessonsPerStudent / c.totalLessons) * 100);
}

function avgProgressClass(percent: number): string {
  if (percent >= 75) return "bg-emerald-100 text-emerald-800";
  if (percent >= 50) return "bg-primary-100 text-primary-700";
  if (percent >= 25) return "bg-amber-100 text-amber-800";
  return "bg-slate-100 text-slate-600";
}

function statusClass(status: string) {
  const map: Record<string, string> = {
    published: "bg-emerald-100 text-emerald-800",
    draft: "bg-slate-100 text-slate-600",
    pending_review: "bg-amber-100 text-amber-800",
    approved: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
    unpublished: "bg-slate-100 text-slate-600",
  };
  return map[status] ?? "bg-slate-100 text-slate-600";
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatPeriod(period: string) {
  const [y, m] = period.split("-");
  const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
  return date.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
}

async function fetchData() {
  loading.value = true;
  error.value = "";
  try {
    overview.value = await instructorAnalyticsService.getOverview({ months: months.value });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load analytics";
    overview.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(fetchData);
</script>
