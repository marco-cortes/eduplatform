import { api } from "./api";

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

export type AuthResponse = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type Profile = {
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  headline: string | null;
  websiteUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  youtubeUrl: string | null;
  expertise?: string | null;
  experienceYears?: number | null;
  languagesSpoken?: string | null;
  phone?: string | null;
};

export type ProfileUpdate = Partial<Profile>;

export type AccountInfo = {
  hasPassword: boolean;
  oauthProvider: string | null;
  email: string;
  timezone?: string;
  profile: Profile | null;
};

export const authService = {
  async register(email: string, password: string, displayName?: string) {
    const res = await api.post<ApiResponse<{ success: boolean; message: string }>>("/auth/register", {
      email,
      password,
      displayName,
    });
    return res.data;
  },

  async resendVerificationByEmail(email: string) {
    await api.post("/auth/verify-email/resend-by-email", { email });
  },

  async login(email: string, password: string) {
    const res = await api.post<ApiResponse<AuthResponse | { requiresMfa: true; tempToken: string; userId: string }>>(
      "/auth/login",
      { email, password }
    );
    return res.data;
  },

  async loginMfa(tempToken: string, code: string) {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/login/mfa", {
      tempToken,
      code,
    });
    return res.data;
  },

  async refresh(refreshToken: string) {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/refresh", {
      refreshToken,
    });
    return res.data;
  },

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken }).catch(() => {});
    }
  },

  async forgotPassword(email: string) {
    await api.post("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string) {
    await api.post("/auth/reset-password", { token, password });
  },

  async verifyEmail(token: string) {
    await api.post("/auth/verify-email", { token });
  },

  async getAccountInfo(): Promise<AccountInfo> {
    const res = await api.get<ApiResponse<AccountInfo>>("/auth/account-info");
    return (res as ApiResponse<AccountInfo>).data;
  },

  async updateProfile(data: ProfileUpdate): Promise<Profile> {
    const res = await api.patch<ApiResponse<Profile>>("/auth/profile", data);
    return (res as ApiResponse<Profile>).data;
  },

  async changePassword(newPassword: string, currentPassword?: string) {
    await api.post("/auth/change-password", {
      newPassword,
      ...(currentPassword && { currentPassword }),
    });
  },

  async resendVerificationEmail() {
    await api.post("/auth/verify-email/resend");
  },

  async listSessions(): Promise<Session[]> {
    const res = await api.get<ApiResponse<{ sessions: Session[] }>>("/auth/sessions");
    return (res as ApiResponse<{ sessions: Session[] }>).data.sessions;
  },

  async revokeSession(sessionId: string) {
    await api.delete(`/auth/sessions/${sessionId}`);
  },

  async revokeAllSessions() {
    await api.delete("/auth/sessions");
  },

  async getMfaStatus(): Promise<boolean> {
    const res = await api.get<ApiResponse<{ mfaEnabled: boolean }>>("/auth/mfa/status");
    return (res as ApiResponse<{ mfaEnabled: boolean }>).data.mfaEnabled;
  },

  async setupMfa() {
    const res = await api.post<ApiResponse<{ secret: string; otpauth: string; backupCodes: string[] }>>("/auth/mfa/setup");
    return res.data;
  },

  async verifyMfaSetup(code: string) {
    await api.post("/auth/mfa/verify", { code });
  },

  async disableMfa(password: string) {
    await api.post("/auth/mfa/disable", { currentPassword: password });
  },

  getOAuthUrl(provider: "google" | "facebook"): string {
    const apiUrl =
      import.meta.env.VITE_API_URL ??
      (import.meta.env.VITE_API_BASE?.startsWith("http")
        ? new URL(import.meta.env.VITE_API_BASE).origin
        : typeof window !== "undefined"
          ? window.location.origin
          : "");
    return `${apiUrl}/api/auth/oauth/${provider}`;
  },
};

export type Session = {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
};
