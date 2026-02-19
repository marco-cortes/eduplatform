<template>
  <div class="w-full max-w-md px-2 sm:px-0">
    <h1 class="font-display text-xl sm:text-2xl font-bold text-center mb-6 sm:mb-8">{{ $t('auth.logIn') }}</h1>

    <!-- MFA step -->
    <div v-if="mfaStep" class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
      <p class="text-slate-600 text-center mb-4">{{ $t('auth.mfaPrompt') }}</p>
      <form @submit.prevent="handleMfaSubmit">
        <div class="mb-6">
          <input
            v-model="mfaCode"
            type="text"
            inputmode="numeric"
            maxlength="6"
            pattern="[0-9]*"
            placeholder="000000"
            class="w-full px-4 py-3 text-center text-xl tracking-widest border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <p v-if="error" class="text-red-600 text-sm mb-4">{{ error }}</p>
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
        >
          {{ loading ? $t('auth.verifying') : $t('common.verify') }}
        </button>
        <button
          type="button"
          @click="mfaStep = false; mfaCode = ''; error = ''"
          class="w-full mt-3 text-slate-600 hover:text-slate-800 text-sm"
        >
          {{ $t('common.back') }}
        </button>
      </form>
    </div>

    <!-- Email/password step -->
    <div v-else class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
      <p v-if="route.query.error === 'oauth_config'" class="text-amber-600 text-sm mb-4">
        {{ $t('auth.oauthNotConfigured') }}
      </p>
      <p v-else-if="route.query.error === 'oauth_failed'" class="text-red-600 text-sm mb-4">
        {{ $t('auth.oauthFailed') }}
      </p>
      <form @submit.prevent="handleSubmit">
        <div class="mb-4">
          <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('auth.email') }}</label>
          <input
            v-model="email"
            type="email"
            required
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div class="mb-6">
          <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('auth.password') }}</label>
          <input
            v-model="password"
            type="password"
            required
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <p class="mb-4">
          <router-link to="/auth/forgot-password" class="text-primary-600 hover:underline text-sm">
            {{ $t('auth.forgotPassword') }}
          </router-link>
        </p>
        <div v-if="emailVerificationRequired" class="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p class="text-amber-800 text-sm mb-3">{{ error }}</p>
          <button
            type="button"
            @click="handleResendVerification"
            :disabled="resendLoading"
            class="text-sm font-medium text-amber-700 hover:text-amber-800 underline disabled:opacity-50"
          >
            {{ resendLoading ? $t('auth.sending') : $t('auth.resendVerification') }}
          </button>
          <p v-if="resendSuccess" class="text-green-600 text-sm mt-2">{{ $t('auth.emailSent') }}</p>
        </div>
        <p v-else-if="error" class="text-red-600 text-sm mb-4">{{ error }}</p>
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
        >
          {{ loading ? $t('auth.loggingIn') : $t('auth.logIn') }}
        </button>

        <div class="relative my-6">
          <div class="absolute inset-0 flex items-center" aria-hidden="true">
            <div class="w-full border-t border-slate-200" />
          </div>
          <div class="relative flex justify-center">
            <span class="bg-white px-3 text-sm text-slate-500">{{ $t('auth.orContinueWith') }}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            :href="authService.getOAuthUrl('google')"
            class="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </a>
          <a
            :href="authService.getOAuthUrl('facebook')"
            class="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook
          </a>
        </div>
      </form>
      <p class="mt-4 text-center text-slate-600 text-sm">
        {{ $t('auth.dontHaveAccount') }}
        <router-link to="/auth/register" class="text-primary-600 hover:underline">{{ $t('nav.signUp') }}</router-link>
      </p>
      <p class="mt-2 text-center text-slate-500 text-sm">
        <router-link to="/auth/register-instructor" class="text-primary-600 hover:underline">
          {{ $t('instructor.registerAsInstructor') }}
        </router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/auth";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/api";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthStore();

const email = ref("");
const password = ref("");
const mfaCode = ref("");
const mfaTempToken = ref("");
const mfaStep = ref(false);
const emailVerificationRequired = ref(false);
const resendSuccess = ref(false);
const resendLoading = ref(false);
const error = ref("");
const loading = ref(false);

async function handleSubmit() {
  error.value = "";
  emailVerificationRequired.value = false;
  loading.value = true;
  try {
    const result = await authStore.login(email.value, password.value);
    if (result && typeof result === "object" && "requiresMfa" in result && result.requiresMfa) {
      mfaTempToken.value = result.tempToken;
      mfaStep.value = true;
    } else {
      const redirect =
        authStore.user?.role === "admin"
          ? "/admin"
          : ((route.query.redirect as string) || "/");
      router.push(redirect);
    }
  } catch (e) {
    if (e instanceof ApiError && e.code === "EMAIL_VERIFICATION_REQUIRED") {
      emailVerificationRequired.value = true;
      error.value = e.message;
    } else if (e instanceof ApiError && e.code === "AUTHORIZATION_PENDING") {
      router.replace({ name: "instructor-pending" });
    } else {
      error.value = e instanceof Error ? e.message : t("auth.loginFailed");
    }
  } finally {
    loading.value = false;
  }
}

async function handleResendVerification() {
  resendSuccess.value = false;
  resendLoading.value = true;
  error.value = "";
  try {
    await authService.resendVerificationByEmail(email.value);
    resendSuccess.value = true;
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("auth.resendFailed");
  } finally {
    resendLoading.value = false;
  }
}

async function handleMfaSubmit() {
  error.value = "";
  loading.value = true;
  try {
    await authStore.loginMfa(mfaTempToken.value, mfaCode.value);
    const redirect =
      authStore.user?.role === "admin"
        ? "/admin"
        : ((route.query.redirect as string) || "/");
    router.push(redirect);
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("auth.invalidCode");
  } finally {
    loading.value = false;
  }
}
</script>
