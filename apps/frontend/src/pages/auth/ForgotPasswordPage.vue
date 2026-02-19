<template>
  <div class="w-full max-w-md">
    <h1 class="font-display text-2xl font-bold text-center mb-2">{{ $t('forgotPassword.title') }}</h1>
    <p class="text-slate-600 text-center mb-8 text-sm">
      {{ $t('forgotPassword.description') }}
    </p>
    <form
      @submit.prevent="handleSubmit"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm"
    >
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('auth.email') }}</label>
        <input
          v-model="email"
          type="email"
          required
          class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>
      <p v-if="error" class="text-red-600 text-sm mb-4">{{ error }}</p>
      <p v-if="success" class="text-green-600 text-sm mb-4">
        {{ $t('forgotPassword.checkEmail') }}
      </p>
      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
      >
        {{ loading ? $t('forgotPassword.sending') : $t('forgotPassword.sendLink') }}
      </button>
      <p class="mt-4 text-center text-slate-600 text-sm">
        <router-link to="/auth/login" class="text-primary-600 hover:underline">{{ $t('auth.backToLogin') }}</router-link>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { authService } from "@/services/auth.service";

const { t } = useI18n();
const email = ref("");
const error = ref("");
const success = ref(false);
const loading = ref(false);

async function handleSubmit() {
  error.value = "";
  success.value = false;
  loading.value = true;
  try {
    await authService.forgotPassword(email.value);
    success.value = true;
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("forgotPassword.failed");
  } finally {
    loading.value = false;
  }
}
</script>
