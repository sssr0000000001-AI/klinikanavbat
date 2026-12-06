"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dictionaries, type TranslationKey } from "@/lib/i18n/dictionaries";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/types";

type LocaleContextValue = {
  locale: Locale;
  t: (key: TranslationKey) => string;
  setLocale: (next: Locale) => void;
  specialty: (specialtyKey: string) => string;
  bio: (doctor: { bioUz: string | null; bioRu: string | null }) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const router = useRouter();

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      // Server rendered pages read the cookie, so they need a fresh render.
      router.refresh();
    },
    [router],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t: (key) => dictionaries[locale][key] ?? dictionaries.uz[key],
      setLocale,
      specialty: (specialtyKey) => {
        const key = `specialty.${specialtyKey}` as TranslationKey;
        return dictionaries[locale][key] ?? specialtyKey;
      },
      bio: (doctor) => {
        const text = locale === "ru" ? doctor.bioRu : doctor.bioUz;
        return text ?? "";
      },
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useI18n must be used inside LocaleProvider");
  return context;
}
