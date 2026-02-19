import { createI18n } from "vue-i18n";
import en from "@/locales/en.json";
import es from "@/locales/es.json";

const LOCALE_KEY = "eduplatform_locale";

export type Locale = "en" | "es";

export function getStoredLocale(): Locale {
  const stored = localStorage.getItem(LOCALE_KEY) as Locale | null;
  return stored === "es" || stored === "en" ? stored : "en";
}

export function setStoredLocale(locale: Locale) {
  localStorage.setItem(LOCALE_KEY, locale);
}

export const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: {
    en,
    es,
  },
});

// Restore saved locale when in browser
if (typeof window !== "undefined") {
  i18n.global.locale.value = getStoredLocale();
}
