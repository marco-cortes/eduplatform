<template>
  <div class="space-y-8">
    <div>
      <h1 class="font-display text-xl sm:text-2xl font-bold text-slate-900">{{ $t('account.settings') }}</h1>
      <p class="text-slate-600 mt-1 text-sm sm:text-base">{{ $t('account.manageProfile') }}</p>
    </div>

    <!-- Profile -->
    <section class="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm">
      <h2 class="font-semibold text-lg text-slate-900 mb-4">{{ $t('account.profile') }}</h2>
      <div v-if="accountInfoLoading" class="text-slate-600">{{ $t('common.loading') }}</div>
      <form v-else @submit.prevent="handleUpdateProfile" class="space-y-4 w-full">
        <div class="flex flex-col sm:flex-row gap-6">
          <div class="flex-shrink-0 flex justify-center sm:justify-start">
            <div class="relative w-28 h-28 sm:w-36 sm:h-36">
              <div class="w-full h-full rounded-full bg-slate-200 overflow-hidden flex items-center justify-center">
                <div
                  v-if="avatarUploading"
                  class="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full z-10"
                >
                  <svg class="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <img
                  v-if="profileForm.avatarUrl"
                  :src="profileForm.avatarUrl"
                  alt="Avatar"
                  class="w-full h-full object-cover"
                  @error="profileForm.avatarUrl = ''"
                />
                <span v-else class="text-3xl sm:text-4xl font-bold text-slate-400">
                  {{ (profileForm.displayName || accountInfo?.email || '?')[0].toUpperCase() }}
                </span>
              </div>
              <button
                type="button"
                @click="showAvatarDialog = true"
                class="absolute -bottom-0.5 -right-0.5 w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-md hover:bg-primary-700 transition-colors ring-2 ring-white shrink-0"
                :title="$t('account.editPhoto')"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </div>
            <p v-if="avatarUploadError" class="text-red-600 text-xs mt-1">{{ avatarUploadError }}</p>
          </div>

          <!-- Avatar upload dialog -->
          <Teleport to="body">
            <Transition
              enter-active-class="transition ease-out duration-200"
              enter-from-class="opacity-0"
              enter-to-class="opacity-100"
              leave-active-class="transition ease-in duration-150"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div
                v-if="showAvatarDialog"
                class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
                @click.self="showAvatarDialog = false"
              >
                <div class="absolute inset-0 bg-black/50" aria-hidden="true" />
              <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
                <div class="shrink-0 px-6 pt-6">
                  <h3 class="font-semibold text-lg text-slate-900">{{ $t('account.changePhoto') }}</h3>
                </div>
                <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
                  <div
                    :class="[
                      'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
                      isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                    ]"
                    @click="avatarInputRef?.click()"
                    @dragenter.prevent="isDragging = true"
                    @dragleave.prevent="isDragging = false"
                    @dragover.prevent
                    @drop.prevent="handleAvatarDrop"
                  >
                    <input
                      ref="avatarInputRef"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      class="hidden"
                      @change="handleAvatarSelect"
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-slate-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p class="text-slate-600 font-medium">{{ $t('account.dropImage') }}</p>
                    <p class="text-slate-500 text-sm mt-1">{{ $t('account.orClickToBrowse') }}</p>
                    <p class="text-slate-400 text-xs mt-2">{{ $t('account.avatarFormats') }}</p>
                  </div>
                </div>
                <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                  <button
                    type="button"
                    @click="showAvatarDialog = false"
                    class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
                  >
                    {{ $t('common.cancel') }}
                  </button>
                </div>
              </div>
              </div>
            </Transition>
          </Teleport>
          <div class="flex-1 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.displayName') }} <span class="text-red-500">*</span></label>
              <input
                v-model="profileForm.displayName"
                type="text"
                required
                maxlength="100"
                :placeholder="$t('auth.yourName')"
                class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('auth.email') }} <span class="text-red-500">*</span></label>
              <p class="px-4 py-2 bg-slate-50 rounded-lg text-slate-600">{{ accountInfo?.email }}</p>
              <p class="text-xs text-slate-500 mt-1">{{ $t('account.emailCannotChange') }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.headline') }}</label>
              <input
                v-model="profileForm.headline"
                type="text"
                maxlength="120"
                :placeholder="$t('account.headlinePlaceholder')"
                class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.bio') }}</label>
          <textarea
            v-model="profileForm.bio"
            rows="3"
            maxlength="1000"
            :placeholder="$t('account.bioPlaceholder')"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 resize-none"
          />
          <p class="text-xs text-slate-500 mt-1">{{ (profileForm.bio || '').length }}/1000</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.website') }}</label>
            <input
              v-model="profileForm.websiteUrl"
              type="url"
              placeholder="https://..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
            <input
              v-model="profileForm.linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Twitter / X</label>
            <input
              v-model="profileForm.twitterUrl"
              type="url"
              placeholder="https://x.com/..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">YouTube</label>
            <input
              v-model="profileForm.youtubeUrl"
              type="url"
              placeholder="https://youtube.com/@..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <!-- Instructor info (shown to instructors) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-6 mt-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.expertise') }}</label>
            <input
              v-model="profileForm.expertise"
              type="text"
              :placeholder="$t('instructor.expertisePlaceholder')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.experienceYears') }}</label>
            <input
              v-model.number="profileForm.experienceYears"
              type="number"
              min="0"
              max="99"
              placeholder="0"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.languagesSpoken') }}</label>
            <input
              v-model="profileForm.languagesSpoken"
              type="text"
              placeholder="e.g. Spanish, English"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.phone') }}</label>
            <input
              v-model="profileForm.phone"
              type="tel"
              placeholder="+34 600 000 000"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div class="flex justify-between items-start">
          <div class="flex items-center gap-4">
            <button
              type="submit"
              :disabled="profileForm.loading"
              class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              {{ profileForm.loading ? $t('account.saving') : $t('account.saveProfile') }}
            </button>
            <div>
              <p v-if="profileForm.error" class="text-red-600 text-sm">{{ profileForm.error }}</p>
              <p v-if="profileForm.success" class="text-green-600 text-sm">{{ $t('account.profileUpdated') }}</p>
            </div>
          </div>
          <div v-if="isInstructor">
            <router-link
            :to="{ name: 'instructor-profile', params: { instructorId: authStore.user?.id ?? '' } }"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary-600 text-primary-600 font-medium hover:bg-primary-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {{ $t('account.viewPublicProfile') }}
          </router-link>
          </div>
        </div>
      </form>
    </section>

    <!-- Password: Set (OAuth) or Change (email) -->
    <section class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      <h2 class="font-semibold text-lg text-slate-900 mb-4">
        {{ accountInfo?.hasPassword ? $t('account.changePassword') : $t('account.setPassword') }}
      </h2>
      <p v-if="!accountInfo?.hasPassword && accountInfo?.oauthProvider" class="text-slate-600 text-sm mb-4">
        {{ $t('account.signedUpWithOAuth', { provider: accountInfo.oauthProvider }) }}
      </p>
      <div v-if="accountInfoLoading" class="text-slate-600">{{ $t('common.loading') }}</div>
      <form v-else @submit.prevent="handleChangePassword" class="space-y-4 max-w-md">
        <div v-if="accountInfo?.hasPassword">
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.currentPassword') }}</label>
          <input
            v-model="changePassword.current"
            type="password"
            :required="accountInfo?.hasPassword"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">
            {{ accountInfo?.hasPassword ? $t('account.newPassword') : $t('auth.password') }}
          </label>
          <input
            v-model="changePassword.new"
            type="password"
            required
            minlength="8"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
          <p class="text-slate-500 text-xs mt-1">{{ $t('auth.atLeast8Chars') }}</p>
        </div>
        <div v-if="!accountInfo?.hasPassword">
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('account.confirmPassword') }}</label>
          <input
            v-model="changePassword.confirm"
            type="password"
            required
            minlength="8"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <p v-if="changePassword.error" class="text-red-600 text-sm">{{ changePassword.error }}</p>
        <p v-if="changePassword.success" class="text-green-600 text-sm">{{ $t('account.passwordSaved') }}</p>
        <button
          type="submit"
          :disabled="changePassword.loading"
          class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
        >
          {{ changePassword.loading ? $t('account.saving') : accountInfo?.hasPassword ? $t('account.updatePassword') : $t('account.setPasswordBtn') }}
        </button>
      </form>
    </section>

    <!-- MFA -->
    <section class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      <h2 class="font-semibold text-lg text-slate-900 mb-4">{{ $t('account.mfa') }}</h2>
      <div v-if="mfaStatus === 'unknown'" class="text-slate-600">{{ $t('common.loading') }}</div>
      <div v-else-if="mfaStatus === 'enabled'">
        <p v-if="accountInfo && !accountInfo.hasPassword" class="text-slate-600 mb-4">
          {{ $t('account.mfaEnabledSetPassword') }}
        </p>
        <template v-else-if="accountInfo?.hasPassword">
          <p class="text-slate-600 mb-4">{{ $t('account.mfaEnabledEnterPassword') }}</p>
          <form @submit.prevent="handleDisableMfa" class="flex gap-3 items-end max-w-md">
          <div class="flex-1">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('auth.password') }}</label>
            <input
              v-model="disableMfaPassword"
              type="password"
              required
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            :disabled="mfaLoading"
            class="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
          >
            {{ $t('account.disableMfa') }}
          </button>
        </form>
        <p v-if="mfaError" class="text-red-600 text-sm mt-2">{{ mfaError }}</p>
        </template>
        <p v-else-if="accountInfoLoading" class="text-slate-600">{{ $t('common.loading') }}</p>
      </div>
      <div v-else>
        <!-- Setup MFA flow -->
        <div v-if="!mfaSetup.step">
          <p class="text-slate-600 mb-4">{{ $t('account.mfaDescription') }}</p>
          <button
            @click="startMfaSetup"
            :disabled="mfaLoading"
            class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            {{ $t('account.enableMfa') }}
          </button>
        </div>
        <div v-else-if="mfaSetup.step === 'scan'" class="space-y-4">
          <p class="text-slate-600">{{ $t('account.scanQR') }}</p>
          <div class="bg-white p-4 inline-block rounded border border-slate-200">
            <img :src="mfaSetup.qrDataUrl" alt="MFA QR" class="w-48 h-48" />
          </div>
          <p class="text-sm text-slate-500">{{ $t('account.enterSecretManually') }} <code class="bg-slate-100 px-1 rounded">{{ mfaSetup.secret }}</code></p>
          <p class="text-slate-600">{{ $t('account.enterCodeToVerify') }}</p>
          <form @submit.prevent="verifyMfaSetup" class="flex gap-3 items-end">
            <div class="flex-1 max-w-xs">
              <input
                v-model="mfaSetup.code"
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="000000"
                class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <button
              type="submit"
              :disabled="mfaLoading"
              class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              {{ $t('common.verify') }}
            </button>
          </form>
          <button
            type="button"
            @click="cancelMfaSetup"
            class="text-slate-600 hover:text-slate-800 text-sm"
          >
            {{ $t('common.cancel') }}
          </button>
          <p v-if="mfaError" class="text-red-600 text-sm">{{ mfaError }}</p>
        </div>
      </div>
    </section>

    <!-- Active sessions -->
    <section class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      <h2 class="font-semibold text-lg text-slate-900 mb-4">{{ $t('account.activeSessions') }}</h2>
      <div v-if="sessionsLoading" class="text-slate-600">{{ $t('account.loadingSessions') }}</div>
      <div v-else-if="sessions.length === 0" class="text-slate-600">{{ $t('account.noSessions') }}</div>
      <ul v-else class="space-y-3">
        <li
          v-for="session in sessions"
          :key="session.id"
          class="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
        >
          <div>
            <p class="font-medium text-slate-900">{{ session.userAgent || $t('account.unknownDevice') }}</p>
            <p class="text-sm text-slate-500">{{ session.ipAddress || $t('account.unknownIP') }} · {{ formatDateTime(session.createdAt) }}</p>
          </div>
          <button
            v-if="!isCurrentSession(session)"
            @click="revokeSession(session.id)"
            :disabled="sessionsLoading"
            class="text-red-600 hover:text-red-700 text-sm font-medium"
          >
            {{ $t('account.revoke') }}
          </button>
        </li>
      </ul>
      <button
        v-if="sessions.length > 1"
        @click="revokeAllSessions"
        :disabled="sessionsLoading"
        class="mt-4 text-red-600 hover:text-red-700 text-sm font-medium"
      >
        {{ $t('account.revokeAll') }}
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import { authService, type Session, type AccountInfo, type Profile } from "@/services/auth.service";
import { mediaService } from "@/services/media.service";
import { formatDateTime } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const isInstructor = computed(() => {
  const role = authStore.user?.role;
  return role === "instructor" || role === "admin";
});

const accountInfo = ref<AccountInfo | null>(null);
const accountInfoLoading = ref(true);

const profileForm = reactive({
  displayName: "",
  bio: "",
  avatarUrl: "",
  headline: "",
  websiteUrl: "",
  linkedinUrl: "",
  twitterUrl: "",
  youtubeUrl: "",
  expertise: "",
  experienceYears: "" as string | number,
  languagesSpoken: "",
  phone: "",
  error: "",
  success: false,
  loading: false,
});

function resetProfileForm(p: Profile | null) {
  profileForm.displayName = p?.displayName ?? "";
  profileForm.bio = p?.bio ?? "";
  profileForm.avatarUrl = p?.avatarUrl ?? "";
  profileForm.headline = p?.headline ?? "";
  profileForm.websiteUrl = p?.websiteUrl ?? "";
  profileForm.linkedinUrl = p?.linkedinUrl ?? "";
  profileForm.twitterUrl = p?.twitterUrl ?? "";
  profileForm.youtubeUrl = p?.youtubeUrl ?? "";
  profileForm.expertise = p?.expertise ?? "";
  profileForm.experienceYears = p?.experienceYears ?? "";
  profileForm.languagesSpoken = p?.languagesSpoken ?? "";
  profileForm.phone = p?.phone ?? "";
}

const changePassword = reactive({
  current: "",
  new: "",
  confirm: "",
  error: "",
  success: false,
  loading: false,
});

const mfaStatus = ref<"unknown" | "enabled" | "disabled">("unknown");
const mfaLoading = ref(false);
const mfaError = ref("");
const disableMfaPassword = ref("");
const mfaSetup = reactive<{
  step: string | null;
  secret?: string;
  qrDataUrl?: string;
  code?: string;
}>({ step: null });

const sessions = ref<Session[]>([]);
const sessionsLoading = ref(false);

const avatarInputRef = ref<HTMLInputElement | null>(null);
const showAvatarDialog = ref(false);
useBodyScrollLock(showAvatarDialog);
const isDragging = ref(false);
const avatarUploadError = ref("");
const avatarUploading = ref(false);

async function handleChangePassword() {
  if (!accountInfo.value?.hasPassword && changePassword.new !== changePassword.confirm) {
    changePassword.error = "Passwords do not match";
    return;
  }
  changePassword.error = "";
  changePassword.success = false;
  changePassword.loading = true;
  try {
    await authService.changePassword(
      changePassword.new,
      accountInfo.value?.hasPassword ? changePassword.current : undefined
    );
    changePassword.success = true;
    changePassword.current = "";
    changePassword.new = "";
    changePassword.confirm = "";
    accountInfo.value = accountInfo.value
      ? { ...accountInfo.value, hasPassword: true }
      : null;
  } catch (e) {
    changePassword.error = e instanceof Error ? e.message : "Failed to save password";
  } finally {
    changePassword.loading = false;
  }
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

function validateAvatarFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return "Please use JPG, PNG or WebP format.";
  }
  if (file.size > MAX_SIZE) {
    return "File must be under 2MB.";
  }
  return null;
}

async function processAvatarFile(file: File) {
  avatarUploadError.value = "";
  avatarUploading.value = true;
  showAvatarDialog.value = false;
  isDragging.value = false;
  try {
    const { avatarUrl } = await mediaService.uploadAvatar(file);
    profileForm.avatarUrl = avatarUrl;
    await authService.updateProfile({ avatarUrl });
    if (accountInfo.value) {
      const p = accountInfo.value.profile ?? {
        displayName: null,
        bio: null,
        avatarUrl: null,
        headline: null,
        websiteUrl: null,
        linkedinUrl: null,
        twitterUrl: null,
        youtubeUrl: null,
      };
      accountInfo.value = { ...accountInfo.value, profile: { ...p, avatarUrl } };
    }
  } catch (e) {
    avatarUploadError.value = e instanceof Error ? e.message : "Failed to upload";
  } finally {
    avatarUploading.value = false;
    avatarInputRef.value && (avatarInputRef.value.value = "");
  }
}

function handleAvatarDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  const err = validateAvatarFile(file);
  if (err) {
    avatarUploadError.value = err;
    showAvatarDialog.value = false;
    return;
  }
  processAvatarFile(file);
}

async function handleAvatarSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const err = validateAvatarFile(file);
  if (err) {
    avatarUploadError.value = err;
    return;
  }
  await processAvatarFile(file);
}

async function loadAccountInfo() {
  accountInfoLoading.value = true;
  try {
    accountInfo.value = await authService.getAccountInfo();
    resetProfileForm(accountInfo.value?.profile ?? null);
  } catch {
    accountInfo.value = null;
  } finally {
    accountInfoLoading.value = false;
  }
}

async function handleUpdateProfile() {
  if (!profileForm.displayName?.trim()) {
    profileForm.error = "Display name is required";
    return;
  }
  profileForm.error = "";
  profileForm.success = false;
  profileForm.loading = true;
  try {
    const exp = profileForm.experienceYears;
    const experienceYearsNum = typeof exp === "number" ? exp : (exp === "" ? null : parseInt(String(exp), 10));
    const updated = await authService.updateProfile({
      displayName: profileForm.displayName.trim(),
      bio: profileForm.bio || null,
      avatarUrl: profileForm.avatarUrl || null,
      headline: profileForm.headline || null,
      websiteUrl: profileForm.websiteUrl || null,
      linkedinUrl: profileForm.linkedinUrl || null,
      twitterUrl: profileForm.twitterUrl || null,
      youtubeUrl: profileForm.youtubeUrl || null,
      expertise: profileForm.expertise || null,
      experienceYears: experienceYearsNum != null && !isNaN(experienceYearsNum) ? experienceYearsNum : null,
      languagesSpoken: profileForm.languagesSpoken || null,
      phone: profileForm.phone || null,
    });
    profileForm.success = true;
    if (accountInfo.value) {
      accountInfo.value = { ...accountInfo.value, profile: updated };
    }
  } catch (e) {
    profileForm.error = e instanceof Error ? e.message : "Failed to update profile";
  } finally {
    profileForm.loading = false;
  }
}

async function loadMfaStatus() {
  mfaStatus.value = "unknown";
  try {
    const enabled = await authService.getMfaStatus();
    mfaStatus.value = enabled ? "enabled" : "disabled";
  } catch {
    mfaStatus.value = "disabled";
  }
}

async function startMfaSetup() {
  mfaError.value = "";
  mfaLoading.value = true;
  try {
    const result = await authService.setupMfa();
    mfaSetup.step = "scan";
    mfaSetup.secret = result.secret;
    const QRCode = (await import("qrcode")).default;
    mfaSetup.qrDataUrl = await QRCode.toDataURL(result.otpauth, { width: 200 });
    mfaSetup.code = "";
  } catch (e) {
    mfaError.value = e instanceof Error ? e.message : "Failed to setup MFA";
  } finally {
    mfaLoading.value = false;
  }
}

function cancelMfaSetup() {
  mfaSetup.step = null;
  mfaSetup.secret = undefined;
  mfaSetup.qrDataUrl = undefined;
  mfaSetup.code = undefined;
}

async function verifyMfaSetup() {
  if (!mfaSetup.code || mfaSetup.code.length !== 6) {
    mfaError.value = "Enter a 6-digit code";
    return;
  }
  mfaError.value = "";
  mfaLoading.value = true;
  try {
    await authService.verifyMfaSetup(mfaSetup.code);
    mfaStatus.value = "enabled";
    mfaSetup.step = null;
  } catch (e) {
    mfaError.value = e instanceof Error ? e.message : "Invalid code";
  } finally {
    mfaLoading.value = false;
  }
}

async function handleDisableMfa() {
  mfaError.value = "";
  mfaLoading.value = true;
  try {
    await authService.disableMfa(disableMfaPassword.value);
    mfaStatus.value = "disabled";
    disableMfaPassword.value = "";
  } catch (e) {
    mfaError.value = e instanceof Error ? e.message : "Failed to disable MFA";
  } finally {
    mfaLoading.value = false;
  }
}

async function loadSessions() {
  sessionsLoading.value = true;
  try {
    sessions.value = await authService.listSessions();
  } catch {
    sessions.value = [];
  } finally {
    sessionsLoading.value = false;
  }
}

function isCurrentSession(_session: Session) {
  return false;
}

async function revokeSession(sessionId: string) {
  try {
    await authService.revokeSession(sessionId);
    sessions.value = sessions.value.filter((s) => s.id !== sessionId);
  } catch {}
}

async function revokeAllSessions() {
  try {
    await authService.revokeAllSessions();
    sessions.value = sessions.value.slice(0, 1);
  } catch {}
}

onMounted(async () => {
  await Promise.all([loadAccountInfo(), loadSessions(), loadMfaStatus()]);
});
</script>
