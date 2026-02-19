<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.instructorApplications') }}
          </h1>
          <p v-if="applications.length > 0" class="mt-0.5 text-sm text-slate-500">
            {{ $t('admin.instructorCount', { count: applications.length }) }}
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
            :placeholder="$t('admin.searchPlaceholder')"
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
            <option value="pending">{{ $t('admin.statusPending') }}</option>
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
            <div class="h-12 w-12 rounded-full bg-slate-200 animate-pulse" />
            <div class="flex-1 space-y-2">
              <div class="h-4 w-48 rounded bg-slate-200 animate-pulse" />
              <div class="h-3 w-32 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="applications.length === 0" class="p-16 text-center">
        <span class="inline-flex flex-col items-center gap-3 text-slate-500">
          <span class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </span>
          <span class="text-sm font-medium">{{ $t('admin.noApplications') }}</span>
        </span>
      </div>
      <div v-else class="divide-y divide-slate-100">
        <button
          v-for="(app, i) in applications"
          :key="app.id"
          type="button"
          class="w-full px-6 py-4 text-left transition-colors flex items-center justify-between gap-4"
          :class="[
            selectedId === app.id ? 'bg-amber-50 border-l-4 border-amber-500' : 'hover:bg-slate-50',
            i % 2 === 0 ? '' : 'bg-slate-50/30'
          ]"
          @click="selectApplication(app)"
        >
          <div class="flex items-center gap-4 min-w-0 flex-1">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 text-sm font-semibold">
              {{ (app.displayName || app.email || '?').charAt(0).toUpperCase() }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-slate-900 truncate">
                {{ app.displayName || app.email || '—' }}
              </p>
              <p class="text-sm text-slate-500 truncate">{{ app.headline }}</p>
              <p class="text-xs text-slate-400 mt-0.5">{{ app.email }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span
              class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
              :class="statusBadgeClass(app.status)"
            >
              <svg v-if="app.status === 'pending'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="app.status === 'approved'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="app.status === 'rejected'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ $t(`admin.status${app.status.charAt(0).toUpperCase() + app.status.slice(1)}`) }}
            </span>
            <span class="flex items-center gap-1.5 text-slate-400 text-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ formatDateShort(app.appliedAt) }}
            </span>
          </div>
        </button>
      </div>
    </div>

    <!-- Detail Panel (Modal) -->
    <Teleport to="body">
      <div
        v-if="showDetail"
        class="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4"
        aria-modal="true"
        role="dialog"
        @click.self="closeDetail"
      >
        <div class="flex min-h-full w-full items-center justify-center">
          <div class="fixed inset-0 bg-black/50 transition-opacity" @click="closeDetail" />
          <div
            class="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border-2 border-slate-200"
            @click.stop
          >
            <div v-if="detailLoading" class="p-12 flex-1 flex items-center justify-center">
              <div class="flex flex-col items-center gap-4">
                <div class="h-16 w-16 rounded-full bg-slate-200 animate-pulse" />
                <div class="h-4 w-32 rounded bg-slate-200 animate-pulse" />
                <div class="h-3 w-48 rounded bg-slate-100 animate-pulse" />
              </div>
            </div>
            <template v-else-if="selectedDetail">
              <div class="shrink-0 p-6 border-b border-slate-200 bg-gradient-to-r from-amber-50/50 to-white">
                <div class="flex items-start gap-4">
                  <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 text-lg font-bold">
                    {{ (selectedDetail.displayName || selectedDetail.email || '?').charAt(0).toUpperCase() }}
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="flex justify-between items-start gap-2">
                      <h2 class="text-xl font-bold text-slate-900">
                        {{ selectedDetail.displayName || selectedDetail.email || '—' }}
                      </h2>
                      <button
                        type="button"
                        class="p-2 -m-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        aria-label="Close"
                        @click="closeDetail"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <p class="flex items-center gap-2 text-slate-500 mt-0.5">
                      <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {{ selectedDetail.email }}
                    </p>
                    <span
                      class="inline-flex items-center gap-1.5 mt-2 rounded-lg px-2.5 py-1 text-xs font-medium"
                      :class="statusBadgeClass(selectedDetail.status)"
                    >
                      <svg v-if="selectedDetail.status === 'approved'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ $t(`admin.status${selectedDetail.status.charAt(0).toUpperCase() + selectedDetail.status.slice(1)}`) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-5">
                <div class="rounded-lg bg-slate-50/80 p-4">
                  <h3 class="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {{ $t('instructor.headline') }}
                  </h3>
                  <p class="mt-2 text-slate-900">{{ selectedDetail.headline }}</p>
                </div>
                <div class="rounded-lg bg-slate-50/80 p-4">
                  <h3 class="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {{ $t('instructor.bio') }}
                  </h3>
                  <p class="mt-2 text-slate-900 whitespace-pre-wrap">{{ selectedDetail.bio }}</p>
                </div>
                <div class="flex flex-wrap gap-4">
                  <div class="flex-1 min-w-[120px] rounded-lg bg-primary-50/50 p-4">
                    <h3 class="text-xs font-semibold uppercase tracking-wider text-primary-700">{{ $t('instructor.expertise') }}</h3>
                    <p class="mt-1 text-slate-900 font-medium">{{ selectedDetail.expertise }}</p>
                  </div>
                  <div class="flex-1 min-w-[120px] rounded-lg bg-primary-50/50 p-4">
                    <h3 class="text-xs font-semibold uppercase tracking-wider text-primary-700">{{ $t('instructor.experienceYears') }}</h3>
                    <p class="mt-1 text-slate-900 font-medium">{{ selectedDetail.experienceYears }}</p>
                  </div>
                </div>
                <div v-if="selectedDetail.websiteUrl" class="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  </span>
                  <div class="min-w-0">
                    <h3 class="text-sm font-medium text-slate-700">{{ $t('instructor.website') }}</h3>
                    <a :href="selectedDetail.websiteUrl" target="_blank" rel="noopener" class="mt-0.5 text-primary-600 hover:underline block truncate">
                      {{ selectedDetail.websiteUrl }}
                    </a>
                  </div>
                </div>
                <div v-if="selectedDetail.linkedinUrl" class="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </span>
                  <div class="min-w-0">
                    <h3 class="text-sm font-medium text-slate-700">LinkedIn</h3>
                    <a :href="selectedDetail.linkedinUrl" target="_blank" rel="noopener" class="mt-0.5 text-primary-600 hover:underline block truncate">
                      {{ selectedDetail.linkedinUrl }}
                    </a>
                  </div>
                </div>
                <div v-if="selectedDetail.rejectionReason" class="rounded-lg border border-red-200 bg-red-50/80 p-4">
                  <h3 class="flex items-center gap-2 text-sm font-semibold text-red-800">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {{ $t('admin.rejectionReason') }}
                  </h3>
                  <p class="mt-2 text-red-700">{{ selectedDetail.rejectionReason }}</p>
                </div>
              </div>

              <div v-if="selectedDetail.status === 'pending'" class="shrink-0 p-6 border-t border-slate-200 flex gap-3 bg-slate-50/50">
                <button
                  type="button"
                  class="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                  :disabled="actionLoading"
                  @click="handleApprove"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  {{ actionLoading ? $t('common.loading') : $t('admin.approve') }}
                </button>
                <button
                  type="button"
                  class="flex-1 inline-flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
                  :disabled="actionLoading"
                  @click="showRejectInput = true"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  {{ $t('admin.reject') }}
                </button>
              </div>

              <div v-if="showRejectInput" class="shrink-0 p-6 border-t border-slate-200 space-y-4 bg-red-50/30">
                <label class="block">
                  <span class="text-sm font-medium text-slate-700">{{ $t('admin.rejectionReason') }} *</span>
                  <textarea
                    v-model="rejectReason"
                    rows="3"
                    class="mt-2 w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    :placeholder="$t('admin.rejectionReasonPlaceholder')"
                  />
                </label>
                <div class="flex gap-3">
                  <button
                    type="button"
                    class="px-4 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                    @click="showRejectInput = false; rejectReason = ''"
                  >
                    {{ $t('common.cancel') }}
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
                    :disabled="!rejectReason.trim() || actionLoading"
                    @click="handleReject"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {{ actionLoading ? $t('common.loading') : $t('admin.confirmReject') }}
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { adminService, type InstructorApplication, type InstructorApplicationDetail } from "@/services/admin.service";
import { formatDateShort } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";

useI18n();

const applications = ref<InstructorApplication[]>([]);
const loading = ref(true);
const error = ref("");
const search = ref("");
const statusFilter = ref("");
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const selectedId = ref<string | null>(null);
const showDetail = ref(false);
useBodyScrollLock(showDetail);
const selectedDetail = ref<InstructorApplicationDetail | null>(null);
const detailLoading = ref(false);
const actionLoading = ref(false);
const showRejectInput = ref(false);
const rejectReason = ref("");

function statusBadgeClass(status: string) {
  switch (status) {
    case "pending": return "bg-amber-100 text-amber-800";
    case "approved": return "bg-green-100 text-green-800";
    case "rejected": return "bg-red-100 text-red-800";
    default: return "bg-slate-100 text-slate-800";
  }
}

async function fetchApplications() {
  loading.value = true;
  error.value = "";
  try {
    applications.value = await adminService.listInstructorApplications({
      ...(statusFilter.value && { status: statusFilter.value }),
      ...(search.value.trim() && { search: search.value.trim() }),
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load applications";
    applications.value = [];
  } finally {
    loading.value = false;
  }
}

function debouncedFetch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(fetchApplications, 300);
}

async function selectApplication(app: InstructorApplication) {
  selectedId.value = app.id;
  showDetail.value = true;
  selectedDetail.value = null;
  showRejectInput.value = false;
  rejectReason.value = "";
  detailLoading.value = true;
  try {
    selectedDetail.value = await adminService.getInstructorApplication(app.id);
  } catch (e) {
    console.error(e);
  } finally {
    detailLoading.value = false;
  }
}

function closeDetail() {
  showDetail.value = false;
  selectedId.value = null;
  selectedDetail.value = null;
  showRejectInput.value = false;
  rejectReason.value = "";
}

async function handleApprove() {
  if (!selectedDetail.value) return;
  actionLoading.value = true;
  try {
    await adminService.approveInstructor(selectedDetail.value.id);
    selectedDetail.value = { ...selectedDetail.value, status: "approved" };
    await fetchApplications();
  } catch (e) {
    console.error(e);
  } finally {
    actionLoading.value = false;
  }
}

async function handleReject() {
  if (!selectedDetail.value || !rejectReason.value.trim()) return;
  actionLoading.value = true;
  try {
    await adminService.rejectInstructor(selectedDetail.value.id, rejectReason.value.trim());
    selectedDetail.value = { ...selectedDetail.value, status: "rejected", rejectionReason: rejectReason.value.trim() };
    showRejectInput.value = false;
    rejectReason.value = "";
    await fetchApplications();
  } catch (e) {
    console.error(e);
  } finally {
    actionLoading.value = false;
  }
}

onMounted(fetchApplications);

watch(statusFilter, fetchApplications);
</script>
