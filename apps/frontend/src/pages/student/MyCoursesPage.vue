<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="font-display text-xl sm:text-2xl font-bold text-slate-900">{{ $t('myCourses.title') }}</h1>
        <p class="text-slate-600 mt-1">{{ $t('myCourses.subtitle') }}</p>
      </div>
      <router-link
        v-if="enrollments.length > 0"
        to="/courses"
        class="inline-flex items-center gap-2 px-4 py-2 text-primary-600 font-medium rounded-lg border border-primary-200 hover:bg-primary-50 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {{ $t('discovery.browseCourses') }}
      </router-link>
    </div>

    <div v-if="loading" class="animate-pulse space-y-4">
      <div v-for="i in 6" :key="i" class="h-40 bg-slate-200 rounded-xl" />
    </div>

    <div v-else-if="error" class="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
      {{ error }}
    </div>

    <div v-else-if="enrollments.length === 0" class="rounded-xl border border-slate-200 bg-white p-12 text-center">
      <svg class="mx-auto h-16 w-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
      <p class="mt-4 font-medium text-slate-900">{{ $t('myCourses.noCourses') }}</p>
      <p class="mt-1 text-slate-600">{{ $t('myCourses.browseToEnroll') }}</p>
      <router-link
        to="/courses"
        class="mt-6 inline-flex items-center px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700"
      >
        {{ $t('discovery.browseCourses') }}
      </router-link>
    </div>

    <template v-else>
      <div class="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4">
        <div class="relative min-w-0">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            :placeholder="$t('myCourses.searchPlaceholder')"
            class="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div class="flex flex-wrap gap-2 items-start sm:items-stretch">
          <select
            v-model="filterProgress"
            class="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          >
            <option value="all">{{ $t('myCourses.filterAll') }}</option>
            <option value="in_progress">{{ $t('myCourses.filterInProgress') }}</option>
            <option value="completed">{{ $t('myCourses.filterCompleted') }}</option>
            <option value="not_started">{{ $t('myCourses.filterNotStarted') }}</option>
          </select>
          <select
            v-model="sortBy"
            class="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          >
            <option value="recent">{{ $t('myCourses.sortRecent') }}</option>
            <option value="progress">{{ $t('myCourses.sortProgress') }}</option>
            <option value="title">{{ $t('myCourses.sortTitle') }}</option>
          </select>
        </div>
      </div>

      <p v-if="filteredEnrollments.length === 0" class="text-slate-500 text-center py-12">
        {{ $t('myCourses.noResults') }}
      </p>

      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <router-link
          v-for="enrollment in filteredEnrollments"
          :key="enrollment.id"
          :to="{ name: 'purchased-course', params: { enrollmentId: enrollment.id } }"
          class="group rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-lg hover:border-primary-200 transition-all"
        >
          <div class="relative aspect-video bg-slate-100 overflow-hidden">
            <img
              v-if="enrollment.thumbnailUrl"
              :src="enrollment.thumbnailUrl"
              :alt="enrollment.title ?? ''"
              class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
              <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div
              v-if="enrollment.isCompleted"
              class="absolute top-3 right-3 px-2 py-1 rounded-md bg-emerald-500 text-white text-xs font-medium flex items-center gap-1"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              {{ $t('myCourses.completed') }}
            </div>
            <div
              v-else-if="(enrollment.percent ?? 0) > 0"
              class="absolute bottom-0 left-0 right-0 h-1 bg-slate-200/80"
            >
              <div
                class="h-full bg-primary-500 transition-all"
                :style="{ width: `${enrollment.percent ?? 0}%` }"
              />
            </div>
          </div>
          <div class="p-4">
            <h2 class="font-semibold text-slate-900 group-hover:text-primary-600 line-clamp-2 transition-colors">
              {{ enrollment.title ?? 'Course' }}
            </h2>
            <p v-if="enrollment.instructorName" class="text-sm text-slate-500 mt-1 truncate">
              {{ enrollment.instructorName }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-sm text-slate-600">
                <span v-if="enrollment.totalLessons != null && enrollment.totalLessons > 0">
                  {{ enrollment.completedCount ?? 0 }}/{{ enrollment.totalLessons }} {{ $t('myCourses.lessons') }}
                </span>
                <span v-else class="text-slate-400">—</span>
                <span v-if="enrollment.percent != null" class="font-medium text-primary-600">
                  {{ enrollment.percent }}%
                </span>
              </div>
              <span class="text-xs text-slate-400 shrink-0">
                {{ formatDate(enrollment.enrolledAt, { dateStyle: 'medium' }) }}
              </span>
            </div>
            <button
              v-if="canRequestRefund(enrollment)"
              type="button"
              @click.stop.prevent="handleRefund(enrollment)"
              :disabled="refundingId === enrollment.id"
              class="mt-3 w-full py-2 text-sm text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg border border-slate-200 hover:border-amber-200 transition-colors disabled:opacity-50"
            >
              {{ refundingId === enrollment.id ? $t('common.loading') : $t('myCourses.requestRefund') }}
            </button>
          </div>
        </router-link>
      </div>
    </template>

    <!-- Refund confirmation dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition ease-in duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="refundDialogOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="refundDialogOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" aria-hidden="true" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 flex items-center gap-3 px-6 pt-6 pb-2">
              <div class="p-2.5 rounded-full bg-amber-100">
                <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 class="font-semibold text-lg text-slate-900">{{ $t('myCourses.refundDialogTitle') }}</h3>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-2">
              <p v-if="enrollmentToRefund?.title" class="text-slate-600 mb-2">
                {{ $t('myCourses.refundDialogCourse', { course: enrollmentToRefund.title }) }}
              </p>
              <p class="text-slate-600 text-sm">{{ $t('myCourses.refundConfirm') }}</p>
            </div>
            <div class="shrink-0 flex justify-end gap-3 px-6 pb-6 pt-2">
              <button
                type="button"
                @click="refundDialogOpen = false"
                class="px-4 py-2.5 text-slate-600 hover:text-slate-800 font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                {{ $t('common.cancel') }}
              </button>
              <button
                type="button"
                @click="confirmRefund"
                :disabled="refundingId === enrollmentToRefund?.id"
                class="px-4 py-2.5 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                {{ refundingId === enrollmentToRefund?.id ? $t('common.loading') : $t('myCourses.requestRefund') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { enrollmentService } from "@/services/enrollment.service";
import type { EnrollmentListItem } from "@/types/enrollment";
import { formatDate } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";

const enrollments = ref<EnrollmentListItem[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const refundingId = ref<string | null>(null);
const refundDialogOpen = ref(false);
useBodyScrollLock(refundDialogOpen);
const enrollmentToRefund = ref<EnrollmentListItem | null>(null);
const searchQuery = ref("");
const filterProgress = ref<"all" | "in_progress" | "completed" | "not_started">("all");
const sortBy = ref<"recent" | "progress" | "title">("recent");

const filteredEnrollments = computed(() => {
  let list = [...enrollments.value];

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (e) =>
        (e.title ?? "").toLowerCase().includes(q) ||
        (e.instructorName ?? "").toLowerCase().includes(q)
    );
  }

  if (filterProgress.value === "in_progress") {
    list = list.filter(
      (e) =>
        !e.isCompleted &&
        (e.percent ?? 0) > 0 &&
        (e.percent ?? 0) < 100
    );
  } else if (filterProgress.value === "completed") {
    list = list.filter((e) => e.isCompleted);
  } else if (filterProgress.value === "not_started") {
    list = list.filter((e) => (e.percent ?? 0) === 0 && !e.isCompleted);
  }

  if (sortBy.value === "recent") {
    list.sort((a, b) => new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime());
  } else if (sortBy.value === "progress") {
    list.sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0));
  } else {
    list.sort((a, b) =>
      (a.title ?? "").localeCompare(b.title ?? "", undefined, { sensitivity: "base" })
    );
  }

  return list;
});

function canRequestRefund(e: EnrollmentListItem): boolean {
  if ((e.amountPaid ?? 0) <= 0) return false;
  const enrolledAt = new Date(e.enrolledAt);
  const deadline = new Date(enrolledAt);
  deadline.setDate(deadline.getDate() + 30);
  return new Date() < deadline;
}

function handleRefund(enrollment: EnrollmentListItem) {
  enrollmentToRefund.value = enrollment;
  refundDialogOpen.value = true;
}

async function confirmRefund() {
  const enrollment = enrollmentToRefund.value;
  if (!enrollment) return;
  refundingId.value = enrollment.id;
  try {
    await enrollmentService.requestRefund(enrollment.id);
    refundDialogOpen.value = false;
    enrollmentToRefund.value = null;
    await loadEnrollments();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Refund failed";
  } finally {
    refundingId.value = null;
  }
}

async function loadEnrollments() {
  loading.value = true;
  error.value = null;
  try {
    enrollments.value = await enrollmentService.getMyCourses();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load courses";
  } finally {
    loading.value = false;
  }
}

onMounted(loadEnrollments);
</script>
