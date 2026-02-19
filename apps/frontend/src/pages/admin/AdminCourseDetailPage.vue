<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-4">
        <router-link
          to="/admin/courses"
          class="text-slate-600 hover:text-slate-900 p-1 -ml-1"
          :aria-label="$t('common.back')"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </router-link>
        <h1 class="font-display text-2xl font-bold text-slate-900">
          {{ course?.title || $t('common.loading') }}
        </h1>
      </div>
      <div v-if="course" class="flex items-center gap-3">
        <span
          class="px-2 py-1 rounded text-sm font-medium"
          :class="statusBadgeClass(course.status)"
        >
          {{ statusLabel(course.status) }}
        </span>
        <button
          v-if="canApproveOrReject"
          type="button"
          class="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          :disabled="actionLoading"
          @click="handleApprove"
        >
          {{ actionLoading ? $t('common.loading') : $t('admin.approve') }}
        </button>
        <button
          v-if="canApproveOrReject"
          type="button"
          class="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
          :disabled="actionLoading"
          @click="showRejectModal = true"
        >
          {{ $t('admin.reject') }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="p-12 text-center text-slate-500">
      {{ $t('common.loading') }}
    </div>

    <template v-else-if="course">
      <!-- Tabs when comparing new vs approved version (only while pending review) -->
      <div v-if="showVersionTabs" class="border-b border-slate-200 mb-4">
        <nav class="flex gap-6">
          <button
            type="button"
            class="pb-4 border-b-2 font-medium text-sm"
            :class="adminTab === 'new' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
            @click="adminTab = 'new'"
          >
            {{ $t('admin.newVersion') || 'Versión nueva (pendiente de aprobar)' }}
          </button>
          <button
            type="button"
            class="pb-4 border-b-2 font-medium text-sm"
            :class="adminTab === 'approved' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
            @click="adminTab = 'approved'"
          >
            {{ $t('admin.lastApprovedVersion') || 'Última versión aprobada' }}
          </button>
        </nav>
      </div>

      <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <!-- Header -->
        <div class="p-6 border-b border-slate-200">
          <div class="flex gap-6">
            <img
              v-if="displayedCourse?.thumbnailUrl"
              :src="displayedCourse.thumbnailUrl"
              :alt="displayedCourse?.title"
              class="w-40 h-24 object-cover rounded-lg shrink-0"
            />
            <div class="min-w-0 flex-1">
              <p class="text-slate-600">{{ course.instructorName || course.instructorEmail || '—' }}</p>
              <p class="text-sm text-slate-500 mt-1">
                <template v-if="showVersionTabs && adminTab === 'new'">
                  {{ $t('admin.submittedAt') || 'Enviado' }}: {{ formatDateShort(course.submittedAt) }}
                </template>
                <template v-else-if="showVersionTabs && adminTab === 'approved' && course.lastApprovedVersion?.approvedAt">
                  {{ $t('course.approvedAt') || 'Aprobada' }}: {{ formatDateShort(course.lastApprovedVersion.approvedAt) }}
                </template>
                <template v-else-if="course.submittedAt">
                  {{ $t('admin.submittedAt') || 'Enviado' }}: {{ formatDateShort(course.submittedAt) }}
                </template>
                <template v-else-if="course.lastApprovedVersion?.approvedAt">
                  {{ $t('course.approvedAt') || 'Aprobada' }}: {{ formatDateShort(course.lastApprovedVersion.approvedAt) }}
                </template>
              </p>
              <div v-if="displayedCourse?.price !== undefined" class="mt-2 text-slate-700">
                {{ $t('course.price') }}: {{ displayedCourse.price === 0 ? ($t('course.free') || 'Gratis') : displayedCourse.price }}
              </div>
              <p v-if="showVersionTabs && adminTab === 'approved'" class="text-xs text-slate-500 mt-2">
                {{ $t('admin.studentsSeeThisVersion') || 'Esta es la versión que ven los estudiantes cuando el curso está publicado.' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="p-6 border-b border-slate-200">
          <h2 class="text-lg font-semibold text-slate-900 mb-2">{{ $t('admin.courseDescription') }}</h2>
          <p class="text-slate-700 whitespace-pre-wrap">{{ displayedCourse?.description }}</p>
        </div>

        <!-- Meta -->
        <div v-if="displayedCourse?.requirements || displayedCourse?.learningObjectives || displayedCourse?.targetAudience" class="p-6 border-b border-slate-200 space-y-4">
          <div v-if="displayedCourse?.requirements">
            <h3 class="text-sm font-medium text-slate-700">{{ $t('course.requirements') }}</h3>
            <p class="mt-1 text-slate-600 whitespace-pre-wrap">{{ displayedCourse.requirements }}</p>
          </div>
          <div v-if="displayedCourse?.learningObjectives">
            <h3 class="text-sm font-medium text-slate-700">{{ $t('course.learningObjectives') }}</h3>
            <p class="mt-1 text-slate-600 whitespace-pre-wrap">{{ displayedCourse.learningObjectives }}</p>
          </div>
          <div v-if="displayedCourse?.targetAudience">
            <h3 class="text-sm font-medium text-slate-700">{{ $t('course.targetAudience') }}</h3>
            <p class="mt-1 text-slate-600">{{ displayedCourse.targetAudience }}</p>
          </div>
        </div>

        <!-- Rejection reason (only when viewing new version tab) -->
        <div v-if="showVersionTabs && adminTab === 'new' && course.rejectionReason" class="p-6 border-b border-slate-200 bg-red-50">
          <h3 class="text-sm font-medium text-red-800">{{ $t('admin.rejectionReason') }}</h3>
          <p class="mt-1 text-red-700">{{ course.rejectionReason }}</p>
        </div>

        <!-- Curriculum -->
        <div class="p-6">
          <h2 class="text-lg font-semibold text-slate-900 mb-4">{{ $t('course.curriculum') }}</h2>
          <div v-if="!displayedCourse?.structure?.length" class="text-slate-500 py-4">
            {{ $t('course.noSections') || 'No hay secciones' }}
          </div>
          <div v-else class="space-y-4">
            <div
              v-for="item in displayedCourse.structure"
              :key="item.section.id"
              class="border border-slate-200 rounded-lg overflow-hidden"
            >
              <div class="px-4 py-3 bg-slate-50 font-medium text-slate-900">
                {{ item.section.title }}
              </div>
              <ul class="divide-y divide-slate-100">
                <li
                  v-for="lesson in item.lessons"
                  :key="lesson.id"
                  class="border-slate-100"
                >
                  <div
                    class="px-4 py-3 flex items-center gap-3 text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors"
                    @click="expandedLessonId = expandedLessonId === lesson.id ? null : lesson.id"
                  >
                    <span v-if="lesson.isPreviewFree" class="text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded shrink-0">
                      Preview
                    </span>
                    <span class="font-medium flex-1 min-w-0">{{ lesson.title }}</span>
                    <span v-if="lesson.resources?.length" class="text-slate-500 text-xs shrink-0">
                      {{ lesson.resources.length }} {{ $t('player.downloadableResources') || 'recursos' }}
                    </span>
                    <span v-if="lesson.description" class="text-slate-500 text-sm truncate hidden sm:inline max-w-xs">
                      {{ lesson.description }}
                    </span>
                    <span v-if="lesson.videoUrl" class="text-slate-400 text-xs shrink-0 flex items-center gap-1">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                      </svg>
                      {{ expandedLessonId === lesson.id ? $t('common.hide') || 'Ocultar' : $t('course.watchVideo') || 'Ver video' }}
                    </span>
                  </div>
                  <div v-if="expandedLessonId === lesson.id" class="px-4 pb-6 pt-2 space-y-4">
                    <p v-if="lesson.description" class="text-sm text-slate-600">{{ lesson.description }}</p>
                    <div v-if="lesson.videoUrl" class="rounded-xl overflow-hidden shadow-lg ring-1 ring-slate-200/80 bg-slate-900 w-100">
                      <video
                        :src="lesson.videoUrl"
                        controls
                        class="w-full aspect-video block"
                        preload="metadata"
                        playsinline
                      >
                        {{ $t('course.videoNotSupported') || 'Tu navegador no soporta el elemento de video.' }}
                      </video>
                    </div>
                    <div v-if="lesson.resources?.length" class="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <h4 class="text-sm font-medium text-slate-700 mb-2">{{ $t('player.downloadableResources') || 'Recursos descargables' }}</h4>
                      <ul class="space-y-1">
                        <li v-for="res in lesson.resources" :key="res.id" class="flex items-center gap-2 text-sm">
                          <a :href="res.fileUrl" target="_blank" rel="noopener noreferrer" class="text-primary-600 hover:underline truncate">
                            {{ res.fileName }}
                          </a>
                          <span class="text-slate-400 text-xs">↗</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </li>
              </ul>
              <!-- Quizzes -->
              <template v-if="item.quizzes?.length">
                <div class="px-4 py-2 bg-amber-50/80 border-t border-slate-100">
                  <span class="text-xs font-medium text-amber-800 uppercase tracking-wider">{{ $t('course.quizzes') || 'Quizzes' }}</span>
                </div>
                <div
                  v-for="quiz in item.quizzes"
                  :key="quiz.id"
                  class="px-4 py-4 border-t border-slate-100"
                >
                  <div class="flex items-center gap-2 mb-2">
                    <span class="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </span>
                    <span class="font-medium text-slate-900">{{ quiz.title }}</span>
                    <span class="text-xs text-slate-500">{{ $t('course.passingScore') || 'Aprobar' }}: {{ quiz.passingScore }}%</span>
                  </div>
                  <ul v-if="quiz.questions?.length" class="ml-6 space-y-3">
                    <li
                      v-for="(quest, qIdx) in quiz.questions"
                      :key="quest.id"
                      class="text-sm text-slate-700"
                    >
                      <p class="font-medium text-slate-800">{{ qIdx + 1 }}. {{ quest.questionText }}</p>
                      <div class="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        <template v-if="parseQuizOptions(quest.optionsJson).length">
                          <span
                            v-for="(opt, oIdx) in parseQuizOptions(quest.optionsJson)"
                            :key="oIdx"
                            :class="String(oIdx) === quest.correctAnswer ? 'text-green-700 font-medium' : 'text-slate-600'"
                          >
                            {{ String(oIdx) === quest.correctAnswer ? '✓ ' : '' }}{{ opt }}
                          </span>
                        </template>
                        <template v-else>
                          <span class="text-slate-500">{{ $t('course.correctAnswer') }}: {{ quest.correctAnswer }}</span>
                        </template>
                      </div>
                    </li>
                  </ul>
                  <p v-else class="ml-6 text-slate-500 text-sm">{{ $t('course.quizQuestions') === 'Questions' ? 'No questions.' : 'Sin preguntas.' }}</p>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="p-12 text-center text-slate-500">
      {{ $t('admin.courseNotFound') || 'Curso no encontrado' }}
    </div>

    <!-- Reject Modal -->
    <Teleport to="body">
      <div
        v-if="showRejectModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
        @click.self="showRejectModal = false"
      >
        <div class="absolute inset-0 bg-black/50" />
        <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
          <div class="shrink-0 px-6 pt-6">
            <h3 class="font-semibold text-lg text-slate-900">{{ $t('admin.reject') }} {{ $t('admin.course') || 'curso' }}</h3>
          </div>
          <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
            <label class="block">
              <span class="text-sm font-medium text-slate-700">{{ $t('admin.rejectionReason') }} *</span>
              <textarea
                v-model="rejectReason"
                rows="3"
                class="mt-1 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                :placeholder="$t('admin.rejectionReasonPlaceholder')"
              />
            </label>
          </div>
          <div class="shrink-0 flex justify-end gap-3 px-6 pb-6 pt-2">
            <button
              type="button"
              class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
              @click="showRejectModal = false; rejectReason = ''"
            >
              {{ $t('common.cancel') }}
            </button>
            <button
              type="button"
              class="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50"
              :disabled="!rejectReason.trim() || actionLoading"
              @click="handleReject"
            >
              {{ actionLoading ? $t('common.loading') : $t('admin.confirmReject') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { adminService, type CourseApplicationDetail } from "@/services/admin.service";
import { formatDateShort } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";

const route = useRoute();

const course = ref<CourseApplicationDetail | null>(null);
const loading = ref(true);
const actionLoading = ref(false);
const showRejectModal = ref(false);
useBodyScrollLock(showRejectModal);
const rejectReason = ref("");
const expandedLessonId = ref<string | null>(null);
const adminTab = ref<"new" | "approved">("new");

const hasLastApproved = computed(() => !!course.value?.lastApprovedVersion);
const isPendingReview = computed(() => {
  const s = course.value?.status;
  return s === "pending_review" || s === "pending";
});
const showVersionTabs = computed(() => hasLastApproved.value && isPendingReview.value);

const displayedCourse = computed(() => {
  const c = course.value;
  if (!c) return null;
  if (showVersionTabs.value && adminTab.value === "approved" && c.lastApprovedVersion) {
    const v = c.lastApprovedVersion;
    return {
      title: v.title,
      description: v.description,
      structure: v.structure,
      thumbnailUrl: v.thumbnailUrl ?? null,
      price: v.price,
      requirements: v.requirements,
      learningObjectives: v.learningObjectives,
      targetAudience: v.targetAudience,
    };
  }
  return {
    title: c.title,
    description: c.description,
    structure: c.structure,
    thumbnailUrl: c.thumbnailUrl,
    price: c.price,
    requirements: c.requirements,
    learningObjectives: c.learningObjectives,
    targetAudience: c.targetAudience,
  };
});

const canApproveOrReject = computed(() => {
  const s = course.value?.status;
  return s === "pending_review" || s === "pending";
});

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
    case "approved": return "bg-green-100 text-green-800";
    case "rejected": return "bg-red-100 text-red-800";
    default: return "bg-slate-100 text-slate-800";
  }
}

function parseQuizOptions(optionsJson: string): string[] {
  try {
    const arr = JSON.parse(optionsJson);
    return Array.isArray(arr) ? arr.map((o) => String(o ?? "")) : [];
  } catch {
    return [];
  }
}

async function fetchCourse() {
  const courseId = route.params.courseId as string;
  if (!courseId) return;
  loading.value = true;
  try {
    course.value = await adminService.getCourseApplication(courseId);
  } catch (e) {
    console.error(e);
    course.value = null;
  } finally {
    loading.value = false;
  }
}

async function handleApprove() {
  if (!course.value) return;
  actionLoading.value = true;
  try {
    await adminService.approveCourse(course.value.id);
    course.value = { ...course.value, status: "approved" };
  } catch (e) {
    console.error(e);
  } finally {
    actionLoading.value = false;
  }
}

async function handleReject() {
  if (!course.value || !rejectReason.value.trim()) return;
  actionLoading.value = true;
  try {
    await adminService.rejectCourse(course.value.id, rejectReason.value.trim());
    course.value = { ...course.value, status: "rejected", rejectionReason: rejectReason.value.trim() };
    showRejectModal.value = false;
    rejectReason.value = "";
  } catch (e) {
    console.error(e);
  } finally {
    actionLoading.value = false;
  }
}

onMounted(fetchCourse);
watch(() => route.params.courseId, fetchCourse);
</script>
