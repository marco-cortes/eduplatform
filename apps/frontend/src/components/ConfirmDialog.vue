<template>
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
        v-if="open"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden"
        @click.self="$emit('cancel')"
      >
        <div class="absolute inset-0 bg-black/50" aria-hidden="true" />
        <div
          class="relative bg-white rounded-xl shadow-xl max-w-sm w-full max-h-[90vh] flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div class="shrink-0 px-6 pt-6">
            <h3 class="font-semibold text-lg text-slate-900">{{ title }}</h3>
          </div>
          <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
            <p v-if="message" class="text-slate-600 text-sm">{{ message }}</p>
          </div>
          <div class="shrink-0 flex gap-3 justify-end px-6 pb-6 pt-2">
            <button
              type="button"
              @click="$emit('cancel')"
              class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
            >
              {{ cancelLabel }}
            </button>
            <button
              type="button"
              :class="[
                'px-4 py-2 font-medium rounded-lg',
                variant === 'danger'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              ]"
              @click="$emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "danger" | "default";
  }>(),
  {
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    variant: "danger",
  }
);

useBodyScrollLock(computed(() => props.open));

defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>
