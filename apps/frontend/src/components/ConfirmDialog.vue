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
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        @click.self="$emit('cancel')"
      >
        <div class="absolute inset-0 bg-black/50" aria-hidden="true" />
        <div
          class="relative bg-white rounded-xl shadow-xl max-w-sm w-full p-6"
          role="dialog"
          aria-modal="true"
        >
          <h3 class="font-semibold text-lg text-slate-900 mb-2">{{ title }}</h3>
          <p v-if="message" class="text-slate-600 text-sm mb-4">{{ message }}</p>
          <div class="flex gap-3 justify-end mt-4">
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
withDefaults(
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

defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>
