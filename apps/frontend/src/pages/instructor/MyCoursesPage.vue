<template>
  <div class="space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {{ $t('course.myCourses') }}
        </h1>
        <p class="mt-1 text-slate-600 text-sm sm:text-base">
          {{ $t('course.myCoursesSubtitle') || 'Gestiona y edita tus cursos.' }}
        </p>
      </div>
      <router-link
        to="/instructor/courses/new"
        class="inline-flex items-center justify-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-primary-700 shadow-sm hover:shadow transition-all shrink-0"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('course.addCourse') }}
      </router-link>
    </div>

    <!-- Stats -->
    <div v-if="!loading && courses.length > 0" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p class="text-2xl font-bold text-slate-900">{{ courses.length }}</p>
        <p class="text-sm text-slate-500 mt-0.5">{{ $t('course.totalCourses') || 'Total' }}</p>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p class="text-2xl font-bold text-emerald-600">{{ publishedCount }}</p>
        <p class="text-sm text-slate-500 mt-0.5">{{ $t('course.statusPublished') }}</p>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p class="text-2xl font-bold text-amber-600">{{ draftCount }}</p>
        <p class="text-sm text-slate-500 mt-0.5">{{ $t('course.statusDraft') }}</p>
      </div>
      <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p class="text-2xl font-bold text-slate-600">{{ pendingCount }}</p>
        <p class="text-sm text-slate-500 mt-0.5">{{ $t('course.statusPendingReview') }}</p>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-6">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm animate-pulse">
          <div class="aspect-video bg-slate-200" />
          <div class="p-4 space-y-3">
            <div class="h-5 bg-slate-200 rounded w-3/4" />
            <div class="h-4 bg-slate-100 rounded w-1/3" />
            <div class="h-3 bg-slate-100 rounded w-1/4" />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="courses.length === 0"
      class="bg-white rounded-2xl border border-slate-200 p-12 sm:p-16 text-center shadow-sm"
    >
      <div class="mx-auto w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mb-6">
        <svg class="w-10 h-10 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <h2 class="text-xl font-semibold text-slate-900">{{ $t('course.noCourses') }}</h2>
      <p class="mt-2 text-slate-600 max-w-sm mx-auto">
        {{ $t('course.noCoursesHint') || 'Crea tu primer curso y comparte tu conocimiento con estudiantes de todo el mundo.' }}
      </p>
      <router-link
        to="/instructor/courses/new"
        class="mt-8 inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-700 shadow-sm transition-colors"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('course.addFirstCourse') }}
      </router-link>
    </div>

    <!-- Course list -->
    <div v-else class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center gap-4">
        <div class="relative flex-1 max-w-xs">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            :placeholder="$t('common.search')"
            class="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          />
        </div>
        <select
          v-model="filterStatus"
          class="px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 bg-white text-sm"
        >
          <option value="">{{ $t('course.filterAllStatuses') || 'Todos los estados' }}</option>
          <option value="draft">{{ $t('course.statusDraft') }}</option>
          <option value="pending_review">{{ $t('course.statusPendingReview') }}</option>
          <option value="approved">{{ $t('course.statusApproved') }}</option>
          <option value="rejected">{{ $t('course.statusRejected') }}</option>
          <option value="published">{{ $t('course.statusPublished') }}</option>
          <option value="unpublished">{{ $t('course.statusUnpublished') }}</option>
        </select>
      </div>

      <div v-if="filteredCourses.length === 0" class="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
        {{ $t('course.noCoursesMatch') || 'Ningún curso coincide con los filtros.' }}
      </div>

      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <router-link
          v-for="course in filteredCourses"
          :key="course.id"
          :to="`/instructor/courses/${course.id}/edit`"
          class="group block bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:border-primary-200 transition-all duration-200"
        >
          <div class="relative aspect-video bg-slate-100 overflow-hidden">
            <img
              v-if="course.thumbnailUrl"
              :src="course.thumbnailUrl"
              :alt="course.title"
              class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center"
            >
              <svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span
              class="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-medium shadow-sm"
              :class="statusBadgeClass(course.status)"
            >
              {{ $t(`course.status${statusKey(course.status)}`) }}
            </span>
          </div>
          <div class="p-4">
            <h2 class="font-semibold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-2">
              {{ course.title }}
            </h2>
            <div v-if="getCourseStats(course.id)" class="mt-2 space-y-1.5">
              <div class="flex items-center justify-between text-sm">
                <span class="text-slate-500">{{ $t('instructorAnalytics.avgProgress') }}</span>
                <span
                  class="font-medium tabular-nums"
                  :class="avgProgressClass(getCourseStats(course.id)!)"
                >
                  {{ avgProgress(getCourseStats(course.id)!) }}%
                </span>
              </div>
              <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all"
                  :class="avgProgressBarClass(getCourseStats(course.id)!)"
                  :style="{ width: `${Math.min(100, avgProgress(getCourseStats(course.id)!))}%` }"
                />
              </div>
              <p class="text-xs text-slate-400">
                {{ getCourseStats(course.id)!.totalEnrollments }} {{ $t('instructorAnalytics.enrollments').toLowerCase() }}
                · {{ getCourseStats(course.id)!.completions }} {{ $t('instructorAnalytics.completions').toLowerCase() }}
              </p>
            </div>
            <p class="text-xs text-slate-400 mt-1.5">
              {{ formatDate(course.updatedAt) }}
            </p>
            <div class="mt-3 flex items-center gap-2 text-primary-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <span>{{ $t('common.edit') }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { courseService, type Course } from "@/services/course.service";
import { instructorAnalyticsService, type CourseStats } from "@/services/instructorAnalytics.service";

const courses = ref<Course[]>([]);
const courseStatsMap = ref<Record<string, CourseStats>>({});
const loading = ref(true);
const searchQuery = ref("");
const filterStatus = ref("");

type CourseStatsLike = { totalEnrollments: number; lessonsWatched: number; totalLessons: number };

function getCourseStats(courseId: string): CourseStats | undefined {
  return courseStatsMap.value[courseId];
}

function avgProgress(s: CourseStatsLike): number {
  if (s.totalEnrollments === 0 || s.totalLessons === 0) return 0;
  const avgLessons = s.lessonsWatched / s.totalEnrollments;
  return Math.round((avgLessons / s.totalLessons) * 100);
}

function avgProgressClass(s: CourseStatsLike): string {
  const p = avgProgress(s);
  if (p >= 75) return "text-emerald-600";
  if (p >= 50) return "text-primary-600";
  if (p >= 25) return "text-amber-600";
  return "text-slate-600";
}

function avgProgressBarClass(s: CourseStatsLike): string {
  const p = avgProgress(s);
  if (p >= 75) return "bg-emerald-500";
  if (p >= 50) return "bg-primary-500";
  if (p >= 25) return "bg-amber-500";
  return "bg-slate-300";
}

const publishedCount = computed(() =>
  courses.value.filter((c) => c.status === "published").length
);
const draftCount = computed(() =>
  courses.value.filter((c) => c.status === "draft").length
);
const pendingCount = computed(() =>
  courses.value.filter((c) => c.status === "pending_review").length
);

const filteredCourses = computed(() => {
  let list = [...courses.value];
  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter((c) => c.title.toLowerCase().includes(q));
  }
  if (filterStatus.value) {
    list = list.filter((c) => c.status === filterStatus.value);
  }
  return list.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
});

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

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    draft: "bg-slate-100 text-slate-700",
    pending_review: "bg-amber-100 text-amber-800",
    approved: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-800",
    published: "bg-blue-100 text-blue-800",
    unpublished: "bg-slate-100 text-slate-600",
  };
  return map[status] ?? "bg-slate-100 text-slate-700";
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString(undefined, { dateStyle: "medium" });
}

onMounted(async () => {
  loading.value = true;
  try {
    const [courseList, statsData] = await Promise.all([
      courseService.listMyCourses(),
      instructorAnalyticsService.getCoursesStats().catch(() => ({ courses: [] })),
    ]);
    courses.value = courseList;
    const map: Record<string, CourseStats> = {};
    for (const s of statsData.courses) {
      map[s.courseId] = s;
    }
    courseStatsMap.value = map;
  } catch {
    courses.value = [];
  } finally {
    loading.value = false;
  }
});
</script>
