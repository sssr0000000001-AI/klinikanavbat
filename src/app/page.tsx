import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock3, MessageCircle, ShieldCheck, UserRound } from "lucide-react";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { listDoctors } from "@/lib/booking";
import { getLocale, translate, type TranslationKey } from "@/lib/i18n";
import { nowAtClinic, slotTimes } from "@/lib/clinic";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = await getLocale();
  const t = (key: TranslationKey) => translate(locale, key);
  const doctors = await listDoctors();
  const today = nowAtClinic().date;

  const howItWorks = [
    { icon: UserRound, title: t("hero.step1"), text: t("doctors.subtitle") },
    { icon: Clock3, title: t("hero.step2"), text: t("slots.pickTime") },
    { icon: ShieldCheck, title: t("hero.step3"), text: t("form.consent") },
  ];

  const previewSlots = slotTimes(30).slice(0, 8);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <span className="pill border-line bg-paper-card text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" />
            {t("hero.badge")}
          </span>

          <h1 className="mt-5 font-display text-[2.125rem] leading-[1.12] font-semibold tracking-tight sm:text-5xl">
            {t("hero.title")}
          </h1>

          <p className="mt-4 max-w-lg text-[1.0625rem] leading-relaxed text-ink-soft">
            {t("hero.subtitle")}
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/book" className="btn btn-primary h-12 px-6 text-[0.9375rem]">
              {t("hero.cta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/check" className="btn btn-quiet h-12 px-6">
              {t("hero.secondary")}
            </Link>
          </div>

          <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
            <div>
              <dt className="font-display text-2xl font-semibold">{doctors.length}</dt>
              <dd className="mt-0.5 text-xs text-ink-mute">{t("hero.stat.doctors")}</dd>
            </div>
            <div>
              <dt className="font-display text-2xl font-semibold">{slotTimes(30).length}</dt>
              <dd className="mt-0.5 text-xs text-ink-mute">{t("hero.stat.slots")}</dd>
            </div>
            <div>
              <dt className="font-display text-2xl font-semibold">6</dt>
              <dd className="mt-0.5 text-xs text-ink-mute">{t("hero.stat.days")}</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div className="card grain overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-paper-deep/40 px-5 py-3.5">
              <div>
                <p className="text-xs text-ink-mute">{t("slots.pickDate")}</p>
                <p className="font-display text-[0.9375rem] font-semibold">{today}</p>
              </div>
              <CalendarCheck className="h-5 w-5 text-forest" />
            </div>
            <div className="grid grid-cols-4 gap-2 p-5">
              {previewSlots.map((slot, index) => (
                <span
                  key={slot}
                  className={[
                    "rounded-xl border py-2 text-center text-sm",
                    index === 2
                      ? "border-forest bg-forest text-paper-card"
                      : index === 5
                        ? "border-line bg-paper-deep/70 text-ink-mute line-through"
                        : "border-line bg-paper-card text-ink",
                  ].join(" ")}
                >
                  {slot}
                </span>
              ))}
            </div>
            <div className="border-t border-line px-5 py-4">
              <p className="text-sm text-ink-soft">{t("confirm.subtitle")}</p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-paper-deep/50 px-3.5 py-2">
                <span className="text-xs uppercase tracking-[0.16em] text-ink-mute">
                  {t("confirm.code")}
                </span>
                <span className="font-display text-lg font-semibold tracking-[0.08em]">NV-4821</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-12">
        <ol className="grid gap-5 sm:grid-cols-3">
          {howItWorks.map((item, index) => (
            <li key={item.title} className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                <item.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 flex items-baseline gap-2 font-display text-lg font-semibold">
                <span className="text-sm text-ink-mute">0{index + 1}</span>
                {item.title}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">{t("doctors.title")}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t("doctors.subtitle")}</p>
          </div>
          <Link
            href="/book"
            className="hidden items-center gap-1 text-sm text-forest sm:inline-flex"
          >
            {t("nav.book")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="card flex items-start gap-3.5 p-4">
              <DoctorAvatar doctor={doctor} />
              <div className="min-w-0">
                <p className="font-display text-[1.0625rem] font-semibold">{doctor.name}</p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {translate(locale, ("specialty." + doctor.specialtyKey) as TranslationKey)}
                </p>
                {doctor.bioUz ? (
                  <p className="mt-2 text-xs leading-relaxed text-ink-mute">
                    {locale === "ru" ? doctor.bioRu : doctor.bioUz}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {process.env.TELEGRAM_BOT_NAME ? (
        <section className="pb-14">
          <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-clay-soft text-clay">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold">{t("telegram.title")}</h2>
                <p className="mt-1 max-w-md text-sm text-ink-soft">{t("telegram.text")}</p>
              </div>
            </div>
            <a
              href={"https://t.me/" + process.env.TELEGRAM_BOT_NAME}
              target="_blank"
              rel="noreferrer"
              className="btn btn-quiet shrink-0"
            >
              {t("telegram.open")}
            </a>
          </div>
        </section>
      ) : null}
    </div>
  );
}
