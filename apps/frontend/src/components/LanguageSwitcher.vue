<template>
  <div class="relative" ref="containerRef">
    <button
      type="button"
      @click="open = !open"
      class="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium text-sm"
      :title="$t('common.language')"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
      </svg>
      <span class="uppercase">{{ locale }}</span>
      <svg
        class="w-3.5 h-3.5 text-slate-400 transition-transform"
        :class="{ 'rotate-180': open }"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open"
        class="absolute right-0 mt-1 w-32 rounded-lg bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 z-50"
      >
        <button
          type="button"
          @click="setLocale('en')"
          class="flex w-full items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          :class="{ 'bg-primary-50 text-primary-700 font-medium': locale === 'en' }"
        >
          English
        </button>
        <button
          type="button"
          @click="setLocale('es')"
          class="flex w-full items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          :class="{ 'bg-primary-50 text-primary-700 font-medium': locale === 'es' }"
        >
          Español
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { setStoredLocale, type Locale } from "@/i18n";

const { locale } = useI18n();
const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

function setLocale(l: Locale) {
  locale.value = l;
  setStoredLocale(l);
  open.value = false;
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>
