<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.coupons') }}
          </h1>
          <p v-if="meta" class="mt-0.5 text-sm text-slate-500">{{ $t('admin.users.pageOf', { page: meta.page, total: meta.totalPages }) }}</p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        @click="openCouponModal()"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ $t('admin.addCoupon') }}
      </button>
    </header>

    <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-8">
        <div class="space-y-4">
          <div v-for="i in 5" :key="i" class="h-16 rounded-lg bg-slate-100 animate-pulse" />
        </div>
      </div>
      <div v-else-if="error" class="mx-4 my-6 rounded-xl border border-red-200 bg-red-50/80 p-6 flex gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </span>
        <p class="text-red-700">{{ error }}</p>
      </div>
      <div v-else>
        <div v-if="coupons.length === 0" class="p-16 text-center text-slate-500">
          {{ $t('admin.noCoupons') }}
        </div>
        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/50">
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">{{ $t('admin.couponCode') }}</th>
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">{{ $t('admin.couponDiscount') }}</th>
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">{{ $t('admin.couponUsesCount') }}</th>
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">{{ $t('admin.couponValidFrom') }}</th>
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">{{ $t('admin.couponValidUntil') }}</th>
                <th class="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-600">Active</th>
                <th class="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-600">{{ $t('admin.users.actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="c in coupons" :key="c.id" class="hover:bg-slate-50/50">
                <td class="px-6 py-4 font-mono font-medium">{{ c.code }}</td>
                <td class="px-6 py-4">
                  <span v-if="c.discountType === 'percentage'">{{ c.discountValue }}%</span>
                  <span v-else>{{ c.currency?.toUpperCase() }} {{ c.discountValue }}</span>
                </td>
                <td class="px-6 py-4">{{ c.usesCount }} / {{ c.maxUses ?? '∞' }}</td>
                <td class="px-6 py-4 text-sm text-slate-600">{{ c.validFrom ? formatDateShort(c.validFrom) : '—' }}</td>
                <td class="px-6 py-4 text-sm text-slate-600">{{ c.validUntil ? formatDateShort(c.validUntil) : '—' }}</td>
                <td class="px-6 py-4">
                  <span :class="c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'" class="px-2 py-1 rounded text-xs font-medium">
                    {{ c.active ? 'Yes' : 'No' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <button type="button" class="p-1.5 rounded text-slate-500 hover:bg-slate-200" @click="openCouponModal(c)">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button type="button" class="p-1.5 rounded text-red-500 hover:bg-red-50 ml-1" @click="confirmDeleteCoupon(c)">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="meta && meta.totalPages > 1" class="flex justify-between items-center px-6 py-4 border-t border-slate-200">
          <button
            :disabled="page <= 1"
            class="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50"
            @click="prevPage"
          >
            {{ $t('common.back') }}
          </button>
          <span class="text-sm text-slate-600">{{ $t('admin.users.pageOf', { page: meta.page, total: meta.totalPages }) }}</span>
          <button
            :disabled="page >= meta.totalPages"
            class="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50"
            @click="nextPage"
          >
            {{ $t('nav.next') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Coupon Modal -->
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
          v-if="couponModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="couponModalOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="text-lg font-semibold text-slate-900">{{ editingCoupon ? $t('admin.editCoupon') : $t('admin.addCoupon') }}</h3>
            </div>
            <form @submit.prevent="saveCoupon" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponCode') }} *</label>
                  <input
                    v-model="couponForm.code"
                    type="text"
                    required
                    :disabled="!!editingCoupon"
                    placeholder="SAVE20"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-100"
                  />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponType') }} *</label>
                    <select v-model="couponForm.discountType" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                      <option value="percentage">{{ $t('admin.couponPercentage') }}</option>
                      <option value="fixed">{{ $t('admin.couponFixed') }}</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponValue') }} *</label>
                    <input v-model.number="couponForm.discountValue" type="number" step="0.01" min="0" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponMinPurchase') }}</label>
                    <input v-model.number="couponForm.minPurchase" type="number" min="0" step="0.01" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponMaxUses') }}</label>
                    <input v-model.number="couponForm.maxUses" type="number" min="0" placeholder="∞" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponValidFrom') }}</label>
                    <input v-model="couponForm.validFrom" type="datetime-local" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('admin.couponValidUntil') }}</label>
                    <input v-model="couponForm.validUntil" type="datetime-local" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  </div>
                </div>
                <div v-if="editingCoupon" class="flex items-center gap-2">
                  <input v-model="couponForm.active" type="checkbox" id="coupon-active" class="rounded" />
                  <label for="coupon-active" class="text-sm font-medium text-slate-700">Active</label>
                </div>
              </div>
              <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
                <button type="button" class="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" @click="couponModalOpen = false">{{ $t('common.cancel') }}</button>
                <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700" :disabled="saving">{{ saving ? $t('common.loading') : $t('common.save') }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <ConfirmDialog
      :open="confirmDeleteOpen"
      :title="$t('admin.confirmDeleteCoupon')"
      message=""
      :confirm-label="$t('common.delete')"
      variant="danger"
      @confirm="executeDeleteCoupon"
      @cancel="confirmDeleteOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { adminApi, type Coupon } from "@/services/admin.service";
import { formatDateShort } from "@/utils/format";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const { t: $t } = useI18n();

const coupons = ref<Coupon[]>([]);
const meta = ref<{ page: number; totalPages: number } | null>(null);
const page = ref(1);
const loading = ref(true);
const error = ref("");
const saving = ref(false);

const couponModalOpen = ref(false);
useBodyScrollLock(couponModalOpen);
const editingCoupon = ref<Coupon | null>(null);
const couponForm = ref({
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 0,
  minPurchase: 0,
  maxUses: undefined as number | undefined,
  validFrom: "",
  validUntil: "",
  active: true,
});

const confirmDeleteOpen = ref(false);
const couponToDelete = ref<Coupon | null>(null);

function toDatetimeLocal(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toISOLocal(d: string) {
  if (!d) return undefined;
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return undefined;
  return dt.toISOString().slice(0, 19);
}

function openCouponModal(c?: Coupon) {
  editingCoupon.value = c ?? null;
  if (c) {
    couponForm.value = {
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minPurchase: c.minPurchase ?? 0,
      maxUses: c.maxUses ?? undefined,
      validFrom: c.validFrom ? toDatetimeLocal(c.validFrom) : "",
      validUntil: c.validUntil ? toDatetimeLocal(c.validUntil) : "",
      active: c.active,
    };
  } else {
    couponForm.value = {
      code: "",
      discountType: "percentage",
      discountValue: 0,
      minPurchase: 0,
      maxUses: undefined,
      validFrom: "",
      validUntil: "",
      active: true,
    };
  }
  couponModalOpen.value = true;
}

async function saveCoupon() {
  saving.value = true;
  error.value = "";
  try {
    const payload = {
      code: couponForm.value.code.toUpperCase().replace(/\s/g, ""),
      discountType: couponForm.value.discountType,
      discountValue: couponForm.value.discountValue,
      minPurchase: couponForm.value.minPurchase ?? 0,
      maxUses: couponForm.value.maxUses && couponForm.value.maxUses > 0 ? couponForm.value.maxUses : undefined,
      validFrom: toISOLocal(couponForm.value.validFrom),
      validUntil: toISOLocal(couponForm.value.validUntil),
    };
    if (editingCoupon.value) {
      await adminApi.updateCoupon(editingCoupon.value.id, { ...payload, active: couponForm.value.active });
    } else {
      await adminApi.createCoupon(payload);
    }
    couponModalOpen.value = false;
    await fetchCoupons();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    saving.value = false;
  }
}

function confirmDeleteCoupon(c: Coupon) {
  couponToDelete.value = c;
  confirmDeleteOpen.value = true;
}

async function executeDeleteCoupon() {
  const c = couponToDelete.value;
  confirmDeleteOpen.value = false;
  couponToDelete.value = null;
  if (!c) return;
  try {
    await adminApi.deleteCoupon(c.id);
    await fetchCoupons();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

async function fetchCoupons() {
  loading.value = true;
  error.value = "";
  try {
    const res = await adminApi.getCoupons(page.value, 20);
    coupons.value = (res as { data: Coupon[] }).data;
    meta.value = (res as { meta: { page: number; totalPages: number } }).meta;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load";
  } finally {
    loading.value = false;
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--;
    fetchCoupons();
  }
}
function nextPage() {
  if (meta.value && page.value < meta.value.totalPages) {
    page.value++;
    fetchCoupons();
  }
}

onMounted(fetchCoupons);
</script>
