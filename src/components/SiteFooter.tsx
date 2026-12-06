"use client";

import Link from "next/link";
import { useI18n } from "@/components/LocaleProvider";
import { LogoMark } from "@/components/LogoMark";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="mt-16 border-t border-line bg-paper-deep/50">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-lg font-semibold">KlinikaNavbat</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t("footer.about")}</p>
          <p className="mt-1 text-sm text-ink-mute">{t("footer.hours")}</p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <Link href="/book" className="text-ink-soft transition-colors hover:text-forest">
            {t("nav.book")}
          </Link>
          <Link href="/check" className="text-ink-soft transition-colors hover:text-forest">
            {t("nav.check")}
          </Link>
          <Link href="/admin" className="text-ink-soft transition-colors hover:text-forest">
            {t("nav.admin")}
          </Link>
          <p className="mt-2 text-xs text-ink-mute">{t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
}
