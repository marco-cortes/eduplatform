<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.cms') }}
          </h1>
          <p v-if="meta" class="mt-0.5 text-sm text-slate-500">{{ $t('admin.users.pageOf', { page: meta.page, total: meta.totalPages }) }}</p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        @click="openPageModal()"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('admin.addPage') }}
      </button>
    </header>

    <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-8">
        <div class="space-y-4">
          <div v-for="i in 5" :key="i" class="h-14 rounded-lg bg-slate-100 animate-pulse" />
        </div>
      </div>
      <div v-else-if="error" class="mx-4 my-6 rounded-xl border border-red-200 bg-red-50/80 p-6 flex gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </span>
        <p class="text-red-700">{{ error }}</p>
      </div>
      <div v-else>
        <div v-if="pages.length === 0" class="p-16 text-center text-slate-500">
          {{ $t('admin.noPages') }}
        </div>
        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="p in pages"
            :key="p.id"
            class="flex items-center justify-between px-6 py-4 hover:bg-slate-50/50"
          >
            <div>
              <p class="font-semibold text-slate-900">{{ p.title }}</p>
              <p class="text-sm text-slate-500 font-mono">/{{ p.slug }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span :class="p.published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'" class="px-2 py-1 rounded text-xs font-medium">
                {{ p.published ? 'Published' : 'Draft' }}
              </span>
              <a
                v-if="p.published"
                :href="pageUrl(p.slug)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 transition-colors"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                {{ $t('common.view') }}
              </a>
              <button type="button" class="p-1.5 rounded text-slate-500 hover:bg-slate-200" @click="openPageModal(p)" :title="$t('admin.editPage')">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </button>
              <button type="button" class="p-1.5 rounded text-red-500 hover:bg-red-50" @click="confirmDeletePage(p)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        </div>
        <div v-if="meta && meta.totalPages > 1" class="flex justify-between items-center px-6 py-4 border-t border-slate-200">
          <button :disabled="page <= 1" class="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50" @click="prevPage">
            {{ $t('common.back') }}
          </button>
          <span class="text-sm text-slate-600">{{ $t('admin.users.pageOf', { page: meta.page, total: meta.totalPages }) }}</span>
          <button :disabled="page >= meta.totalPages" class="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50" @click="nextPage">
            {{ $t('nav.next') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Page Modal -->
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
          v-if="pageModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="pageModalOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="text-lg font-semibold text-slate-900">{{ editingPage ? $t('admin.editPage') : $t('admin.addPage') }}</h3>
            </div>
            <form @submit.prevent="savePage" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.cmsSlug') }} * (a-z, 0-9, -, /)</label>
                  <input
                    v-model="pageForm.slug"
                    type="text"
                    required
                    :disabled="!!editingPage"
                    placeholder="about-us"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.title') }} *</label>
                  <input v-model="pageForm.title" type="text" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.cmsContent') }} * (HTML)</label>
                  <textarea v-model="pageForm.content" rows="10" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 font-mono text-sm" placeholder="<p>Your content here...</p>" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.cmsMetaDescription') }}</label>
                  <textarea v-model="pageForm.metaDescription" rows="2" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div class="flex items-center gap-2">
                  <input v-model="pageForm.published" type="checkbox" id="page-published" class="rounded" />
                  <label for="page-published" class="text-sm font-medium text-slate-700">{{ $t('admin.cmsPublished') }}</label>
                </div>
              </div>
              <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                <button type="button" class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" @click="pageModalOpen = false">{{ $t('common.cancel') }}</button>
                <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700" :disabled="saving">{{ saving ? $t('common.loading') : $t('common.save') }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <ConfirmDialog
      :open="confirmDeleteOpen"
      :title="$t('admin.confirmDeletePage')"
      message=""
      :confirm-label="$t('common.delete')"
      variant="danger"
      @confirm="executeDeletePage"
      @cancel="confirmDeleteOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { adminApi, type CmsPage } from "@/services/admin.service";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const { t: $t } = useI18n();

const pages = ref<CmsPage[]>([]);
const meta = ref<{ page: number; totalPages: number } | null>(null);
const page = ref(1);
const loading = ref(true);
const error = ref("");
const saving = ref(false);

const pageModalOpen = ref(false);
useBodyScrollLock(pageModalOpen);
const editingPage = ref<CmsPage | null>(null);
const pageForm = ref({
  slug: "",
  title: "",
  content: "",
  metaDescription: "",
  published: false,
});

const confirmDeleteOpen = ref(false);
const pageToDelete = ref<CmsPage | null>(null);

function pageUrl(slug: string) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "");
  return `${window.location.origin}${base}/p/${slug}`;
}

function openPageModal(p?: CmsPage) {
  editingPage.value = p ?? null;
  if (p) {
    pageForm.value = {
      slug: p.slug,
      title: p.title,
      content: p.content,
      metaDescription: p.metaDescription ?? "",
      published: p.published ?? false,
    };
  } else {
    pageForm.value = {
      slug: "",
      title: "",
      content: "",
      metaDescription: "",
      published: false,
    };
  }
  pageModalOpen.value = true;
}

async function savePage() {
  saving.value = true;
  error.value = "";
  try {
    const payload = {
      slug: pageForm.value.slug.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9/-]/g, ""),
      title: pageForm.value.title,
      content: pageForm.value.content,
      metaDescription: pageForm.value.metaDescription || undefined,
      published: pageForm.value.published,
    };
    if (editingPage.value) {
      await adminApi.updateCmsPage(editingPage.value.id, payload);
    } else {
      await adminApi.createCmsPage(payload);
    }
    pageModalOpen.value = false;
    await fetchPages();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    saving.value = false;
  }
}

function confirmDeletePage(p: CmsPage) {
  pageToDelete.value = p;
  confirmDeleteOpen.value = true;
}

async function executeDeletePage() {
  const p = pageToDelete.value;
  confirmDeleteOpen.value = false;
  pageToDelete.value = null;
  if (!p) return;
  try {
    await adminApi.deleteCmsPage(p.id);
    await fetchPages();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

async function fetchPages() {
  loading.value = true;
  error.value = "";
  try {
    const res = await adminApi.getCmsPages(page.value, 20);
    pages.value = (res as { data: CmsPage[] }).data;
    meta.value = (res as { meta: { page: number; totalPages: number } }).meta;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load";
  } finally {
    loading.value = false;
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--;
    fetchPages();
  }
}
function nextPage() {
  if (meta.value && page.value < meta.value.totalPages) {
    page.value++;
    fetchPages();
  }
}

onMounted(fetchPages);
</script>
