"use client";

import Link from "next/link";
import { LocaleToggle } from "@/components/LocaleToggle";
import { useI18n } from "@/components/LocaleProvider";
import { LogoMark } from "@/components/LogoMark";

export function SiteHeader() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark className="h-9 w-9" />
          <span className="font-display text-[1.0625rem] leading-none font-semibold tracking-tight">
            KlinikaNavbat
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/book"
            className="hidden rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:text-ink sm:inline-flex"
          >
            {t("nav.book")}
          </Link>
          <Link
            href="/check"
            className="hidden rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:text-ink sm:inline-flex"
          >
            {t("nav.check")}
          </Link>
          <LocaleToggle />
        </nav>
      </div>
    </header>
  );
}
