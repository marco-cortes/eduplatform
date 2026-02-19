<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.courseApplications') }}
          </h1>
          <p v-if="applications.length > 0" class="mt-0.5 text-sm text-slate-500">
            {{ $t('admin.courseCount', { count: applications.length }) }}
          </p>
        </div>
      </div>
    </header>

    <!-- Filters -->
    <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
      <div class="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4">
        <div class="relative flex-1 min-w-[200px]">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            v-model="search"
            type="search"
            :placeholder="$t('admin.courseSearchPlaceholder')"
            class="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            @input="debouncedFetch"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-slate-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <select
            v-model="statusFilter"
            class="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            @change="fetchApplications"
          >
            <option value="">{{ $t('admin.filterAll') }}</option>
            <option value="pending_review">{{ $t('admin.statusPending') }}</option>
            <option value="approved">{{ $t('admin.statusApproved') }}</option>
            <option value="rejected">{{ $t('admin.statusRejected') }}</option>
          </select>
        </div>
      </div>

      <!-- List -->
      <div v-if="error" class="mx-4 my-6 rounded-xl border border-red-200 bg-red-50/80 p-6">
        <div class="flex gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </span>
          <p class="text-red-700">{{ error }}</p>
        </div>
      </div>
      <div v-else-if="loading" class="p-8">
        <div class="space-y-4">
          <div v-for="i in 5" :key="i" class="flex items-center gap-4">
            <div class="h-16 w-24 shrink-0 rounded-lg bg-slate-200 animate-pulse" />
            <div class="flex-1 space-y-2">
              <div class="h-4 w-64 rounded bg-slate-200 animate-pulse" />
              <div class="h-3 w-full rounded bg-slate-100 animate-pulse" />
              <div class="h-3 w-32 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="applications.length === 0" class="p-16 text-center">
        <span class="inline-flex flex-col items-center gap-3 text-slate-500">
          <span class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </span>
          <span class="text-sm font-medium">{{ $t('admin.noCourseApplications') }}</span>
        </span>
      </div>
      <div v-else class="divide-y divide-slate-100">
        <router-link
          v-for="(app, i) in applications"
          :key="app.id"
          :to="{ name: 'admin-course-detail', params: { courseId: app.id } }"
          class="flex items-center gap-4 w-full px-6 py-4 text-left transition-colors group"
          :class="[
            'hover:bg-slate-50',
            i % 2 === 0 ? '' : 'bg-slate-50/30'
          ]"
        >
          <span class="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </span>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-slate-900 truncate group-hover:text-primary-600 transition-colors">{{ app.title }}</p>
            <p class="text-sm text-slate-500 line-clamp-2 mt-0.5">{{ app.description }}</p>
            <p class="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {{ app.instructorName || app.instructorEmail || '—' }}
            </p>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span
              class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
              :class="statusBadgeClass(app.status)"
            >
              <svg v-if="app.status === 'pending_review' || app.status === 'pending'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="app.status === 'approved' || app.status === 'published'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="app.status === 'rejected'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="app.status === 'draft'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              {{ statusLabel(app.status) }}
            </span>
            <span class="flex items-center gap-1.5 text-slate-400 text-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ formatDate(app.submittedAt) }}
            </span>
            <svg class="w-5 h-5 text-slate-300 group-hover:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { adminService, type CourseApplication } from "@/services/admin.service";

useI18n();

const applications = ref<CourseApplication[]>([]);
const loading = ref(true);
const error = ref("");
const search = ref("");
const statusFilter = ref("");
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

function statusLabel(status: string) {
  const map: Record<string, string> = {
    pending_review: "Pending",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    published: "Published",
    draft: "Draft",
  };
  return map[status] ?? status;
}

function statusBadgeClass(status: string) {
  switch (status) {
    case "pending_review":
    case "pending": return "bg-amber-100 text-amber-800";
    case "approved":
    case "published": return "bg-emerald-100 text-emerald-800";
    case "rejected": return "bg-red-100 text-red-800";
    case "draft": return "bg-slate-100 text-slate-800";
    default: return "bg-slate-100 text-slate-800";
  }
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString(undefined, { dateStyle: "short" });
}

async function fetchApplications() {
  loading.value = true;
  error.value = "";
  try {
    applications.value = await adminService.listCourseApplications({
      ...(statusFilter.value && { status: statusFilter.value }),
      ...(search.value.trim() && { search: search.value.trim() }),
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load courses";
    applications.value = [];
  } finally {
    loading.value = false;
  }
}

function debouncedFetch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(fetchApplications, 300);
}

onMounted(fetchApplications);

watch(statusFilter, fetchApplications);
</script>
