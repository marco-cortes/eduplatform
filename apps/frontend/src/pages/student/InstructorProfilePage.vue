<template>
  <div class="max-w-[1250px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="rounded-2xl bg-slate-100 p-8 flex gap-6">
        <div class="w-32 h-32 rounded-2xl bg-slate-200 shrink-0" />
        <div class="flex-1 space-y-3">
          <div class="h-8 w-56 bg-slate-200 rounded" />
          <div class="h-5 w-40 bg-slate-200 rounded" />
          <div class="h-20 w-full bg-slate-200 rounded" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 6" :key="i" class="h-64 bg-slate-200 rounded-xl" />
      </div>
    </div>

    <div v-else-if="error" class="rounded-xl bg-red-50 border border-red-200 p-6 text-red-700">
      {{ error }}
    </div>

    <div v-else-if="profile" class="space-y-10">
      <!-- Instructor profile card -->
      <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div class="bg-gradient-to-br from-primary-50 to-slate-50 px-8 py-10 sm:px-10 sm:py-12">
          <div class="flex flex-col sm:flex-row gap-8 items-start">
            <div class="shrink-0">
              <div class="relative">
                <img
                  v-if="profile.avatarUrl"
                  :src="profile.avatarUrl"
                  :alt="profile.displayName ?? 'Instructor'"
                  class="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white shadow-lg ring-2 ring-slate-100"
                />
                <div
                  v-else
                  class="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-primary-200 to-primary-300 flex items-center justify-center text-primary-700 text-3xl sm:text-4xl font-bold border-4 border-white shadow-lg ring-2 ring-slate-100"
                >
                  {{ (profile.displayName ?? "?")[0].toUpperCase() }}
                </div>
                <div
                  v-if="profile.courses.length > 0"
                  class="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-lg bg-white shadow-md border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  {{ profile.courses.length }} {{ $t('discovery.courses') }}
                </div>
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {{ profile.displayName ?? "Instructor" }}
              </h1>
              <p v-if="profile.headline" class="mt-2 text-primary-600 font-medium">
                {{ profile.headline }}
              </p>
              <div v-if="profile.bio" class="mt-4 max-w-2xl">
                <p class="text-slate-600 leading-relaxed whitespace-pre-line">
                  {{ bioIsLong && !bioExpanded ? bioTruncated : profile.bio }}
                </p>
                <button
                  v-if="bioIsLong"
                  type="button"
                  @click="bioExpanded = !bioExpanded"
                  class="mt-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
                >
                  {{ bioExpanded ? $t('instructor.showLess') : $t('instructor.showMore') }}
                </button>
              </div>
              <!-- Rating summary -->
              <div v-if="profile.totalRatings > 0" class="mt-4 flex items-center gap-2">
                <div class="flex gap-0.5 text-amber-500">
                  <template v-for="star in 5" :key="star">
                    <svg
                      :class="star <= Math.round(profile.averageRating) ? 'text-amber-500' : 'text-slate-200'"
                      class="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </template>
                </div>
                <span class="text-slate-600 font-medium">{{ profile.averageRating }}</span>
                <span class="text-slate-500 text-sm">({{ profile.totalRatings }} {{ $t('instructor.ratings') }})</span>
              </div>
              <!-- Extended info -->
              <div v-if="profile.expertise || profile.experienceYears || profile.languagesSpoken" class="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                <span v-if="profile.expertise" class="flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  {{ profile.expertise }}
                </span>
                <span v-if="profile.experienceYears != null && profile.experienceYears > 0" class="flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ profile.experienceYears }} {{ $t('instructor.yearsExperience') }}
                </span>
                <span v-if="profile.languagesSpoken" class="flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  {{ profile.languagesSpoken }}
                </span>
              </div>
              <a
                v-if="profile.websiteUrl"
                :href="profile.websiteUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 hover:border-primary-200 hover:text-primary-700 transition-colors shadow-sm"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                {{ $t('instructor.visitWebsite') }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Rating form: solo si puede valorar y (no ha valorado aún, o está editando) -->
      <div
        v-if="canRate && showRatingForm"
        class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 class="font-display font-semibold text-slate-900 mb-4">
          {{ myRating ? ($t('instructor.editRating') || 'Editar tu valoración') : $t('instructor.rateInstructor') }}
        </h3>
        <form @submit.prevent="submitRating" class="space-y-4">
          <div class="flex gap-1">
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              @click="ratingForm.rating = star"
              class="p-1 transition-colors"
            >
              <svg
                :class="star <= ratingForm.rating ? 'text-amber-500' : 'text-slate-300 hover:text-amber-300'"
                class="w-8 h-8"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          </div>
          <textarea
            v-model="ratingForm.comment"
            :placeholder="$t('instructor.ratingCommentPlaceholder')"
            rows="3"
            class="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          />
          <div class="flex gap-2">
            <button
              type="submit"
              :disabled="ratingForm.rating === 0 || ratingLoading"
              class="px-4 py-2 rounded-lg bg-primary-600 text-white font-medium text-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ ratingLoading ? $t('common.loading') : (myRating ? $t('common.save') : $t('instructor.submitRating')) }}
            </button>
            <button
              v-if="myRating"
              type="button"
              class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50"
              @click="showRatingForm = false"
            >
              {{ $t('common.cancel') }}
            </button>
          </div>
        </form>
        <p v-if="ratingError" class="mt-2 text-sm text-red-600">{{ ratingError }}</p>
      </div>

      <!-- Lista de reseñas (y la del alumno con Editar / Eliminar si puede) -->
      <div
        v-if="profile && (ratingsList.length > 0 || (canRate && myRating && !showRatingForm))"
        class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 class="font-display font-semibold text-slate-900 mb-4">{{ $t('instructor.ratings') || 'Valoraciones' }}</h3>
        <ul class="space-y-4">
          <li
            v-for="r in ratingsList"
            :key="r.id"
            class="flex gap-4 py-4 border-b border-slate-100 last:border-0"
          >
            <div class="shrink-0">
              <img
                v-if="r.avatarUrl"
                :src="r.avatarUrl"
                :alt="r.displayName ?? ''"
                class="w-10 h-10 rounded-full object-cover"
              />
              <div
                v-else
                class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-sm font-medium"
              >
                {{ (r.displayName ?? "?")[0].toUpperCase() }}
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-medium text-slate-900">{{ r.displayName ?? ($t('instructor.anonymous') || 'Anónimo') }}</span>
                <div class="flex gap-0.5 text-amber-500">
                  <template v-for="star in 5" :key="star">
                    <svg
                      :class="star <= r.rating ? 'text-amber-500' : 'text-slate-200'"
                      class="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </template>
                </div>
              </div>
              <p v-if="r.comment" class="mt-1 text-sm text-slate-600">{{ r.comment }}</p>
              <div v-if="canRate && r.raterUserId === authStore.user?.id" class="mt-2 flex gap-2">
                <button
                  type="button"
                  class="text-sm font-medium text-primary-600 hover:text-primary-700"
                  @click="startEditRating(r)"
                >
                  {{ $t('common.edit') }}
                </button>
                <button
                  type="button"
                  class="text-sm font-medium text-red-600 hover:text-red-700"
                  :disabled="deleteRatingLoading"
                  @click="confirmDeleteRating"
                >
                  {{ deleteRatingLoading ? $t('common.loading') : $t('common.delete') }}
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Courses section -->
      <div>
        <h2 class="font-display text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <span class="p-2 rounded-lg bg-primary-100">
            <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </span>
          {{ $t('discovery.coursesByInstructor') }}
        </h2>
        <div v-if="profile.courses.length === 0" class="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 text-center text-slate-500">
          {{ $t('discovery.noCoursesByInstructor') }}
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CourseCard
            v-for="c in profile.courses"
            :key="c.id"
            :course="mapToCard(c)"
          />
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="confirmDeleteRatingOpen"
      :title="$t('instructor.deleteRating') || 'Eliminar valoración'"
      :message="$t('instructor.deleteRatingConfirm') || '¿Eliminar tu valoración?'"
      :confirm-label="$t('common.delete')"
      :cancel-label="$t('common.cancel')"
      variant="danger"
      @confirm="executeDeleteRating"
      @cancel="confirmDeleteRatingOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { discoveryService } from "@/services/discovery.service";
import { instructorRatingsService, type InstructorRating } from "@/services/instructorRatings.service";
import CourseCard from "@/components/discovery/CourseCard.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import type { InstructorPublicProfile, DiscoverCourseCard } from "@/types/discovery";

const route = useRoute();
const authStore = useAuthStore();
const instructorId = computed(() => route.params.instructorId as string);
const profile = ref<InstructorPublicProfile | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const ratingForm = ref({ rating: 0, comment: "" });
const ratingLoading = ref(false);
const ratingError = ref<string | null>(null);
const showRatingForm = ref(true);
const myRating = ref<{ rating: number; comment: string | null } | null>(null);
const ratingsList = ref<InstructorRating[]>([]);
const deleteRatingLoading = ref(false);
const confirmDeleteRatingOpen = ref(false);

const BIO_MAX_LENGTH = 350;
const bioExpanded = ref(false);
const bioIsLong = computed(() => (profile.value?.bio?.length ?? 0) > BIO_MAX_LENGTH);
const bioTruncated = computed(() =>
  profile.value?.bio ? profile.value.bio.slice(0, BIO_MAX_LENGTH) + "…" : ""
);

const canRate = computed(
  () =>
    authStore.isAuthenticated &&
    authStore.user?.id &&
    authStore.user.id !== instructorId.value &&
    profile.value
);

async function fetchRatings() {
  const id = instructorId.value;
  if (!id) return;
  try {
    const res = await instructorRatingsService.getRatings(id, 1, 50) as { data?: { ratings: InstructorRating[] }; ratings?: InstructorRating[] };
    ratingsList.value = res.data?.ratings ?? res.ratings ?? [];
  } catch {
    ratingsList.value = [];
  }
}

async function fetchProfile() {
  const id = instructorId.value;
  if (!id) return;
  loading.value = true;
  error.value = null;
  profile.value = null;
  bioExpanded.value = false;
  ratingForm.value = { rating: 0, comment: "" };
  myRating.value = null;
  showRatingForm.value = true;
  ratingsList.value = [];
  try {
    profile.value = await discoveryService.getInstructorProfile(id);
    if (authStore.isAuthenticated && authStore.user?.id !== id) {
      try {
        const my = await instructorRatingsService.getMyRating(id) as { data?: { rating: number; comment: string | null }; rating?: number; comment?: string | null } | null;
        const myData = my?.data ?? (my && typeof my.rating === "number" ? { rating: my.rating, comment: my.comment ?? null } : null);
        if (myData) {
          myRating.value = { rating: myData.rating, comment: myData.comment ?? null };
          ratingForm.value = { rating: myData.rating, comment: myData.comment ?? "" };
          showRatingForm.value = false;
        }
      } catch {
        /* ignore */
      }
      await fetchRatings();
    }
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : "Instructor not found";
  } finally {
    loading.value = false;
  }
}

async function submitRating() {
  const id = instructorId.value;
  if (!id || ratingForm.value.rating < 1) return;
  ratingLoading.value = true;
  ratingError.value = null;
  try {
    const result = await instructorRatingsService.rate(
      id,
      ratingForm.value.rating,
      ratingForm.value.comment || undefined
    ) as { data?: { averageRating?: number; totalRatings?: number }; averageRating?: number; totalRatings?: number };
    const data = result?.data ?? result;
    if (profile.value && data) {
      profile.value.averageRating = data.averageRating ?? profile.value.averageRating;
      profile.value.totalRatings = data.totalRatings ?? profile.value.totalRatings;
    }
    myRating.value = { rating: ratingForm.value.rating, comment: ratingForm.value.comment || null };
    showRatingForm.value = false;
    await fetchRatings();
  } catch (e: unknown) {
    ratingError.value = e instanceof Error ? e.message : "Failed to submit rating";
  } finally {
    ratingLoading.value = false;
  }
}

function startEditRating(r: InstructorRating) {
  ratingForm.value = { rating: r.rating, comment: r.comment ?? "" };
  showRatingForm.value = true;
  ratingError.value = null;
}

function confirmDeleteRating() {
  confirmDeleteRatingOpen.value = true;
}

async function executeDeleteRating() {
  const id = instructorId.value;
  confirmDeleteRatingOpen.value = false;
  if (!id) return;
  deleteRatingLoading.value = true;
  try {
    await instructorRatingsService.deleteRating(id);
    myRating.value = null;
    ratingForm.value = { rating: 0, comment: "" };
    showRatingForm.value = true;
    await fetchRatings();
    if (profile.value && profile.value.totalRatings > 0) {
      profile.value.totalRatings--;
      if (profile.value.totalRatings === 0) profile.value.averageRating = 0;
      else {
        const res = await instructorRatingsService.getRatings(id, 1, 1) as { data?: { aggregate?: { averageRating: number } }; aggregate?: { averageRating: number } };
        const data = res?.data ?? res;
        if (data?.aggregate) profile.value.averageRating = data.aggregate.averageRating;
      }
    }
  } finally {
    deleteRatingLoading.value = false;
  }
}

watch(instructorId, fetchProfile, { immediate: true });

function mapToCard(c: InstructorPublicProfile["courses"][0]): DiscoverCourseCard {
  return {
    id: c.id,
    instructorId: profile.value!.id,
    title: c.title,
    description: c.description,
    thumbnailUrl: c.thumbnailUrl,
    price: c.price,
    language: c.language,
    level: c.level,
    categoryId: null,
    subcategoryId: null,
    categoryName: null,
    subcategoryName: null,
    publishedAt: null,
    instructorName: profile.value?.displayName ?? null,
    durationSeconds: c.durationSeconds,
    rating: c.rating,
    studentsCount: c.studentsCount,
  };
}
</script>
