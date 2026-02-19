<template>
  <div class="w-full max-w-md">
    <h1 class="font-display text-2xl font-bold text-center mb-8">{{ $t('resetPassword.title') }}</h1>
    <form
      @submit.prevent="handleSubmit"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm"
    >
      <div class="mb-4">
        <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('resetPassword.newPassword') }}</label>
        <input
          v-model="password"
          type="password"
          required
          minlength="8"
          class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        <p class="text-slate-500 text-xs mt-1">{{ $t('auth.atLeast8Chars') }}</p>
      </div>
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('resetPassword.confirmPassword') }}</label>
        <input
          v-model="confirmPassword"
          type="password"
          required
          minlength="8"
          class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>
      <p v-if="error" class="text-red-600 text-sm mb-4">{{ error }}</p>
      <p v-if="success" class="text-green-600 text-sm mb-4">{{ $t('resetPassword.success') }}</p>
      <button
        type="submit"
        :disabled="loading || success"
        class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
      >
        {{ loading ? $t('resetPassword.updating') : $t('resetPassword.updatePassword') }}
      </button>
      <p class="mt-4 text-center text-slate-600 text-sm">
        <router-link to="/auth/login" class="text-primary-600 hover:underline">{{ $t('auth.backToLogin') }}</router-link>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { authService } from "@/services/auth.service";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const token = computed(() => (route.query.token as string) ?? "");

const password = ref("");
const confirmPassword = ref("");
const error = ref("");
const success = ref(false);
const loading = ref(false);

async function handleSubmit() {
  if (!token.value) {
    error.value = t("resetPassword.invalidToken");
    return;
  }
  if (password.value !== confirmPassword.value) {
    error.value = t("resetPassword.passwordsDontMatch");
    return;
  }
  error.value = "";
  loading.value = true;
  try {
    await authService.resetPassword(token.value, password.value);
    success.value = true;
    setTimeout(() => router.push("/auth/login"), 2000);
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("resetPassword.failed");
  } finally {
    loading.value = false;
  }
}
</script>
