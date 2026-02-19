<template>
  <div class="min-h-screen bg-white">
    <header class="border-b border-slate-200 py-4">
      <div class="max-w-3xl mx-auto px-4">
        <router-link to="/" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
          ← {{ $t('admin.viewSite') || 'Back to site' }}
        </router-link>
      </div>
    </header>
    <main class="max-w-3xl mx-auto px-4 py-8">
      <div v-if="loading" class="animate-pulse space-y-4">
        <div class="h-8 w-2/3 bg-slate-200 rounded" />
        <div class="h-4 w-full bg-slate-100 rounded" />
        <div class="h-4 w-full bg-slate-100 rounded" />
        <div class="h-4 w-3/4 bg-slate-100 rounded" />
      </div>
      <div v-else-if="error" class="text-center py-12 text-slate-500">
        {{ error }}
      </div>
      <article v-else-if="page" class="prose prose-slate max-w-none">
        <h1 class="text-3xl font-bold text-slate-900">{{ page.title }}</h1>
        <div class="cms-content mt-6" v-html="page.content" />
      </article>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useRoute } from "vue-router";

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

const route = useRoute();
const page = ref<{ title: string; content: string } | null>(null);
const loading = ref(true);
const error = ref("");

async function fetchPage() {
  const slug = (route.params.slug as string) || "";
  if (!slug) {
    loading.value = false;
    error.value = "Page not found";
    return;
  }
  loading.value = true;
  error.value = "";
  try {
    const res = await fetch(`${API_BASE}/pages/${encodeURIComponent(slug)}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message ?? "Page not found");
    }
    page.value = (data as { data?: { title: string; content: string } }).data ?? data;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Page not found";
    page.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(fetchPage);
watch(() => route.params.slug, fetchPage);
</script>

<style scoped>
.cms-content :deep(h1) { @apply text-2xl font-bold mt-8 mb-4; }
.cms-content :deep(h2) { @apply text-xl font-semibold mt-6 mb-3; }
.cms-content :deep(h3) { @apply text-lg font-medium mt-4 mb-2; }
.cms-content :deep(p) { @apply mb-4 text-slate-700 leading-relaxed; }
.cms-content :deep(a) { @apply text-primary-600 hover:underline; }
.cms-content :deep(ul) { @apply list-disc pl-6 mb-4; }
.cms-content :deep(ol) { @apply list-decimal pl-6 mb-4; }
.cms-content :deep(li) { @apply mb-1; }
</style>
