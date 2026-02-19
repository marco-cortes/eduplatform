<template>
  <div class="w-full max-w-md text-center">
    <div v-if="loading" class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
      <p class="text-slate-600">{{ $t('oauth.signingIn') }}</p>
    </div>
    <div v-else-if="error" class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
      <h1 class="font-display text-2xl font-bold text-red-600 mb-4">{{ $t('oauth.loginFailed') }}</h1>
      <p class="text-slate-600 mb-6">{{ error }}</p>
      <router-link to="/auth/login" class="text-primary-600 hover:underline">{{ $t('auth.backToLogin') }}</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/auth";
import { authService } from "@/services/auth.service";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const authStore = useAuthStore();

const loading = ref(true);
const error = ref("");

const refreshTokenFromUrl = computed(() => route.query.refreshToken as string);

onMounted(async () => {
  const rt = refreshTokenFromUrl.value;

  if (!rt) {
    error.value = t("oauth.missingData");
    loading.value = false;
    return;
  }

  try {
    const data = await authService.refresh(rt);
    authStore.setAuth(data);
  } catch {
    error.value = "Failed to complete sign in";
  } finally {
    loading.value = false;
  }

  if (!error.value) {
    const redirect =
      authStore.user?.role === "admin"
        ? "/admin"
        : ((route.query.redirect as string) || "/");
    router.replace(redirect);
  }
});
</script>
