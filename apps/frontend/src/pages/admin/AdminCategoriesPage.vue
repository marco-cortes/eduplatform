<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.categories') }}
          </h1>
          <p class="mt-0.5 text-sm text-slate-500">{{ categories.length }} {{ $t('admin.categories').toLowerCase() }}</p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        @click="openCategoryModal()"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('admin.addCategory') }}
      </button>
    </header>

    <div v-if="loading" class="rounded-xl border-2 border-slate-200 bg-white p-8">
      <div class="space-y-4">
        <div v-for="i in 4" :key="i" class="h-14 rounded-lg bg-slate-100 animate-pulse" />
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
        v-for="cat in categories"
        :key="cat.id"
        class="rounded-xl border-2 border-slate-200 bg-white overflow-hidden"
      >
        <div class="flex items-center justify-between gap-4 px-6 py-4 bg-slate-50/50 border-b border-slate-200">
          <div class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600 font-semibold text-sm">
              {{ cat.name.charAt(0).toUpperCase() }}
            </span>
            <div>
              <p class="font-semibold text-slate-900">{{ cat.name }}</p>
              <p class="text-sm text-slate-500">{{ cat.slug }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-700"
              @click="openSubcategoryModal(cat)"
              :aria-label="$t('admin.addSubcategory')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              type="button"
              class="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-700"
              @click="openCategoryModal(cat)"
              :aria-label="$t('admin.editCategory')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              type="button"
              class="p-2 rounded-lg text-red-500 hover:bg-red-50"
              @click="confirmDeleteCategory(cat)"
              :aria-label="$t('admin.deleteCategory')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        <div class="divide-y divide-slate-100">
          <div
            v-for="sub in getSubcategories(cat.id)"
            :key="sub.id"
            class="flex items-center justify-between px-6 py-3 hover:bg-slate-50/50"
          >
            <div class="flex items-center gap-3 pl-8">
              <span class="text-slate-400">↳</span>
              <p class="font-medium text-slate-800">{{ sub.name }}</p>
              <p class="text-sm text-slate-400">{{ sub.slug }}</p>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="p-1.5 rounded text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                @click="openSubcategoryModal(cat, sub)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                type="button"
                class="p-1.5 rounded text-red-500 hover:bg-red-50"
                @click="confirmDeleteSubcategory(sub)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
          <div v-if="getSubcategories(cat.id).length === 0" class="px-6 py-4 pl-14 text-sm text-slate-500">
            {{ $t('admin.noCategories') }} — {{ $t('admin.addSubcategory') }}
          </div>
        </div>
      </div>
      <div v-if="categories.length === 0" class="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
        <p class="text-slate-500">{{ $t('admin.noCategories') }}</p>
        <button
          type="button"
          class="mt-4 text-primary-600 hover:text-primary-700 font-medium"
          @click="openCategoryModal()"
        >
          {{ $t('admin.addCategory') }}
        </button>
      </div>
    </div>

    <!-- Category Modal -->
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
          v-if="categoryModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="categoryModalOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="text-lg font-semibold text-slate-900">
                {{ editingCategory ? $t('admin.editCategory') : $t('admin.addCategory') }}
              </h3>
            </div>
            <form @submit.prevent="saveCategory" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.categoriesName') }}</label>
                  <input
                    v-model="categoryForm.name"
                    type="text"
                    required
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.categoriesSlug') }} (a-z, 0-9, -)</label>
                  <input
                    v-model="categoryForm.slug"
                    type="text"
                    required
                    pattern="[a-z0-9-]+"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                <button type="button" class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" @click="categoryModalOpen = false">
                  {{ $t('common.cancel') }}
                </button>
                <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700" :disabled="saving">
                  {{ saving ? $t('common.loading') : $t('common.save') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Subcategory Modal -->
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
          v-if="subcategoryModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="subcategoryModalOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="text-lg font-semibold text-slate-900">
                {{ editingSubcategory ? $t('admin.editSubcategory') : $t('admin.addSubcategory') }}
              </h3>
            </div>
            <form @submit.prevent="saveSubcategory" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
                <div v-if="!editingSubcategory">
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.category') }}</label>
                  <select v-model="subcategoryForm.categoryId" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                    <option value="">{{ $t('course.selectCategory') }}</option>
                    <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.categoriesName') }}</label>
                  <input
                    v-model="subcategoryForm.name"
                    type="text"
                    required
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.categoriesSlug') }}</label>
                  <input
                    v-model="subcategoryForm.slug"
                    type="text"
                    required
                    pattern="[a-z0-9-]+"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                <button type="button" class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" @click="subcategoryModalOpen = false">
                  {{ $t('common.cancel') }}
                </button>
                <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700" :disabled="saving">
                  {{ saving ? $t('common.loading') : $t('common.save') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <ConfirmDialog
      :open="confirmDeleteCategoryOpen"
      :title="$t('admin.confirmDeleteCategory')"
      message=""
      :confirm-label="$t('common.delete')"
      variant="danger"
      @confirm="executeDeleteCategory"
      @cancel="confirmDeleteCategoryOpen = false"
    />
    <ConfirmDialog
      :open="confirmDeleteSubcategoryOpen"
      :title="$t('admin.confirmDeleteSubcategory')"
      message=""
      :confirm-label="$t('common.delete')"
      variant="danger"
      @confirm="executeDeleteSubcategory"
      @cancel="confirmDeleteSubcategoryOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { adminApi, type Category, type Subcategory } from "@/services/admin.service";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const { t: $t } = useI18n();

const categories = ref<Category[]>([]);
const subcategories = ref<Subcategory[]>([]);
const loading = ref(true);
const error = ref("");
const saving = ref(false);

const categoryModalOpen = ref(false);
const subcategoryModalOpen = ref(false);
useBodyScrollLock(computed(() => categoryModalOpen.value || subcategoryModalOpen.value));
const editingCategory = ref<Category | null>(null);
const editingSubcategory = ref<Subcategory | null>(null);
const parentCategoryForSub = ref<Category | null>(null);

const categoryForm = ref({ name: "", slug: "" });
const subcategoryForm = ref({ categoryId: "", name: "", slug: "" });

const confirmDeleteCategoryOpen = ref(false);
const confirmDeleteSubcategoryOpen = ref(false);
const categoryToDelete = ref<Category | null>(null);
const subcategoryToDelete = ref<Subcategory | null>(null);

function getSubcategories(categoryId: string) {
  return subcategories.value.filter((s) => s.categoryId === categoryId);
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function openCategoryModal(cat?: Category) {
  editingCategory.value = cat ?? null;
  categoryForm.value = cat ? { name: cat.name, slug: cat.slug } : { name: "", slug: "" };
  categoryModalOpen.value = true;
}

function openSubcategoryModal(cat: Category, sub?: Subcategory) {
  parentCategoryForSub.value = cat;
  editingSubcategory.value = sub ?? null;
  subcategoryForm.value = sub
    ? { categoryId: sub.categoryId, name: sub.name, slug: sub.slug }
    : { categoryId: cat.id, name: "", slug: "" };
  subcategoryModalOpen.value = true;
}

async function saveCategory() {
  saving.value = true;
  error.value = "";
  try {
    if (editingCategory.value) {
      await adminApi.updateCategory(editingCategory.value.id, categoryForm.value);
    } else {
      await adminApi.createCategory({
        name: categoryForm.value.name,
        slug: slugify(categoryForm.value.slug) || categoryForm.value.slug,
      });
    }
    categoryModalOpen.value = false;
    await fetchData();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    saving.value = false;
  }
}

async function saveSubcategory() {
  saving.value = true;
  error.value = "";
  try {
    if (editingSubcategory.value) {
      await adminApi.updateSubcategory(editingSubcategory.value.id, {
        name: subcategoryForm.value.name,
        slug: slugify(subcategoryForm.value.slug) || subcategoryForm.value.slug,
      });
    } else {
      await adminApi.createSubcategory({
        categoryId: subcategoryForm.value.categoryId,
        name: subcategoryForm.value.name,
        slug: slugify(subcategoryForm.value.slug) || subcategoryForm.value.slug,
      });
    }
    subcategoryModalOpen.value = false;
    await fetchData();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    saving.value = false;
  }
}

function confirmDeleteCategory(cat: Category) {
  categoryToDelete.value = cat;
  confirmDeleteCategoryOpen.value = true;
}

async function executeDeleteCategory() {
  const cat = categoryToDelete.value;
  confirmDeleteCategoryOpen.value = false;
  categoryToDelete.value = null;
  if (!cat) return;
  try {
    await adminApi.deleteCategory(cat.id);
    await fetchData();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

function confirmDeleteSubcategory(sub: Subcategory) {
  subcategoryToDelete.value = sub;
  confirmDeleteSubcategoryOpen.value = true;
}

async function executeDeleteSubcategory() {
  const sub = subcategoryToDelete.value;
  confirmDeleteSubcategoryOpen.value = false;
  subcategoryToDelete.value = null;
  if (!sub) return;
  try {
    await adminApi.deleteSubcategory(sub.id);
    await fetchData();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

async function fetchData() {
  loading.value = true;
  error.value = "";
  try {
    const data = await adminApi.getCategories();
    categories.value = data.categories;
    subcategories.value = data.subcategories;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load";
  } finally {
    loading.value = false;
  }
}

onMounted(fetchData);
</script>
