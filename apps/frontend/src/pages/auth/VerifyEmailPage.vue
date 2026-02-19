<template>
  <div class="w-full max-w-md">
    <div
      v-if="loading"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center"
    >
      <p class="text-slate-600">{{ $t('verifyEmail.verifying') }}</p>
    </div>
    <div
      v-else-if="success"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center"
    >
      <h1 class="font-display text-2xl font-bold text-green-600 mb-4">{{ $t('verifyEmail.success') }}</h1>
      <p class="text-slate-600 mb-6">{{ $t('verifyEmail.successMessage') }}</p>
      <router-link
        to="/auth/login"
        class="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
      >
        {{ $t('auth.logIn') }}
      </router-link>
    </div>
    <div
      v-else
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center"
    >
      <h1 class="font-display text-2xl font-bold text-red-600 mb-4">{{ $t('verifyEmail.failed') }}</h1>
      <p class="text-slate-600 mb-6">{{ error }}</p>
      <router-link
        to="/auth/login"
        class="inline-block text-primary-600 hover:underline font-medium"
      >
        {{ $t('auth.backToLogin') }}
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { authService } from "@/services/auth.service";

const route = useRoute();
const { t } = useI18n();
const token = computed(() => (route.query.token as string) ?? "");

const loading = ref(true);
const success = ref(false);
const error = ref(t("verifyEmail.invalidLink"));

onMounted(async () => {
  if (!token.value) {
    loading.value = false;
    return;
  }
  try {
    await authService.verifyEmail(token.value);
    success.value = true;
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("verifyEmail.failed");
  } finally {
    loading.value = false;
  }
});
</script>
