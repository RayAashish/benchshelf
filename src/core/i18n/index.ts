import { enMessages, type MessageKey } from "./en";

export type Locale = "en";

const LOCALES: Record<Locale, Record<MessageKey, string>> = {
  en: enMessages,
};

let activeLocale: Locale = "en";

export function setLocale(locale: Locale): void {
  activeLocale = locale;
}

export function getLocale(): Locale {
  return activeLocale;
}

/**
 * Translates a UI message key with optional `{token}` interpolation.
 * All visible shell strings route through this helper so additional languages can plug in cleanly.
 */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const template = LOCALES[activeLocale][key] ?? enMessages[key];
  if (!params) return template;
  return Object.entries(params).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}
