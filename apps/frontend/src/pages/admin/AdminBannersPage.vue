<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.banners') }}
          </h1>
          <p class="mt-0.5 text-sm text-slate-500">{{ banners.length }} {{ $t('admin.banners').toLowerCase() }}</p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        @click="openBannerModal()"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('admin.addBanner') }}
      </button>
    </header>

    <div v-if="loading" class="rounded-xl border-2 border-slate-200 bg-white p-8">
      <div class="space-y-4">
        <div v-for="i in 3" :key="i" class="h-32 rounded-lg bg-slate-100 animate-pulse" />
      </div>
    </div>

    <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50/80 p-6 flex gap-3">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </span>
      <p class="text-red-700">{{ error }}</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="b in banners"
        :key="b.id"
        class="rounded-xl border-2 border-slate-200 bg-white overflow-hidden flex flex-col sm:flex-row"
      >
        <div class="sm:w-48 h-32 shrink-0 bg-slate-100 flex items-center justify-center">
          <img v-if="b.imageUrl" :src="b.imageUrl" :alt="b.title" class="w-full h-full object-cover" />
          <svg v-else class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
          </svg>
        </div>
        <div class="flex-1 p-4 flex flex-col justify-between">
          <div>
            <p class="font-semibold text-slate-900">{{ b.title }}</p>
            <p v-if="b.subtitle" class="text-sm text-slate-600 mt-0.5">{{ b.subtitle }}</p>
            <div class="flex items-center gap-2 mt-2">
              <span :class="b.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'" class="px-2 py-0.5 rounded text-xs font-medium">
                {{ b.active ? 'Active' : 'Inactive' }}
              </span>
              <span class="text-xs text-slate-400">Position: {{ b.position }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-2">
            <button type="button" class="p-1.5 rounded text-slate-500 hover:bg-slate-200" @click="openBannerModal(b)">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button type="button" class="p-1.5 rounded text-red-500 hover:bg-red-50" @click="confirmDeleteBanner(b)">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
      </div>
      <div v-if="banners.length === 0" class="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center text-slate-500">
        {{ $t('admin.noBanners') }}
      </div>
    </div>

    <!-- Banner Modal -->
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
          v-if="bannerModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="bannerModalOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="text-lg font-semibold text-slate-900">{{ editingBanner ? $t('admin.editBanner') : $t('admin.addBanner') }}</h3>
            </div>
            <form @submit.prevent="saveBanner" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerTitle') }} *</label>
                  <input v-model="bannerForm.title" type="text" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerSubtitle') }}</label>
                  <input v-model="bannerForm.subtitle" type="text" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerImageUrl') }}</label>
                  <div
                    :class="[
                      'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
                      bannerImageDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                    ]"
                    @click="bannerImageInputRef?.click()"
                    @dragenter.prevent="bannerImageDragging = true"
                    @dragleave.prevent="bannerImageDragging = false"
                    @dragover.prevent
                    @drop.prevent="handleBannerImageDrop"
                  >
                    <input
                      ref="bannerImageInputRef"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      class="hidden"
                      @change="handleBannerImageSelect"
                    />
                    <img
                      v-if="bannerForm.imageUrl"
                      :src="bannerForm.imageUrl"
                      alt="Banner"
                      class="mx-auto max-h-32 rounded-lg object-cover mb-2"
                    />
                    <template v-else>
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-slate-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p class="text-slate-600 font-medium">{{ $t('admin.bannerDropImage') }}</p>
                      <p class="text-slate-500 text-sm">{{ $t('admin.bannerImageFormats') }}</p>
                    </template>
                    <p v-if="bannerImageError" class="text-red-600 text-sm mt-2">{{ bannerImageError }}</p>
                    <p v-if="bannerImageUploading" class="text-primary-600 text-sm mt-2">{{ $t('common.loading') }}</p>
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerLinkUrl') }}</label>
                  <input v-model="bannerForm.linkUrl" type="url" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerLinkText') }}</label>
                  <input v-model="bannerForm.linkText" type="text" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.bannerPosition') }}</label>
                  <input v-model.number="bannerForm.position" type="number" min="0" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
                <div v-if="editingBanner" class="flex items-center gap-2">
                  <input v-model="bannerForm.active" type="checkbox" id="banner-active" class="rounded" />
                  <label for="banner-active" class="text-sm font-medium text-slate-700">Active</label>
                </div>
              </div>
              <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                <button type="button" class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" @click="bannerModalOpen = false">{{ $t('common.cancel') }}</button>
                <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700" :disabled="saving">{{ saving ? $t('common.loading') : $t('common.save') }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <ConfirmDialog
      :open="confirmDeleteOpen"
      :title="$t('admin.confirmDeleteBanner')"
      message=""
      :confirm-label="$t('common.delete')"
      variant="danger"
      @confirm="executeDeleteBanner"
      @cancel="confirmDeleteOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { adminApi, type Banner } from "@/services/admin.service";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const { t: $t } = useI18n();

const banners = ref<Banner[]>([]);
const loading = ref(true);
const error = ref("");
const saving = ref(false);

const bannerModalOpen = ref(false);
useBodyScrollLock(bannerModalOpen);
const editingBanner = ref<Banner | null>(null);
const bannerForm = ref({
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  linkText: "",
  position: 0,
  active: true,
});

const bannerImageInputRef = ref<HTMLInputElement | null>(null);
const bannerImageDragging = ref(false);
const bannerImageUploading = ref(false);
const bannerImageError = ref("");

const confirmDeleteOpen = ref(false);
const bannerToDelete = ref<Banner | null>(null);

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return $t("admin.bannerImageFormats");
  }
  if (file.size > MAX_SIZE) return $t("admin.bannerImageFormats"); // "JPG, PNG or WebP (max 2MB)" implies size limit
  return null;
}

async function uploadBannerImage(file: File) {
  bannerImageError.value = "";
  const err = validateImageFile(file);
  if (err) {
    bannerImageError.value = err;
    return;
  }
  bannerImageUploading.value = true;
  try {
    const { url } = await adminApi.uploadBannerImage(file);
    bannerForm.value.imageUrl = url;
  } catch (e) {
    bannerImageError.value = e instanceof Error ? e.message : "Upload failed";
  } finally {
    bannerImageUploading.value = false;
  }
}

function handleBannerImageDrop(e: DragEvent) {
  bannerImageDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) uploadBannerImage(file);
}

function handleBannerImageSelect() {
  const file = bannerImageInputRef.value?.files?.[0];
  if (file) uploadBannerImage(file);
}

function openBannerModal(b?: Banner) {
  editingBanner.value = b ?? null;
  bannerImageError.value = "";
  if (b) {
    bannerForm.value = {
      title: b.title,
      subtitle: b.subtitle ?? "",
      imageUrl: b.imageUrl ?? "",
      linkUrl: b.linkUrl ?? "",
      linkText: b.linkText ?? "",
      position: b.position ?? 0,
      active: b.active ?? true,
    };
  } else {
    bannerForm.value = {
      title: "",
      subtitle: "",
      imageUrl: "",
      linkUrl: "",
      linkText: "",
      position: banners.value.length,
      active: true,
    };
  }
  bannerModalOpen.value = true;
}

async function saveBanner() {
  saving.value = true;
  error.value = "";
  try {
    const payload = {
      title: bannerForm.value.title,
      subtitle: bannerForm.value.subtitle || undefined,
      imageUrl: bannerForm.value.imageUrl || undefined,
      linkUrl: bannerForm.value.linkUrl || undefined,
      linkText: bannerForm.value.linkText || undefined,
      position: bannerForm.value.position,
      active: editingBanner.value ? bannerForm.value.active : undefined,
    };
    if (editingBanner.value) {
      await adminApi.updateBanner(editingBanner.value.id, payload);
    } else {
      await adminApi.createBanner(payload);
    }
    bannerModalOpen.value = false;
    await fetchBanners();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    saving.value = false;
  }
}

function confirmDeleteBanner(b: Banner) {
  bannerToDelete.value = b;
  confirmDeleteOpen.value = true;
}

async function executeDeleteBanner() {
  const b = bannerToDelete.value;
  confirmDeleteOpen.value = false;
  bannerToDelete.value = null;
  if (!b) return;
  try {
    await adminApi.deleteBanner(b.id);
    await fetchBanners();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

async function fetchBanners() {
  loading.value = true;
  error.value = "";
  try {
    banners.value = await adminApi.getBanners();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load";
  } finally {
    loading.value = false;
  }
}

onMounted(fetchBanners);
</script>
