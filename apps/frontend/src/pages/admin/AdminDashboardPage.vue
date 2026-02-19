<template>
  <div class="space-y-8">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.dashboard') }}
          </h1>
          <p v-if="periodLabel" class="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ periodLabel }}
          </p>
        </div>
      </div>
    </header>

    <div v-if="loading" class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="h-28 rounded-xl bg-slate-100 animate-pulse" />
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
      <!-- Metrics cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div
          v-for="(card, idx) in metricCards"
          :key="idx"
          class="group relative overflow-hidden rounded-xl border-2 p-5 shadow-sm transition-all hover:shadow-lg"
          :class="[card.borderClass, card.bgClass]"
        >
          <div
            class="absolute right-0 top-0 h-24 w-24 -translate-y-1/2 translate-x-1/2 rounded-full opacity-20 transition-opacity group-hover:opacity-30"
            :class="card.bgCircle"
          />
          <div class="relative flex items-start gap-4">
            <span
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
              :class="[card.iconBg, card.iconColor]"
            >
              <svg v-if="card.icon === 'currency'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="card.icon === 'userAdd'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <svg v-else-if="card.icon === 'academic'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
              <svg v-else-if="card.icon === 'users'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider" :class="card.labelColor">
                {{ $t(card.label) }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums" :class="card.valueColor">
                {{ card.value }}
              </p>
            </div>
          </div>
        </div>

        <router-link
          to="/admin/users"
          class="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 p-6 text-center transition-all hover:border-primary-400 hover:bg-primary-50"
        >
          <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-200/80 text-slate-500 transition-all group-hover:bg-primary-100 group-hover:text-primary-600 group-hover:scale-105">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </span>
          <span class="mt-3 text-sm font-semibold text-slate-600 group-hover:text-primary-700">
            {{ $t('admin.analytics.manageUsers') }}
          </span>
          <span class="mt-0.5 inline-flex items-center gap-0.5 text-xs font-medium text-slate-400 group-hover:text-primary-600">
            {{ $t('common.view') }}
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </router-link>
      </div>

      <!-- Monthly growth -->
      <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
        <div class="flex items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-6 py-4">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
          </span>
          <h2 class="font-display text-lg font-semibold text-slate-900">
            {{ $t('admin.analytics.monthlyGrowth') }}
          </h2>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/50">
                <th class="px-6 py-4 text-left">
                  <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {{ $t('admin.analytics.month') }}
                  </span>
                </th>
                <th class="px-6 py-4 text-right">
                  <span class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {{ $t('admin.analytics.gmv') }}
                  </span>
                </th>
                <th class="px-6 py-4 text-right">
                  <span class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    {{ $t('admin.analytics.newUsers') }}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="(row, i) in metrics?.monthlyGrowth ?? []"
                :key="row.month"
                class="transition-colors hover:bg-slate-50/80"
                :class="{ 'bg-slate-50/30': i % 2 === 1 }"
              >
                <td class="px-6 py-4">
                  <span class="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <span class="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-500 text-xs">{{ i + 1 }}</span>
                    {{ row.month }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-emerald-700">
                    <svg class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    ${{ row.gmv.toFixed(2) }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums text-primary-700">
                    <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {{ row.newUsers }}
                  </span>
                </td>
              </tr>
              <tr v-if="!metrics?.monthlyGrowth?.length">
                <td colspan="3" class="px-6 py-12 text-center">
                  <span class="inline-flex flex-col items-center gap-2 text-slate-500">
                    <svg class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <span class="text-sm">{{ $t('admin.analytics.noData') }}</span>
                  </span>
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
import { adminApi, type AnalyticsMetrics } from "@/services/admin.service";

const metrics = ref<AnalyticsMetrics | null>(null);
const loading = ref(true);
const error = ref("");

const periodLabel = computed(() => {
  const p = metrics.value?.period;
  if (!p?.start || !p?.end) return "";
  const fmt = (s: string) => {
    try {
      const d = new Date(s);
      return isNaN(d.getTime()) ? s : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    } catch {
      return s;
    }
  };
  return `${fmt(p.start)} — ${fmt(p.end)}`;
});

const metricCards = computed(() => {
  const m = metrics.value;
  return [
    {
      label: "admin.analytics.gmv",
      value: `$${m?.gmv?.toFixed(2) ?? "0.00"}`,
      bgCircle: "bg-emerald-500",
      borderClass: "border-emerald-200 hover:border-emerald-300",
      bgClass: "bg-emerald-50/50 hover:bg-emerald-50",
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      labelColor: "text-emerald-700",
      valueColor: "text-emerald-900",
      icon: "currency",
    },
    {
      label: "admin.analytics.newUsers",
      value: m?.newUsers ?? 0,
      bgCircle: "bg-primary-500",
      borderClass: "border-primary-200 hover:border-primary-300",
      bgClass: "bg-primary-50/50 hover:bg-primary-50",
      iconBg: "bg-primary-100",
      iconColor: "text-primary-600",
      labelColor: "text-primary-700",
      valueColor: "text-primary-900",
      icon: "userAdd",
    },
    {
      label: "admin.analytics.activeCourses",
      value: m?.activeCourses ?? 0,
      bgCircle: "bg-amber-500",
      borderClass: "border-amber-200 hover:border-amber-300",
      bgClass: "bg-amber-50/50 hover:bg-amber-50",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      labelColor: "text-amber-700",
      valueColor: "text-amber-900",
      icon: "academic",
    },
    {
      label: "admin.analytics.activeUsers",
      value: m?.activeUsers ?? 0,
      bgCircle: "bg-violet-500",
      borderClass: "border-violet-200 hover:border-violet-300",
      bgClass: "bg-violet-50/50 hover:bg-violet-50",
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
      labelColor: "text-violet-700",
      valueColor: "text-violet-900",
      icon: "users",
    },
  ];
});

onMounted(async () => {
  try {
    metrics.value = await adminApi.getAnalytics({ months: 6 });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load analytics";
  } finally {
    loading.value = false;
  }
});
</script>
