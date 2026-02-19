<template>
  <router-link
    :to="{ name: 'course-detail', params: { courseId: course.id } }"
    class="group block rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-200"
  >
    <div class="aspect-video bg-slate-100 relative overflow-hidden">
      <img
        v-if="course.thumbnailUrl"
        :src="course.thumbnailUrl"
        :alt="course.title"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      />
      <div
        v-else
        class="w-full h-full flex items-center justify-center text-slate-400"
      >
        <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <div
        v-if="course.price === 0"
        class="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-500 text-white text-xs font-semibold"
      >
        {{ $t('discovery.free') }}
      </div>
    </div>
    <div class="p-4">
      <h3 class="font-display font-semibold text-slate-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
        {{ course.title }}
      </h3>
      <p class="mt-1 text-sm text-slate-500 line-clamp-2">
        {{ course.description }}
      </p>
      <div class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        <span v-if="course.instructorName" class="flex items-center gap-1">
          <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {{ course.instructorName }}
        </span>
        <span v-if="course.durationSeconds" class="flex items-center gap-1">
          <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {{ formatDuration(course.durationSeconds) }}
        </span>
        <span v-if="course.level" class="flex items-center gap-1">
          <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
          {{ $t(`course.level${capitalize(course.level)}`) }}
        </span>
      </div>
      <div class="mt-3 flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          <span
            v-if="course.rating != null"
            class="flex items-center gap-0.5 text-amber-500 text-sm font-medium"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {{ course.rating.toFixed(1) }}
          </span>
          <span
            v-if="course.studentsCount > 0"
            class="text-slate-500 text-sm"
          >
            ({{ course.studentsCount }} {{ $t('discovery.students') }})
          </span>
        </div>
        <span class="font-semibold text-slate-900">
          {{ course.price === 0 ? $t('discovery.free') : formatPrice(course.price) }}
        </span>
      </div>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import type { DiscoverCourseCard } from "@/types/discovery";

defineProps<{
  course: DiscoverCourseCard;
}>();

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}m`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
</script>
