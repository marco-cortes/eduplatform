<template>
  <div class="space-y-8">
    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="h-8 w-3/4 bg-slate-200 rounded" />
      <div class="h-64 bg-slate-200 rounded" />
    </div>

    <div v-else-if="error" class="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
      {{ error }}
    </div>

    <div v-else-if="enrollment" class="max-w-4xl mx-auto">
      <div class="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div class="aspect-video bg-slate-100">
          <img
            v-if="enrollment.thumbnailUrl"
            :src="enrollment.thumbnailUrl"
            :alt="enrollment.title ?? ''"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
            <svg class="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>
        <div class="p-8">
          <h1 class="font-display text-2xl font-bold text-slate-900">{{ enrollment.title ?? 'Course' }}</h1>
          <p v-if="enrollment.instructorName" class="text-slate-600 mt-2">
            {{ $t('myCourses.byInstructor') }} {{ enrollment.instructorName }}
          </p>
          <p v-if="enrollment.description" class="mt-4 text-slate-600 whitespace-pre-wrap">{{ enrollment.description }}</p>

          <div class="mt-8 p-6 rounded-lg bg-amber-50 border border-amber-200">
            <p class="font-medium text-amber-800">{{ $t('myCourses.courseViewComingSoon') }}</p>
            <p class="text-amber-700 text-sm mt-1">{{ $t('myCourses.courseViewDescription') }}</p>
          </div>

          <router-link
            :to="{ name: 'my-courses' }"
            class="mt-6 inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
          >
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {{ $t('myCourses.backToMyCourses') }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useRoute } from "vue-router";
import { enrollmentService } from "@/services/enrollment.service";
import type { EnrollmentDetail } from "@/types/enrollment";

const route = useRoute();
const enrollmentId = computed(() => route.params.enrollmentId as string);
const enrollment = ref<EnrollmentDetail | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

async function loadEnrollment() {
  const id = enrollmentId.value;
  if (!id) return;
  loading.value = true;
  error.value = null;
  enrollment.value = null;
  try {
    enrollment.value = await enrollmentService.getEnrollment(id);
    if (!enrollment.value) {
      error.value = "Enrollment not found";
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load course";
  } finally {
    loading.value = false;
  }
}

watch(enrollmentId, loadEnrollment, { immediate: true });
</script>
