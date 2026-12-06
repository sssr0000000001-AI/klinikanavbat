"use client";

import { useI18n } from "@/components/LocaleProvider";
import type { Locale } from "@/lib/i18n/types";

export function LocaleToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className="inline-flex items-center rounded-full border border-line bg-paper-card p-0.5"
      role="group"
      aria-label={t("lang.label")}
    >
      {(["uz", "ru"] as Locale[]).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={[
              "rounded-full px-3 py-1 text-sm transition-colors",
              active
                ? "bg-forest text-paper-card font-medium"
                : "text-ink-mute hover:text-ink",
            ].join(" ")}
          >
            {code === "uz" ? t("lang.uz") : t("lang.ru")}
          </button>
        );
      })}
      {compact ? null : null}
    </div>
  );
}
