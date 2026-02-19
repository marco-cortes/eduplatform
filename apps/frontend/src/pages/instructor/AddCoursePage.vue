<template>
  <div class="max-w-2xl mx-auto">
    <router-link
      to="/instructor"
      class="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 text-sm font-medium transition-colors"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      {{ $t('course.myCourses') }}
    </router-link>

    <div class="mb-8">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">
        {{ $t('course.addCourse') }}
      </h1>
      <p class="mt-2 text-slate-600">
        {{ $t('course.addNewSubtitle') || 'Empieza con un título y descripción. Luego podrás añadir contenido, precio y más.' }}
      </p>
    </div>

    <form
      @submit.prevent="handleSubmit"
      class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('course.title') }} *</label>
        <input
          v-model="title"
          type="text"
          required
          maxlength="200"
          class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-shadow"
          :placeholder="$t('course.titlePlaceholder')"
        />
        <p class="mt-1 text-xs text-slate-500">{{ title.length }}/200</p>
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('course.description') }} *</label>
        <textarea
          v-model="description"
          required
          rows="5"
          maxlength="10000"
          class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-shadow resize-y min-h-[120px]"
          :placeholder="$t('course.descriptionPlaceholder')"
        />
        <p class="mt-1 text-xs text-slate-500">{{ description.length }}/10 000</p>
      </div>
      <p v-if="error" class="text-red-600 text-sm flex items-center gap-2">
        <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        {{ error }}
      </p>
      <div class="flex flex-col-reverse sm:flex-row gap-3 pt-2">
        <router-link
          to="/instructor"
          class="flex-1 sm:flex-initial px-6 py-3 border border-slate-300 rounded-xl font-medium text-slate-700 hover:bg-slate-50 text-center transition-colors"
        >
          {{ $t('common.cancel') }}
        </router-link>
        <button
          type="submit"
          :disabled="loading"
          class="flex-1 sm:flex-initial px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
        >
          <svg v-if="loading" class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          {{ loading ? $t('common.loading') : $t('course.createAndEdit') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { courseService } from "@/services/course.service";

const router = useRouter();
const title = ref("");
const description = ref("");
const error = ref("");
const loading = ref(false);

async function handleSubmit() {
  error.value = "";
  loading.value = true;
  try {
    const course = await courseService.createCourse({
      title: title.value.trim(),
      description: description.value.trim(),
      price: 0,
    });
    router.push(`/instructor/courses/${course.id}/edit`);
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to create course";
  } finally {
    loading.value = false;
  }
}
</script>
