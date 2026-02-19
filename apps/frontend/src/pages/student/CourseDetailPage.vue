<template>
  <div class="max-w-[1250px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-10">
    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="h-8 w-3/4 bg-slate-200 rounded" />
      <div class="h-64 bg-slate-200 rounded" />
      <div class="h-96 bg-slate-200 rounded" />
    </div>

    <div v-else-if="error" class="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
      {{ error }}
    </div>

    <div v-else-if="course" class="grid lg:grid-cols-[1fr_minmax(340px,400px)] gap-12">
      <div class="min-w-0 space-y-8">
        <div class="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
          <img
            v-if="course.thumbnailUrl"
            :src="course.thumbnailUrl"
            :alt="course.title"
            class="w-full h-full object-cover"
          />
          <div
            v-else
            class="w-full h-full flex items-center justify-center text-slate-400"
          >
            <svg class="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>

        <div>
          <h1 class="font-display text-2xl font-bold text-slate-900 leading-tight">{{ course.title }}</h1>
          <p class="mt-3 text-slate-600 line-clamp-2 leading-relaxed">{{ course.description }}</p>
          <div class="mt-6 flex flex-wrap gap-6 text-sm text-slate-500">
            <span v-if="course.instructorName" class="flex items-center gap-1.5">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <router-link
                :to="{ name: 'instructor-profile', params: { instructorId: course.instructorId } }"
                class="text-primary-600 hover:text-primary-700 font-medium"
              >
                {{ course.instructorName }}
              </router-link>
            </span>
            <span v-if="course.level" class="flex items-center gap-1.5">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              {{ $t(`course.level${capitalize(course.level)}`) }}
            </span>
            <span v-if="course.language" class="flex items-center gap-1.5">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              {{ course.language }}
            </span>
          </div>
        </div>

        <!-- Tab navigation -->
        <nav class="flex gap-2 p-2 bg-slate-100 rounded-xl overflow-x-auto" role="tablist">
          <button
            v-for="tabId in tabIds"
            :key="tabId"
            type="button"
            role="tab"
            :aria-selected="activeTab === tabId"
            @click="activeTab = tabId"
            :class="[
              'px-5 py-3 rounded-lg text-sm font-medium transition-colors shrink-0',
              activeTab === tabId
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
            ]"
          >
            {{ $t(`courseDetail.tab${capitalize(tabId)}`) }}
          </button>
        </nav>

        <!-- Tab panels -->
        <div class="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <!-- Overview -->
          <div v-show="activeTab === 'overview'" class="p-4 sm:p-8 space-y-6 sm:space-y-8">
            <h2 class="font-semibold text-slate-900">{{ $t('courseDetail.tabOverview') }}</h2>

            <!-- Descripción -->
            <div>
              <h3 class="font-medium text-slate-900 mb-3">{{ $t('courseDetail.description') }}</h3>
              <p class="text-slate-600 leading-relaxed">{{ course.description }}</p>
            </div>

            <!-- Requisitos -->
            <div v-if="course.requirements" class="pt-6 border-t border-slate-200">
              <h3 class="font-medium text-slate-900 mb-3 flex items-center gap-2">
                <span class="p-1.5 rounded-md bg-primary-100">
                  <svg class="w-4 h-4 text-primary-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </span>
                {{ $t('discovery.requirements') }}
              </h3>
              <p class="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{{ course.requirements }}</p>
            </div>

            <!-- Qué aprenderás -->
            <div v-if="course.learningObjectives" class="pt-6 border-t border-slate-200">
              <h3 class="font-medium text-slate-900 mb-3 flex items-center gap-2">
                <span class="p-1.5 rounded-md bg-emerald-100">
                  <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                {{ $t('discovery.whatYouLearn') }}
              </h3>
              <p class="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{{ course.learningObjectives }}</p>
            </div>

            <!-- Público objetivo -->
            <div v-if="course.targetAudience" class="pt-6 border-t border-slate-200">
              <h3 class="font-medium text-slate-900 mb-3 flex items-center gap-2">
                <span class="p-1.5 rounded-md bg-amber-100">
                  <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </span>
                {{ $t('discovery.targetAudience') }}
              </h3>
              <p class="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{{ course.targetAudience }}</p>
            </div>
          </div>

          <!-- Curriculum -->
          <div v-show="activeTab === 'curriculum'" class="divide-y divide-slate-200">
            <div class="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 class="font-semibold text-slate-900">{{ $t('discovery.curriculum') }}</h2>
            </div>
            <div class="divide-y divide-slate-200">
              <div
                v-for="section in course.structure"
                :key="section.section.id"
                class="bg-white"
              >
                <div class="px-4 sm:px-6 py-4 bg-slate-50 font-medium text-slate-900">
                  {{ section.section.title }}
                </div>
                <ul class="divide-y divide-slate-100">
                  <li
                    v-for="lesson in section.lessons"
                    :key="lesson.id"
                    class="px-4 sm:px-6 py-4 flex items-center justify-between gap-2 text-sm"
                  >
                    <span class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ lesson.title }}
                      <span v-if="lesson.isPreviewFree" class="text-xs text-emerald-600 font-medium">
                        {{ $t('discovery.preview') }}
                      </span>
                    </span>
                    <span v-if="lesson.durationSeconds" class="text-slate-500 shrink-0">
                      {{ formatDuration(lesson.durationSeconds) }}
                    </span>
                  </li>
                  <li
                    v-for="quiz in section.quizzes"
                    :key="quiz.id"
                    class="px-4 sm:px-6 py-4 flex items-center justify-between gap-2 text-sm"
                  >
                    <span class="flex items-center gap-2">
                      <span class="p-1 rounded bg-amber-100 text-amber-700 shrink-0">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                      </span>
                      {{ quiz.title }}
                      <span class="text-xs text-slate-500">{{ $t('course.quizzes') || 'Quiz' }}</span>
                    </span>
                    <span class="text-slate-500 shrink-0 text-xs">{{ $t('course.passingScore') || 'Aprobar' }}: {{ quiz.passingScore }}%</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Reviews -->
          <div v-show="activeTab === 'reviews'" class="border-t border-slate-200 p-4 sm:p-8">
            <CourseReviewsSection :course-id="course.id" :can-review="isEnrolled" />
          </div>

          <!-- Discussion (Comments) -->
          <div v-show="activeTab === 'discussion'" class="border-t border-slate-200 p-4 sm:p-8">
            <CourseCommentsSection :course-id="course.id" />
          </div>
        </div>
      </div>

      <div class="lg:min-w-[340px] order-first lg:order-none">
        <div class="sticky top-20 sm:top-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div class="text-2xl font-bold text-slate-900 mb-2">
            {{ course.price === 0 ? $t('discovery.free') : formatPrice(displayPrice) }}
          </div>
          <p v-if="course.price > 0 && couponApplied" class="text-sm text-slate-500 mb-4">
            <span class="line-through">{{ formatPrice(course.price) }}</span>
            <span class="text-emerald-600 font-medium ml-2">{{ couponResult?.discountLabel }}</span>
          </p>
          <div v-if="course.price > 0 && authStore.isAuthenticated && !isEnrolled" class="mb-4">
            <div class="flex gap-2">
              <input
                v-model="couponCode"
                type="text"
                :placeholder="$t('checkout.couponCode') || 'Código promocional'"
                class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                @keyup.enter="applyCoupon"
              />
              <button
                type="button"
                :disabled="couponValidating || !couponCode.trim()"
                @click="applyCoupon"
                class="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ couponValidating ? $t('common.loading') : ($t('checkout.apply') || 'Aplicar') }}
              </button>
            </div>
            <p v-if="couponError" class="text-red-600 text-xs mt-1">{{ couponError }}</p>
            <p v-if="couponApplied" class="text-emerald-600 text-xs mt-1">{{ $t('checkout.couponApplied') || 'Cupón aplicado' }}</p>
          </div>
          <div v-if="!authStore.isAuthenticated" class="space-y-2">
            <router-link
              :to="{ name: 'login', query: { redirect: `/courses/${course.id}` } }"
              class="block w-full py-3 px-4 text-center bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700"
            >
              {{ $t('discovery.buyNow') }}
            </router-link>
            <p class="text-xs text-slate-500 text-center">{{ $t('checkout.loginRequired') }}</p>
          </div>
          <template v-else>
            <router-link
              v-if="isEnrolled"
              :to="{ name: 'purchased-course', params: { enrollmentId: enrollmentIdForCourse } }"
              class="block w-full py-3 px-4 text-center bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700"
            >
              {{ $t('myCourses.goToCourse') }}
            </router-link>
            <template v-else>
              <button
                v-if="course.price === 0"
                :disabled="purchaseLoading"
                @click="handleEnrollFree"
                class="w-full py-3 px-4 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {{ purchaseLoading ? $t('common.loading') : $t('discovery.enrollFree') }}
              </button>
              <button
                v-else
                :disabled="purchaseLoading"
                @click="handleBuy"
                class="w-full py-3 px-4 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {{ purchaseLoading ? $t('common.loading') : $t('discovery.buyNow') }}
              </button>
            </template>
          </template>
          <p v-if="course.price > 0" class="mt-6 text-sm text-slate-500 leading-relaxed">
            {{ $t('discovery.moneyBackGuarantee') }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { discoveryService } from "@/services/discovery.service";
import { enrollmentService } from "@/services/enrollment.service";
import { useAuthStore } from "@/stores/auth";
import type { CourseDetailForStudent } from "@/types/discovery";
import CourseReviewsSection from "@/components/course/CourseReviewsSection.vue";
import CourseCommentsSection from "@/components/course/CourseCommentsSection.vue";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const courseId = computed(() => route.params.courseId as string);
const course = ref<CourseDetailForStudent | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const isEnrolled = ref(false);
const enrollmentIdForCourse = ref<string>("");
const purchaseLoading = ref(false);
const activeTab = ref<"overview" | "curriculum" | "reviews" | "discussion">("overview");

const tabIds = ["overview", "curriculum", "reviews", "discussion"] as const;

async function fetchCourse() {
  const id = courseId.value;
  if (!id) return;
  loading.value = true;
  error.value = null;
  course.value = null;
  isEnrolled.value = false;
  enrollmentIdForCourse.value = "";
  try {
    course.value = await discoveryService.getCourse(id);
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "Course not found";
  } finally {
    loading.value = false;
  }
}

async function checkEnrollment() {
  if (!authStore.isAuthenticated || !courseId.value) return;
  try {
    const result = await enrollmentService.checkEnrollment(courseId.value);
    isEnrolled.value = result.enrolled;
    enrollmentIdForCourse.value = result.enrollmentId ?? "";
  } catch {
    // Ignore
  }
}

watch(courseId, () => {
  fetchCourse();
  if (authStore.isAuthenticated) checkEnrollment();
}, { immediate: true });

watch(() => authStore.isAuthenticated, (auth) => {
  if (auth && course.value) checkEnrollment();
});

onMounted(() => {
  if (authStore.isAuthenticated && course.value) checkEnrollment();
});

async function handleEnrollFree() {
  if (!course.value) return;
  purchaseLoading.value = true;
  try {
    await enrollmentService.enrollFree(course.value.id);
    await checkEnrollment();
    router.push({ name: "my-courses" });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to enroll";
  } finally {
    purchaseLoading.value = false;
  }
}

const couponCode = ref("");
const couponValidating = ref(false);
const couponError = ref("");
const couponResult = ref<{ valid: boolean; discountedAmount?: number; discountLabel?: string } | null>(null);
const couponApplied = computed(() => !!couponResult.value?.valid && (couponResult.value?.discountedAmount ?? 0) < (course.value?.price ?? 0));
const displayPrice = computed(() => {
  if (!course.value) return 0;
  if (course.value.price === 0) return 0;
  return couponApplied.value && couponResult.value?.discountedAmount != null
    ? couponResult.value.discountedAmount
    : course.value.price;
});

async function applyCoupon() {
  if (!course.value || !couponCode.value.trim() || course.value.price === 0) return;
  couponValidating.value = true;
  couponError.value = "";
  couponResult.value = null;
  try {
    const result = await enrollmentService.validateCoupon(
      couponCode.value.trim(),
      course.value.id,
      course.value.price
    );
    couponResult.value = result;
    if (!result.valid) {
      couponError.value = result.message ?? "Cupón inválido";
    }
  } catch {
    couponError.value = "Error al validar cupón";
  } finally {
    couponValidating.value = false;
  }
}

async function handleBuy() {
  if (!course.value) return;
  purchaseLoading.value = true;
  try {
    const { checkoutUrl } = await enrollmentService.createCheckout({
      courseId: course.value.id,
      couponCode: couponApplied.value ? couponCode.value.trim() : undefined,
    });
    if (checkoutUrl) window.location.href = checkoutUrl;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to start checkout";
  } finally {
    purchaseLoading.value = false;
  }
}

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
