import { CheckLookup } from "@/components/CheckLookup";
import { getLocale, translate, type TranslationKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function CheckPage() {
  const locale = await getLocale();
  const t = (key: TranslationKey) => translate(locale, key);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold">{t("check.title")}</h1>
        <p className="mt-1.5 text-ink-soft">{t("check.subtitle")}</p>
      </header>

      <CheckLookup />
    </div>
  );
}
