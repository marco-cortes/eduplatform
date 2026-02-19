<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md">
      <h1 class="text-2xl font-bold text-slate-900 mb-6 text-center">{{ $t('certificate.validateTitle') }}</h1>
      <form @submit.prevent="validate" class="space-y-4">
        <input
          v-model="certNumber"
          type="text"
          :placeholder="$t('certificate.enterNumber')"
          class="w-full px-4 py-3 border border-slate-300 rounded-lg"
        />
        <button
          type="submit"
          :disabled="validating"
          class="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {{ validating ? $t('common.loading') : $t('certificate.validate') }}
        </button>
      </form>
      <div v-if="result" class="mt-8 rounded-xl border-2 p-6" :class="result.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'">
        <div v-if="result.valid" class="text-center">
          <p class="text-emerald-800 font-semibold">{{ $t('certificate.valid') }}</p>
          <p class="text-emerald-700 mt-2">{{ result.userName ?? $t('certificate.recipient') }}</p>
          <p class="text-emerald-600 text-sm">{{ result.courseTitle }}</p>
          <p class="text-emerald-600 text-sm mt-1">{{ $t('certificate.completedOn') }} {{ formatDate(result.issuedAt!) }}</p>
        </div>
        <p v-else class="text-red-700">{{ $t('certificate.invalid') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { certificateService } from "@/services/certificate.service";

const certNumber = ref("");
const validating = ref(false);
const result = ref<{
  valid: boolean;
  userName?: string | null;
  courseTitle?: string | null;
  issuedAt?: string;
} | null>(null);

async function validate() {
  const num = certNumber.value.trim();
  if (!num) return;
  validating.value = true;
  result.value = null;
  try {
    const r = await certificateService.validate(num);
    result.value = r ?? { valid: false };
  } catch {
    result.value = { valid: false };
  } finally {
    validating.value = false;
  }
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
</script>
