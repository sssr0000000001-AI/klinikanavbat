import { cookies } from "next/headers";
import { dictionaries, type TranslationKey } from "./dictionaries";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "./types";

export type { TranslationKey };
export { LOCALES, LOCALE_COOKIE, DEFAULT_LOCALE } from "./types";
export type { Locale } from "./types";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "uz" || value === "ru";
}

export function translate(locale: Locale, key: TranslationKey): string {
  return dictionaries[locale][key] ?? dictionaries[DEFAULT_LOCALE][key];
}

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
