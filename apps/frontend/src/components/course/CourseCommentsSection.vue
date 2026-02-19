<template>
  <section class="py-2">
    <h2 class="font-semibold text-xl text-slate-900 mb-8">{{ $t('comments.title') }}</h2>
    <div v-if="authStore.isAuthenticated" class="mb-8">
      <textarea
        v-model="newComment"
        :placeholder="$t('comments.addPlaceholder')"
        rows="3"
        maxlength="2000"
        class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
      />
      <div class="flex items-center justify-between mt-4">
        <span class="text-xs text-slate-400">{{ newComment.length }}/2000</span>
        <button
          @click="submitComment()"
          :disabled="!newComment.trim() || submitting"
          class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitting ? $t('common.loading') : $t('comments.add') }}
        </button>
      </div>
    </div>
    <p v-else class="mb-8 p-5 rounded-xl bg-slate-50 text-slate-600 text-sm">
      <router-link :to="{ name: 'login', query: { redirect: `/courses/${courseId}` } }" class="text-primary-600 hover:underline font-medium">
        {{ $t('comments.loginToComment') }}
      </router-link>
    </p>
    <div v-if="loading" class="py-12 text-center text-slate-500">{{ $t('common.loading') }}</div>
    <ul v-else-if="comments.length" class="space-y-0 divide-y divide-slate-100">
      <li v-for="c in comments" :key="c.id" class="py-6 first:pt-0">
        <div class="flex items-start gap-4">
          <div class="w-11 h-11 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
            <img
              v-if="c.avatarUrl && !avatarErrors[c.id]"
              :src="c.avatarUrl"
              :alt="c.displayName ?? ''"
              class="w-full h-full object-cover"
              @error="avatarErrors[c.id] = true"
            />
            <span v-else class="text-slate-600 font-semibold text-sm">
              {{ (c.displayName ?? '?')[0].toUpperCase() }}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="font-medium text-slate-900">{{ c.displayName ?? $t('comments.anonymous') }}</span>
                <span class="text-slate-500 text-sm ml-2">{{ formatDate(c.createdAt) }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  v-if="authStore.isAuthenticated"
                  @click="openReply(c)"
                  class="text-slate-400 hover:text-primary-600 text-sm p-1"
                >
                  {{ $t('comments.reply') }}
                </button>
                <button
                  v-if="authStore.user?.id === c.userId"
                  @click="deleteComment(c.id)"
                  :disabled="deletingId === c.id"
                  class="text-slate-400 hover:text-red-600 text-sm p-1"
                >
                  {{ $t('common.remove') }}
                </button>
              </div>
            </div>
            <p class="mt-3 text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{{ c.content }}</p>

            <!-- Reply form -->
            <div v-if="replyingToId === c.id" class="mt-4 pl-4 border-l-2 border-slate-200">
              <p class="text-xs text-slate-500 mb-2">{{ $t('comments.replyTo', { name: c.displayName ?? $t('comments.anonymous') }) }}</p>
              <textarea
                :value="replyText"
                @input="replyText = ($event.target as HTMLTextAreaElement).value"
                :placeholder="$t('comments.addPlaceholder')"
                rows="2"
                maxlength="2000"
                class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
              <div class="flex items-center justify-between mt-2">
                <span class="text-xs text-slate-400">{{ replyText.length }}/2000</span>
                <div class="flex gap-2">
                  <button
                    @click="cancelReply"
                    class="px-3 py-1.5 text-slate-600 hover:text-slate-800 text-sm font-medium"
                  >
                    {{ $t('common.cancel') }}
                  </button>
                  <button
                    @click="submitReply(c.id)"
                    :disabled="!replyText.trim() || submittingReply"
                    class="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {{ submittingReply ? $t('common.loading') : $t('comments.reply') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Replies -->
            <ul v-if="c.replies?.length" class="mt-6 space-y-0 divide-y divide-slate-50">
              <li v-for="r in c.replies" :key="r.id" class="py-4 pl-6 border-l-2 border-slate-100 ml-2">
                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      v-if="r.avatarUrl && !avatarErrors[r.id]"
                      :src="r.avatarUrl"
                      :alt="r.displayName ?? ''"
                      class="w-full h-full object-cover"
                      @error="avatarErrors[r.id] = true"
                    />
                    <span v-else class="text-slate-600 font-semibold text-xs">
                      {{ (r.displayName ?? '?')[0].toUpperCase() }}
                    </span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <span class="font-medium text-slate-900 text-sm">{{ r.displayName ?? $t('comments.anonymous') }}</span>
                        <span class="text-slate-500 text-xs ml-2">{{ formatDate(r.createdAt) }}</span>
                      </div>
                      <button
                        v-if="authStore.user?.id === r.userId"
                        @click="deleteComment(r.id)"
                        :disabled="deletingId === r.id"
                        class="text-slate-400 hover:text-red-600 text-xs p-1"
                      >
                        {{ $t('common.remove') }}
                      </button>
                    </div>
                    <p class="mt-1 text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{{ r.content }}</p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>
    <p v-else class="py-12 text-center text-slate-500 text-sm">{{ $t('comments.noComments') }}</p>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { commentService, type Comment } from "@/services/comment.service";
import { useAuthStore } from "@/stores/auth";

const props = defineProps<{
  courseId: string;
}>();

const authStore = useAuthStore();
const comments = ref<Comment[]>([]);
const avatarErrors = ref<Record<string, boolean>>({});
const loading = ref(true);
const submitting = ref(false);
const submittingReply = ref(false);
const deletingId = ref<string | null>(null);
const newComment = ref("");
const replyingToId = ref<string | null>(null);
const replyText = ref("");

function openReply(comment: Comment) {
  replyingToId.value = comment.id;
  replyText.value = "";
}

function cancelReply() {
  replyingToId.value = null;
  replyText.value = "";
}

async function submitComment(parentId?: string) {
  const content = parentId ? replyText.value.trim() : newComment.value.trim();
  if (!content) return;
  if (parentId) {
    submittingReply.value = true;
    try {
      await commentService.addComment(props.courseId, content, parentId);
      replyingToId.value = null;
      replyText.value = "";
      await load();
    } catch {
      // ignore
    } finally {
      submittingReply.value = false;
    }
  } else {
    submitting.value = true;
    try {
      await commentService.addComment(props.courseId, content);
      newComment.value = "";
      await load();
    } catch {
      // ignore
    } finally {
      submitting.value = false;
    }
  }
}

async function submitReply(parentId: string) {
  await submitComment(parentId);
}

async function load() {
  loading.value = true;
  avatarErrors.value = {};
  try {
    const res = await commentService.getComments(props.courseId);
    comments.value = res.comments ?? [];
  } catch {
    comments.value = [];
  } finally {
    loading.value = false;
  }
}

async function deleteComment(id: string) {
  deletingId.value = id;
  try {
    await commentService.deleteComment(id);
    await load();
  } catch {
    // ignore
  } finally {
    deletingId.value = null;
  }
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

watch(() => props.courseId, load);
onMounted(load);
</script>
