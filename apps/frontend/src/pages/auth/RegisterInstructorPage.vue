<template>
  <div class="w-full max-w-2xl">
    <h1 class="font-display text-2xl font-bold text-center mb-2">
      {{ $t('instructor.title') }}
    </h1>
    <p class="text-slate-600 text-center mb-8 text-sm">
      {{ $t('instructor.subtitle') }}
    </p>

    <!-- Success -->
    <div
      v-if="success"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center"
    >
      <h2 class="font-display text-xl font-bold text-green-600 mb-4">
        {{ $t('instructor.applicationSubmitted') }}
      </h2>
      <p class="text-slate-600 mb-6">
        {{ $t('instructor.applicationMessage') }}
      </p>
      <p class="text-slate-500 text-sm mb-6">
        {{ $t('instructor.checkEmailVerify') }}
      </p>
      <router-link
        to="/auth/login"
        class="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
      >
        {{ $t('register.goToLogin') }}
      </router-link>
    </div>

    <form
      v-else
      @submit.prevent="handleSubmit"
      class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6"
    >
      <div class="border-b border-slate-100 pb-6">
        <h3 class="font-semibold text-slate-900 mb-4">{{ $t('instructor.personalInfo') }}</h3>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('auth.displayName') }} *</label>
            <input
              v-model="form.displayName"
              type="text"
              required
              maxlength="100"
              :placeholder="$t('auth.yourName')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('auth.email') }} *</label>
            <input
              v-model="form.email"
              type="email"
              required
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div class="mt-4">
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('auth.password') }} *</label>
          <input
            v-model="form.password"
            type="password"
            required
            minlength="8"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
          <p class="text-slate-500 text-xs mt-1">{{ $t('auth.atLeast8Chars') }}</p>
        </div>
      </div>

      <div class="border-b border-slate-100 pb-6">
        <h3 class="font-semibold text-slate-900 mb-4">{{ $t('instructor.professionalInfo') }}</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.headline') }} *</label>
            <input
              v-model="form.headline"
              type="text"
              required
              maxlength="120"
              :placeholder="$t('instructor.headlinePlaceholder')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.bio') }} *</label>
            <textarea
              v-model="form.bio"
              rows="4"
              required
              minlength="50"
              maxlength="1000"
              :placeholder="$t('instructor.bioPlaceholder')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 resize-none"
            />
            <p class="text-slate-500 text-xs mt-1">{{ form.bio.length }}/1000 {{ $t('instructor.min50Chars') }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.expertise') }} *</label>
            <input
              v-model="form.expertise"
              type="text"
              required
              maxlength="500"
              :placeholder="$t('instructor.expertisePlaceholder')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.experienceYears') }} *</label>
            <input
              v-model.number="form.experienceYears"
              type="number"
              required
              min="0"
              max="70"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      <div class="border-b border-slate-100 pb-6">
        <h3 class="font-semibold text-slate-900 mb-4">{{ $t('instructor.contactInfo') }}</h3>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.website') }}</label>
            <input
              v-model="form.websiteUrl"
              type="url"
              placeholder="https://..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('instructor.phone') }}</label>
            <input
              v-model="form.phone"
              type="tel"
              maxlength="30"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
            <input
              v-model="form.linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/..."
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label class="flex items-start gap-3 cursor-pointer">
          <input
            v-model="form.acceptTerms"
            type="checkbox"
            required
            class="mt-1 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          <span class="text-sm text-slate-600">
            {{ $t('instructor.acceptTerms') }}
          </span>
        </label>
      </div>

      <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
      >
        {{ loading ? $t('instructor.submitting') : $t('instructor.submitApplication') }}
      </button>

      <p class="text-center text-slate-600 text-sm">
        {{ $t('instructor.alreadyInstructor') }}
        <router-link to="/auth/login" class="text-primary-600 hover:underline">{{ $t('nav.logIn') }}</router-link>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { instructorService } from "@/services/instructor.service";

const { t } = useI18n();

const form = reactive({
  email: "",
  password: "",
  displayName: "",
  headline: "",
  bio: "",
  expertise: "",
  experienceYears: 0,
  websiteUrl: "" as string | null,
  phone: "" as string | null,
  linkedinUrl: "" as string | null,
  acceptTerms: false,
});

const error = ref("");
const loading = ref(false);
const success = ref(false);

async function handleSubmit() {
  error.value = "";
  loading.value = true;
  success.value = false;
  try {
    await instructorService.register({
      ...form,
      websiteUrl: form.websiteUrl || null,
      phone: form.phone || null,
      linkedinUrl: form.linkedinUrl || null,
    });
    success.value = true;
  } catch (e) {
    error.value = e instanceof Error ? e.message : t("instructor.submitFailed");
  } finally {
    loading.value = false;
  }
}
</script>
