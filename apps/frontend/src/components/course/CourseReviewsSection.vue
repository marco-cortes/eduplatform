<template>
  <section class="py-2">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <h2 class="font-semibold text-xl text-slate-900">{{ $t('reviews.title') }}</h2>
      <div
        v-if="reviewsMeta.avgRating != null && reviewsMeta.total > 0"
        class="flex items-center gap-2 text-slate-600"
      >
        <div class="flex items-center gap-1">
          <span v-for="s in 5" :key="s" class="text-amber-400" :class="{ 'opacity-30': s > Math.round(reviewsMeta.avgRating) }">
            ★
          </span>
        </div>
        <span class="font-semibold text-slate-900">{{ formatRating(reviewsMeta.avgRating) }}</span>
        <span class="text-slate-400">·</span>
        <span>{{ reviewsMeta.total }} {{ $t('reviews.reviews') }}</span>
      </div>
    </div>

    <div v-if="canReview" class="mb-8 p-6 rounded-xl bg-slate-50 border border-slate-100">
      <p class="text-sm font-medium text-slate-700 mb-4">{{ myReview ? $t('reviews.updateYour') : $t('reviews.rateCourse') }}</p>
      <div class="flex items-center gap-2 mb-4">
        <button
          v-for="s in 5"
          :key="s"
          type="button"
          @click="reviewForm.rating = s"
          class="p-0.5 rounded hover:bg-amber-100 transition-colors"
        >
          <svg
            class="w-8 h-8 transition-colors"
            :class="s <= reviewForm.rating ? 'text-amber-500' : 'text-slate-300'"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      </div>
      <textarea
        v-model="reviewForm.text"
        :placeholder="$t('reviews.writeReview')"
        rows="3"
        maxlength="2000"
        class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
      />
      <div class="flex items-center justify-between mt-4">
        <span class="text-xs text-slate-400">{{ reviewForm.text.length }}/2000</span>
        <button
          @click="submitReview"
          :disabled="reviewForm.rating < 1 || submitting"
          class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitting ? $t('common.loading') : (myReview ? $t('reviews.update') : $t('reviews.submit')) }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="py-12 text-center text-slate-500">{{ $t('common.loading') }}</div>
    <ul v-else-if="reviews.length" class="space-y-0 divide-y divide-slate-100">
      <li v-for="r in reviews" :key="r.id" class="py-6 first:pt-0">
        <div class="flex items-start gap-4">
          <div class="w-11 h-11 rounded-full bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              v-if="r.avatarUrl && !avatarFailed.has(r.id)"
              :src="r.avatarUrl"
              :alt="r.displayName ?? ''"
              class="w-full h-full object-cover"
              @error="markAvatarFailed(r.id)"
            />
            <span
              v-if="!r.avatarUrl || avatarFailed.has(r.id)"
              class="text-primary-600 font-semibold text-sm"
            >
              {{ (r.displayName ?? '?')[0].toUpperCase() }}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-slate-900">{{ r.displayName ?? $t('reviews.anonymous') }}</span>
              <div class="flex">
                <span v-for="s in 5" :key="s" class="text-amber-400 text-sm" :class="{ 'opacity-30': s > r.rating }">★</span>
              </div>
            </div>
            <p v-if="r.reviewText" class="mt-3 text-slate-600 text-sm leading-relaxed">{{ r.reviewText }}</p>
          </div>
        </div>
      </li>
    </ul>
    <p v-else class="py-12 text-center text-slate-500">{{ $t('reviews.noReviews') }}</p>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { reviewService, type Review } from "@/services/review.service";
import { formatRating } from "@/utils/format";

const props = defineProps<{
  courseId: string;
  canReview: boolean;
}>();

const reviews = ref<Review[]>([]);
const reviewsMeta = reactive<{ total: number; avgRating: number | null }>({ total: 0, avgRating: null });
const myReview = ref<Review | null>(null);
const loading = ref(true);
const submitting = ref(false);
const reviewForm = reactive({ rating: 0, text: "" });
const avatarFailed = ref<Set<string>>(new Set());

function markAvatarFailed(id: string) {
  avatarFailed.value = new Set(avatarFailed.value).add(id);
}

async function load() {
  loading.value = true;
  try {
    const [listRes, me] = await Promise.all([
      reviewService.getReviews(props.courseId),
      props.canReview ? reviewService.getMyReview(props.courseId) : Promise.resolve(null),
    ]);
    reviews.value = listRes.data;
    reviewsMeta.total = listRes.meta.total;
    reviewsMeta.avgRating = listRes.meta.avgRating;
    myReview.value = me;
    avatarFailed.value = new Set();
    if (me) {
      reviewForm.rating = me.rating;
      reviewForm.text = me.reviewText ?? "";
    }
  } catch {
    reviews.value = [];
  } finally {
    loading.value = false;
  }
}

async function submitReview() {
  if (reviewForm.rating < 1) return;
  submitting.value = true;
  try {
    await reviewService.submitReview(props.courseId, reviewForm.rating, reviewForm.text || undefined);
    await load();
  } catch {
    // ignore
  } finally {
    submitting.value = false;
  }
}

watch(() => props.courseId, load);
onMounted(load);
</script>
