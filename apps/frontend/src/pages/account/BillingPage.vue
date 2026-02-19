<template>
  <div class="space-y-8">
    <div>
      <h1 class="font-display text-2xl font-bold text-slate-900">{{ $t('billing.title') }}</h1>
      <p class="text-slate-600 mt-1">{{ $t('billing.subtitle') }}</p>
    </div>

    <section class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-2xl mx-auto">
      <div v-if="loading" class="text-slate-600">{{ $t('common.loading') }}</div>
      <form v-else @submit.prevent="handleSave" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.companyName') }}</label>
          <input
            v-model="form.companyName"
            type="text"
            maxlength="200"
            :placeholder="$t('billing.companyNamePlaceholder')"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.taxId') }}</label>
            <input
              v-model="form.taxId"
              type="text"
              maxlength="50"
              :placeholder="$t('billing.taxIdPlaceholder')"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.taxIdType') }}</label>
            <select
              v-model="form.taxIdType"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">—</option>
              <option value="vat">VAT</option>
              <option value="tax_id">Tax ID</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.addressLine1') }} *</label>
          <input
            v-model="form.addressLine1"
            type="text"
            required
            maxlength="200"
            :placeholder="$t('billing.addressPlaceholder')"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.addressLine2') }}</label>
          <input
            v-model="form.addressLine2"
            type="text"
            maxlength="200"
            class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.city') }} *</label>
            <input
              v-model="form.city"
              type="text"
              required
              maxlength="100"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.stateProvince') }}</label>
            <input
              v-model="form.stateProvince"
              type="text"
              maxlength="100"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.postalCode') }} *</label>
            <input
              v-model="form.postalCode"
              type="text"
              required
              maxlength="20"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('billing.country') }} *</label>
            <input
              v-model="form.country"
              type="text"
              required
              maxlength="2"
              placeholder="US"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 uppercase"
            />
            <p class="text-xs text-slate-500 mt-1">{{ $t('billing.countryHint') }}</p>
          </div>
        </div>
        <p v-if="form.error" class="text-red-600 text-sm">{{ form.error }}</p>
        <p v-if="form.success" class="text-green-600 text-sm">{{ $t('billing.saved') }}</p>
        <button
          type="submit"
          :disabled="form.loading"
          class="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
        >
          {{ form.loading ? $t('common.loading') : $t('common.save') }}
        </button>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { billingService } from "@/services/billing.service";
import type { BillingInfoInput } from "@/types/enrollment";

const loading = ref(true);
const form = reactive<BillingInfoInput & { error: string; success: boolean; loading: boolean }>({
  companyName: "",
  taxId: "",
  taxIdType: undefined,
  addressLine1: "",
  addressLine2: "",
  city: "",
  stateProvince: "",
  postalCode: "",
  country: "",
  error: "",
  success: false,
  loading: false,
});

async function loadBillingInfo() {
  loading.value = true;
  try {
    const info = await billingService.getBillingInfo();
    if (info) {
      form.companyName = info.companyName ?? "";
      form.taxId = info.taxId ?? "";
      form.taxIdType = (info.taxIdType as "vat" | "tax_id" | "other") ?? undefined;
      form.addressLine1 = info.addressLine1;
      form.addressLine2 = info.addressLine2 ?? "";
      form.city = info.city;
      form.stateProvince = info.stateProvince ?? "";
      form.postalCode = info.postalCode;
      form.country = info.country;
    }
  } finally {
    loading.value = false;
  }
}

async function handleSave() {
  if (!form.addressLine1?.trim() || !form.city?.trim() || !form.postalCode?.trim() || !form.country?.trim()) {
    form.error = "Please fill required fields";
    return;
  }
  form.error = "";
  form.success = false;
  form.loading = true;
  try {
    await billingService.saveBillingInfo({
      companyName: form.companyName || undefined,
      taxId: form.taxId || undefined,
      taxIdType: form.taxIdType,
      addressLine1: form.addressLine1.trim(),
      addressLine2: form.addressLine2 || undefined,
      city: form.city.trim(),
      stateProvince: form.stateProvince || undefined,
      postalCode: form.postalCode.trim(),
      country: form.country.trim().toUpperCase().slice(0, 2),
    });
    form.success = true;
  } catch (e) {
    form.error = e instanceof Error ? e.message : "Failed to save";
  } finally {
    form.loading = false;
  }
}

onMounted(loadBillingInfo);
</script>
