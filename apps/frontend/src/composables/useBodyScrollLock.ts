import type { Ref } from "vue";
import { watch, onUnmounted } from "vue";

/**
 * Locks body scroll when the given ref is true (e.g. when a modal is open).
 * Restores scroll on false and on unmount.
 */
export function useBodyScrollLock(isOpen: Ref<boolean>) {
  watch(
    isOpen,
    (open) => {
      if (open) {
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
    },
    { immediate: true }
  );

  onUnmounted(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  });
}
