import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { authService, type AuthUser, type AuthResponse } from "@/services/auth.service";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<AuthUser | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);
  const initialized = ref(false);

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);

  function setAuth(data: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }) {
    user.value = data.user;
    accessToken.value = data.accessToken;
    refreshToken.value = data.refreshToken;
    localStorage.setItem("access_token", data.accessToken);
    localStorage.setItem("refresh_token", data.refreshToken);
  }

  function clearAuth() {
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  }

  async function initialize() {
    if (initialized.value) return;

    const token = localStorage.getItem("access_token");
    const refToken = localStorage.getItem("refresh_token");

    if (!token || !refToken) {
      initialized.value = true;
      return;
    }

    try {
      const data = await authService.refresh(refToken);
      setAuth(data);
    } catch {
      clearAuth();
    } finally {
      initialized.value = true;
    }
  }

  async function login(email: string, password: string) {
    const data = await authService.login(email, password);
    if ("requiresMfa" in data && data.requiresMfa) {
      return { requiresMfa: true, tempToken: data.tempToken, userId: data.userId };
    }
    setAuth(data as AuthResponse);
    return data as AuthResponse;
  }

  async function loginMfa(tempToken: string, code: string) {
    const data = await authService.loginMfa(tempToken, code);
    setAuth(data);
    return data;
  }

  async function register(email: string, password: string, displayName?: string) {
    return authService.register(email, password, displayName);
  }

  async function logout() {
    const refToken = refreshToken.value;
    clearAuth();
    if (refToken) {
      await authService.logout(refToken);
    }
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    initialized,
    setAuth,
    clearAuth,
    initialize,
    login,
    loginMfa,
    register,
    logout,
  };
});
