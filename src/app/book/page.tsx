import { BookingWizard } from "@/components/BookingWizard";
import { getBookableDates, listDoctors } from "@/lib/booking";
import { getLocale, translate, type TranslationKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const [doctors, locale] = await Promise.all([listDoctors(), getLocale()]);
  const t = (key: TranslationKey) => translate(locale, key);

  // The calendar is built on the server so the first day a patient sees is
  // one that actually has a free slot left.
  const days = await Promise.all(
    doctors.map(async (doctor) => [doctor.id, await getBookableDates(doctor.id)] as const),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-7">
        <h1 className="font-display text-3xl font-semibold">{t("nav.book")}</h1>
        <p className="mt-1.5 max-w-lg text-ink-soft">{t("hero.subtitle")}</p>
      </header>

      <BookingWizard doctors={doctors} bookableDates={Object.fromEntries(days)} />
    </div>
  );
}
