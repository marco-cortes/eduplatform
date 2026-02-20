<template>
  <div class="min-h-screen bg-slate-100">
    <div v-if="loading" class="flex items-center justify-center min-h-[60vh]">
      <div class="animate-spin w-10 h-10 border-2 border-primary-600 border-t-transparent rounded-full" />
    </div>
    <div v-else-if="error" class="p-8">
      <div class="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">{{ error }}</div>
      <router-link :to="{ name: 'my-courses' }" class="mt-4 inline-block text-primary-600 hover:underline">
        {{ $t('myCourses.backToMyCourses') }}
      </router-link>
    </div>
    <div v-else-if="playerData" class="flex flex-col lg:flex-row w-full">
      <main class="flex-1 min-w-0">
        <div v-if="!currentQuiz" class="aspect-video bg-black">
          <VideoPlayer
            v-if="currentLesson?.videoUrl"
            ref="videoPlayerRef"
            :src="currentLesson.videoUrl"
            :start-time="startTimeForLesson"
            class="w-full h-full"
            @timeupdate="onTimeUpdate"
            @ended="onVideoEnded"
          />
          <div
            v-else
            class="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6"
          >
            <svg class="w-24 h-24 mb-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p>{{ !currentLesson ? $t('player.selectLesson') : (currentLesson.resources?.length ? $t('player.noVideoResourcesBelow') : $t('player.noVideo')) }}</p>
          </div>
        </div>
        <div class="px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-8 bg-white border-b border-slate-200">
          <h1 class="text-xl font-bold text-slate-900 leading-tight">{{ currentLesson?.title ?? currentQuiz?.title ?? playerData.structure[0]?.lessons[0]?.title ?? '' }}</h1>
          <!-- Quiz: result (right after submit), completed, form, or loading -->
          <template v-if="currentQuiz">
            <div v-if="quizResult" class="mt-4 p-6 rounded-xl border-2" :class="quizResult.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'">
              <p class="font-semibold" :class="quizResult.passed ? 'text-emerald-900' : 'text-amber-900'">
                {{ quizResult.passed ? $t('player.quizPassed') : $t('player.quizNotPassed') }}
              </p>
              <p class="text-slate-700 mt-1">{{ $t('player.yourScore') }}: {{ quizResult.scorePercent }}% ({{ $t('course.passingScore') }}: {{ currentQuiz.passingScore }}%)</p>
              <button
                v-if="!quizResult.passed"
                type="button"
                @click="retryQuiz"
                class="mt-4 px-5 py-2.5 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700"
              >
                {{ $t('player.retryQuiz') }}
              </button>
            </div>
            <div v-else-if="currentQuiz.completed" class="mt-4 flex items-center gap-2 text-emerald-600 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <svg class="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span class="font-medium">{{ $t('player.quizCompleted') }}</span>
            </div>
            <div v-else-if="quizWithQuestions?.questions?.length" class="mt-4 space-y-6">
              <form @submit.prevent="submitQuiz" class="space-y-6">
                <div
                  v-for="q in quizWithQuestions.questions"
                  :key="q.id"
                  class="p-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <p class="font-medium text-slate-900 mb-3">{{ q.questionText }}</p>
                  <div class="space-y-2">
                    <label
                      v-for="opt in q.options"
                      :key="opt"
                      class="flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors"
                      :class="quizAnswers[q.id] === opt ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:bg-slate-100'"
                    >
                      <input
                        v-model="quizAnswers[q.id]"
                        type="radio"
                        :name="'q-' + q.id"
                        :value="opt"
                        class="text-primary-600"
                      />
                      <span class="text-slate-800">{{ opt }}</span>
                    </label>
                  </div>
                </div>
                <button
                  type="submit"
                  :disabled="quizSubmitting || quizWithQuestions.questions.some((q) => !quizAnswers[q.id]?.trim())"
                  class="px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {{ quizSubmitting ? $t('common.loading') : $t('player.submitQuiz') }}
                </button>
              </form>
            </div>
            <div v-else-if="quizLoading" class="mt-4 flex items-center gap-3 text-slate-600">
              <div class="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full" />
              {{ $t('player.loadingQuiz') }}
            </div>
            <div v-else class="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
              <p class="text-amber-900 font-medium">{{ currentQuiz.title }}</p>
              <p class="text-sm text-amber-800 mt-1">{{ $t('course.quizzes') }} · {{ $t('course.passingScore') }}: {{ currentQuiz.passingScore }}%</p>
              <p class="text-sm text-slate-600 mt-2">{{ $t('course.quizDescription') }}</p>
            </div>
          </template>
          <div v-else class="mt-4 flex items-center gap-4">
            <div class="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                class="h-full bg-primary-600 transition-all"
                :style="{ width: `${playerData.percent}%` }"
              />
            </div>
            <span class="text-sm font-medium text-slate-600">{{ playerData.percent }}%</span>
          </div>
          <button
            v-if="currentLesson && !currentLesson.completed && !currentQuiz"
            @click="markComplete"
            :disabled="markingComplete"
            class="mt-6 px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {{ markingComplete ? $t('common.loading') : $t('player.markComplete') }}
          </button>
          <div v-else-if="currentLesson?.completed && !currentQuiz" class="mt-6 flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-2 text-emerald-600">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              {{ $t('player.completed') }}
            </div>
            <button
              v-if="canShowNextButton"
              type="button"
              @click="goToNext"
              class="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700"
            >
              {{ $t('player.nextUp') }}
            </button>
          </div>
          <div v-if="currentQuiz && canShowNextButton" class="mt-6">
            <button
              type="button"
              @click="goToNext"
              class="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700"
            >
              {{ $t('player.nextUp') }}
            </button>
          </div>
        </div>
        <!-- Tab navigation -->
        <div v-if="playerData" class="bg-white border-b border-slate-200">
          <nav class="flex gap-2 p-4 px-4 sm:px-6 lg:px-10 xl:px-12 overflow-x-auto" role="tablist">
            <button
              v-for="tabId in playerTabIds"
              :key="tabId"
              type="button"
              role="tab"
              :aria-selected="playerTab === tabId"
              @click="playerTab = tabId"
              :class="[
                'px-5 py-3 rounded-lg text-sm font-medium transition-colors shrink-0',
                playerTab === tabId
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
              ]"
            >
              {{ $t(`player.tab${tabId.charAt(0).toUpperCase() + tabId.slice(1)}`) }}
            </button>
          </nav>
        </div>
        <!-- Tab content -->
        <div v-if="playerData" class="bg-white border-b border-slate-200">
          <div v-show="playerTab === 'lesson'" class="p-8 lg:px-10 xl:px-12">
            <template v-if="currentQuiz">
              <h2 class="font-semibold text-slate-900 mb-2">{{ currentQuiz.title }}</h2>
              <p class="text-slate-600">{{ $t('course.quizzes') }} · {{ $t('course.passingScore') }}: {{ currentQuiz.passingScore }}%</p>
              <p v-if="quizWithQuestions?.questions?.length && !currentQuiz.completed && !quizResult" class="text-sm text-slate-500 mt-2">
                {{ $t('player.quizFormAbove') }}
              </p>
            </template>
            <template v-else-if="currentLesson">
              <div v-if="currentLesson.description">
                <h2 class="font-semibold text-slate-900 mb-4">{{ $t('player.aboutLesson') }}</h2>
                <p class="text-slate-600 whitespace-pre-wrap leading-relaxed">{{ currentLesson.description }}</p>
              </div>
              <!-- Downloadable resources (shown even when there is no video or description) -->
              <div v-if="currentLesson.resources && currentLesson.resources.length > 0" :class="currentLesson.description ? 'mt-6' : ''">
                <h2 class="font-semibold text-slate-900 mb-3">{{ $t('player.downloadableResources') }}</h2>
                <ul class="space-y-2">
                  <li
                    v-for="res in currentLesson.resources"
                    :key="res.id"
                    class="flex items-center gap-3 py-2 px-4 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200"
                  >
                    <svg class="w-5 h-5 text-primary-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span class="flex-1 text-sm text-slate-700 truncate">{{ res.fileName }}</span>
                    <a
                      :href="res.fileUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="px-3 py-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      {{ $t('player.download') }}
                    </a>
                  </li>
                </ul>
              </div>
              <p v-if="!currentLesson.description && !(currentLesson.resources?.length)" class="text-slate-500 text-sm">
                {{ $t('player.noVideo') }}
              </p>
            </template>
            <p v-else class="text-slate-500 text-sm">
              {{ $t('player.selectLesson') }}
            </p>
            <div v-if="playerData?.isCompleted" class="mt-8 rounded-xl bg-emerald-50 border border-emerald-200 p-8">
              <h2 class="font-semibold text-emerald-900 text-lg">{{ $t('certificate.congratulations') }}</h2>
              <p class="text-emerald-800 mt-1">{{ $t('certificate.courseCompleted') }}</p>
              <router-link
                :to="{ name: 'certificate', params: { enrollmentId: playerData.enrollmentId } }"
                class="mt-4 inline-flex items-center px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
              >
                {{ $t('certificate.getCertificate') }}
              </router-link>
            </div>
          </div>
          <div v-show="playerTab === 'reviews'" class="p-8 lg:px-10 xl:px-12">
            <CourseReviewsSection :course-id="playerData.courseId" :can-review="true" />
          </div>
          <div v-show="playerTab === 'discussion'" class="p-8 lg:px-10 xl:px-12">
            <CourseCommentsSection :course-id="playerData.courseId" />
          </div>
        </div>
      </main>
      <aside class="w-full lg:w-[420px] xl:w-[440px] lg:min-h-screen lg:max-h-screen overflow-y-auto bg-white border-l border-slate-200 shrink-0">
        <div class="p-6 border-b border-slate-200 sticky top-0 bg-white space-y-4">
          <h2 class="font-semibold text-slate-900">{{ $t('player.curriculum') }}</h2>
          <button
            v-if="canRequestRefund"
            type="button"
            @click="refundDialogOpen = true"
            :disabled="refunding"
            class="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg border border-slate-200 hover:border-amber-200 transition-colors disabled:opacity-50"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ refunding ? $t('common.loading') : $t('myCourses.requestRefund') }}
          </button>
        </div>
        <nav class="divide-y divide-slate-100">
          <div v-for="section in playerData.structure" :key="section.section.id" class="py-3">
            <div class="px-5 py-3 font-medium text-slate-700 bg-slate-50">
              {{ section.section.title }}
            </div>
            <button
              v-for="lesson in section.lessons"
              :key="lesson.id"
              @click="selectLesson(lesson)"
              :class="[
                'w-full px-5 py-4 text-left flex items-center gap-3 transition-colors',
                currentLesson?.id === lesson.id && !currentQuiz
                  ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                  : 'hover:bg-slate-50',
              ]"
            >
              <span v-if="lesson.completed" class="text-emerald-600 shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span v-else class="w-5 h-5 shrink-0 text-slate-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <span class="flex-1 truncate text-sm">{{ lesson.title }}</span>
              <span v-if="lesson.resources?.length" class="text-xs text-slate-400 shrink-0" :title="$t('player.downloadableResources')">
                {{ lesson.resources.length }}
              </span>
              <span v-if="lesson.durationSeconds" class="text-xs text-slate-500 shrink-0">
                {{ formatDuration(lesson.durationSeconds) }}
              </span>
            </button>
            <button
              v-for="quiz in (section.quizzes ?? [])"
              :key="quiz.id"
              @click="selectQuiz(quiz)"
              :class="[
                'w-full px-5 py-4 text-left flex items-center gap-3 transition-colors',
                currentQuiz?.id === quiz.id
                  ? 'bg-amber-50 text-amber-800 border-l-4 border-amber-500'
                  : 'hover:bg-slate-50',
              ]"
            >
              <span v-if="quiz.completed" class="text-emerald-600 shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span v-else class="w-5 h-5 shrink-0 text-amber-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </span>
              <span class="flex-1 truncate text-sm">{{ quiz.title }}</span>
              <span class="text-xs text-slate-500 shrink-0">{{ $t('course.passingScore') }}: {{ quiz.passingScore }}%</span>
            </button>
          </div>
        </nav>
      </aside>
    </div>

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
                :disabled="refunding"
                class="px-4 py-2.5 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                {{ refunding ? $t('common.loading') : $t('myCourses.requestRefund') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { progressService } from "@/services/progress.service";
import { enrollmentService } from "@/services/enrollment.service";
import type { CoursePlayerData, LessonWithProgress, QuizInStructure, QuizWithQuestions } from "@/types/progress";
import { formatDuration } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import CourseReviewsSection from "@/components/course/CourseReviewsSection.vue";
import CourseCommentsSection from "@/components/course/CourseCommentsSection.vue";
import VideoPlayer from "@/components/player/VideoPlayer.vue";

const route = useRoute();
const router = useRouter();
const playerTab = ref<"lesson" | "reviews" | "discussion">("lesson");
const playerTabIds = ["lesson", "reviews", "discussion"] as const;
const enrollmentId = computed(() => route.params.enrollmentId as string);
const playerData = ref<CoursePlayerData | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const currentLesson = ref<LessonWithProgress | null>(null);
const currentQuiz = ref<QuizInStructure | null>(null);
const quizWithQuestions = ref<QuizWithQuestions | null>(null);
const quizAnswers = ref<Record<string, string>>({});
const quizSubmitting = ref(false);
const quizResult = ref<{ scorePercent: number; passed: boolean } | null>(null);
const quizLoading = ref(false);
const markingComplete = ref(false);
const refunding = ref(false);
const refundDialogOpen = ref(false);
useBodyScrollLock(refundDialogOpen);
const videoPlayerRef = ref<InstanceType<typeof VideoPlayer> | null>(null);

const canRequestRefund = computed(() => {
  const data = playerData.value;
  if (!data || (data.amountPaid ?? 0) <= 0) return false;
  const enrolledAt = data.enrolledAt ? new Date(data.enrolledAt) : null;
  if (!enrolledAt) return false;
  const deadline = new Date(enrolledAt);
  deadline.setDate(deadline.getDate() + 30);
  return new Date() < deadline;
});

const startTimeForLesson = computed(() => {
  if (!playerData.value || !currentLesson.value || playerData.value.lastLessonId !== currentLesson.value.id) {
    return 0;
  }
  return playerData.value.lastPositionSeconds ?? 0;
});

/** Flat curriculum order: per section, lessons then quizzes */
const curriculumFlat = computed(() => {
  const data = playerData.value;
  if (!data?.structure) return [];
  const items: Array<{ type: "lesson"; lesson: LessonWithProgress } | { type: "quiz"; quiz: QuizInStructure }> = [];
  for (const sec of data.structure) {
    for (const lesson of sec.lessons ?? []) {
      items.push({ type: "lesson", lesson });
    }
    for (const quiz of sec.quizzes ?? []) {
      items.push({ type: "quiz", quiz });
    }
  }
  return items;
});

const nextCurriculumItem = computed(() => {
  const flat = curriculumFlat.value;
  if (!flat.length) return null;
  const current = currentLesson.value ? flat.find((x) => x.type === "lesson" && x.lesson.id === currentLesson.value!.id) : currentQuiz.value ? flat.find((x) => x.type === "quiz" && x.quiz.id === currentQuiz.value!.id) : null;
  if (!current) return null;
  const idx = flat.indexOf(current);
  return flat[idx + 1] ?? null;
});

const canShowNextButton = computed(() => {
  if (!nextCurriculumItem.value) return false;
  if (currentLesson.value?.completed) return true;
  if (currentQuiz.value && (quizResult.value || currentQuiz.value.completed)) return true;
  return false;
});

let savePositionTimeout: ReturnType<typeof setTimeout> | null = null;

async function load(opts?: { preserveQuizResult?: boolean; silent?: boolean }) {
  const id = enrollmentId.value;
  if (!id) return;
  if (!opts?.silent) {
    loading.value = true;
    error.value = null;
    playerData.value = null;
    currentLesson.value = null;
    currentQuiz.value = null;
    quizWithQuestions.value = null;
    quizAnswers.value = {};
    if (!opts?.preserveQuizResult) quizResult.value = null;
  }
  try {
    const data = await progressService.getPlayerData(id);
    if (opts?.silent) {
      playerData.value = data;
      const quizId = route.query.quiz as string | undefined;
      if (quizId && currentQuiz.value) {
        const quiz = findQuiz(data, quizId);
        if (quiz) currentQuiz.value = quiz;
      }
      return;
    }
    playerData.value = data;
    const lessonId = route.query.lesson as string | undefined;
    const quizId = route.query.quiz as string | undefined;
    if (quizId && playerData.value) {
      const quiz = findQuiz(playerData.value, quizId);
      if (quiz) {
        currentQuiz.value = quiz;
        currentLesson.value = null;
        if (!quiz.completed) loadQuizQuestions(quiz.id);
      }
    }
    if (lessonId && !currentQuiz.value) {
      const lesson = findLesson(playerData.value, lessonId);
      if (lesson) {
        currentLesson.value = lesson;
        currentQuiz.value = null;
      }
    }
    if (!currentLesson.value && !currentQuiz.value && playerData.value?.structure?.length) {
      if (playerData.value.lastLessonId) {
        const last = findLesson(playerData.value, playerData.value.lastLessonId);
        if (last) currentLesson.value = last;
      }
      if (!currentLesson.value) {
        const first = playerData.value.structure[0]?.lessons?.[0];
        if (first) currentLesson.value = first;
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load course";
  } finally {
    loading.value = false;
  }
}

function findLesson(data: CoursePlayerData, lessonId: string): LessonWithProgress | null {
  for (const sec of data.structure) {
    const l = sec.lessons?.find((x) => x.id === lessonId);
    if (l) return l;
  }
  return null;
}

function findQuiz(data: CoursePlayerData, quizId: string): QuizInStructure | null {
  for (const sec of data.structure) {
    const q = sec.quizzes?.find((x) => x.id === quizId);
    if (q) return q;
  }
  return null;
}

function selectLesson(lesson: LessonWithProgress) {
  currentLesson.value = lesson;
  currentQuiz.value = null;
  const query = { ...route.query };
  delete query.quiz;
  router.replace({ query: { ...query, lesson: lesson.id } });
}

function selectQuiz(quiz: QuizInStructure) {
  currentQuiz.value = quiz;
  currentLesson.value = null;
  quizWithQuestions.value = null;
  quizAnswers.value = {};
  quizResult.value = null;
  const query = { ...route.query };
  delete query.lesson;
  router.replace({ query: { ...query, quiz: quiz.id } });
  if (quiz.id && playerData.value?.enrollmentId && !quiz.completed) {
    loadQuizQuestions(quiz.id);
  }
}

async function loadQuizQuestions(quizId: string) {
  const id = playerData.value?.enrollmentId;
  if (!id) return;
  quizLoading.value = true;
  try {
    quizWithQuestions.value = await progressService.getQuizWithQuestions(id, quizId);
  } catch {
    error.value = "Failed to load quiz";
  } finally {
    quizLoading.value = false;
  }
}

async function submitQuiz() {
  if (!currentQuiz.value || !playerData.value || !quizWithQuestions.value || quizSubmitting.value) return;
  const answers = quizAnswers.value;
  const requiredIds = quizWithQuestions.value.questions.map((q) => q.id);
  const missing = requiredIds.filter((id) => !answers[id]?.trim());
  if (missing.length > 0) return;
  quizSubmitting.value = true;
  try {
    const result = await progressService.submitQuizAttempt(
      playerData.value.enrollmentId,
      currentQuiz.value.id,
      answers
    );
    quizResult.value = result;
    await load({ preserveQuizResult: true, silent: true });
  } catch {
    error.value = "Failed to submit quiz";
  } finally {
    quizSubmitting.value = false;
  }
}

function retryQuiz() {
  quizResult.value = null;
  quizAnswers.value = {};
}

function goToNext() {
  const next = nextCurriculumItem.value;
  if (!next) return;
  if (next.type === "lesson") selectLesson(next.lesson);
  else selectQuiz(next.quiz);
}

function onTimeUpdate(currentTime: number) {
  const lesson = currentLesson.value;
  const data = playerData.value;
  if (!lesson || !data) return;
  const pos = Math.floor(currentTime);
  const enrollmentId = data.enrollmentId;
  const lessonId = lesson.id;
  clearTimeout(savePositionTimeout ?? undefined);
  savePositionTimeout = setTimeout(() => {
    progressService.updateLastLesson(enrollmentId, lessonId, pos).catch(() => {});
  }, 2000);
}

function onVideoEnded() {
  if (currentLesson.value && !currentLesson.value.completed) {
    markComplete();
  }
}

async function confirmRefund() {
  if (!playerData.value?.enrollmentId || !canRequestRefund.value) return;
  refunding.value = true;
  try {
    await enrollmentService.requestRefund(playerData.value.enrollmentId);
    refundDialogOpen.value = false;
    await router.push({ name: "my-courses" });
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Refund failed";
  } finally {
    refunding.value = false;
  }
}

async function markComplete() {
  if (!currentLesson.value || !playerData.value || currentLesson.value.completed) return;
  markingComplete.value = true;
  try {
    const pos = Math.floor(videoPlayerRef.value?.getCurrentTime() ?? 0);
    await progressService.markLessonComplete(playerData.value.enrollmentId, currentLesson.value.id, pos);
    currentLesson.value = { ...currentLesson.value, completed: true };
    const totalItems = (playerData.value.totalLessons ?? 0) + (playerData.value.totalQuizzes ?? 0);
    const newCompletedCount = playerData.value.completedCount + 1;
    playerData.value = {
      ...playerData.value,
      completedCount: newCompletedCount,
      percent: totalItems > 0 ? Math.round((newCompletedCount / totalItems) * 100) : 0,
      isCompleted: totalItems > 0 && newCompletedCount >= totalItems,
    };
  } catch {
    error.value = "Failed to mark complete";
  } finally {
    markingComplete.value = false;
  }
}

onMounted(() => {
  if (playerData.value && videoPlayerRef.value && playerData.value.lastLessonId === currentLesson.value?.id) {
    videoPlayerRef.value.setCurrentTime(playerData.value.lastPositionSeconds ?? 0);
  }
});

watch(
  () => [enrollmentId.value, playerData.value],
  () => {
    if (playerData.value && videoPlayerRef.value && currentLesson.value?.id === playerData.value.lastLessonId) {
      videoPlayerRef.value.setCurrentTime(playerData.value.lastPositionSeconds ?? 0);
    }
  },
  { flush: "post" }
);

watch(enrollmentId, () => load(), { immediate: true });
</script>
