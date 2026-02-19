<template>
  <div class="max-w-2xl mx-auto text-center py-16">
    <div v-if="confirming" class="text-slate-600">{{ $t('common.loading') }}</div>
    <template v-else>
    <div class="rounded-full w-20 h-20 bg-emerald-100 flex items-center justify-center mx-auto">
      <svg class="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <h1 class="mt-6 font-display text-2xl font-bold text-slate-900">{{ $t('checkout.successTitle') }}</h1>
    <p class="mt-2 text-slate-600">{{ $t('checkout.successMessage') }}</p>
    <div class="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
      <router-link
        :to="{ name: 'my-courses' }"
        class="inline-flex justify-center items-center px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700"
      >
        {{ $t('myCourses.title') }}
      </router-link>
      <router-link
        to="/courses"
        class="inline-flex justify-center items-center px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50"
      >
        {{ $t('discovery.browseCourses') }}
      </router-link>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { enrollmentService } from "@/services/enrollment.service";

const route = useRoute();
const confirming = ref(true);

onMounted(async () => {
  const sessionId = route.query.session_id as string | undefined;
  if (sessionId) {
    try {
      await enrollmentService.confirmSession(sessionId);
    } catch {
      // Ignore - enrollment may already exist from webhook
    }
  }
  confirming.value = false;
});
</script>
