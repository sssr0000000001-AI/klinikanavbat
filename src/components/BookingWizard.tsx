"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  Clock,
  Loader2,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { DoctorCard } from "@/components/DoctorCard";
import { useI18n } from "@/components/LocaleProvider";
import {
  addDays,
  formatDateLong,
  formatDateWithWeekday,
  isWorkday,
  nowAtClinic,
} from "@/lib/clinic";
import { normalizePhone } from "@/lib/phone";
import type { BookedAppointment, Doctor, SlotState } from "@/lib/types";

type Step = 1 | 2 | 3 | 4;

export function BookingWizard({
  doctors,
  bookableDates,
}: {
  doctors: Doctor[];
  bookableDates?: Record<string, string[]>;
}) {
  const { t, locale, specialty } = useI18n();
  const searchParams = useSearchParams();
  const source = searchParams.get("source") === "telegram" ? "telegram" : "web";

  const [step, setStep] = useState<Step>(1);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  /** Slot grids are cached per doctor and day, so going back and forth is instant. */
  const [slotCache, setSlotCache] = useState<Record<string, SlotState[]>>({});
  const [refreshToken, setRefreshToken] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [note, setNote] = useState("");
  const [phoneError, setPhoneError] = useState<"empty" | "format" | "operator" | null>(null);
  const [nameError, setNameError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BookedAppointment | null>(null);

  const doctor = useMemo(
    () => doctors.find((item) => item.id === doctorId) ?? null,
    [doctors, doctorId],
  );

  const dates = useMemo(() => {
    if (!doctor) return [];

    // The server already knows which days still have a free slot.
    const fromServer = bookableDates?.[doctor.id];
    if (fromServer) return fromServer;

    const today = nowAtClinic().date;
    const list: string[] = [];
    for (let offset = 0; offset < 14; offset += 1) {
      const day = addDays(today, offset);
      if (isWorkday(day, doctor.workDays)) list.push(day);
    }
    return list;
  }, [doctor, bookableDates]);

  // The first bookable day is the default. It is derived instead of stored,
  // so no effect has to push it into state.
  const activeDate = date || dates[0] || "";
  const slotKey = doctorId && activeDate ? `${doctorId}|${activeDate}` : "";
  const slots = slotKey ? (slotCache[slotKey] ?? null) : null;
  const loadingSlots = slotKey !== "" && slots === null;
  const slotList = slots ?? [];

  useEffect(() => {
    if (!slotKey || !doctorId || !activeDate) return;

    let active = true;
    const query =
      "/api/availability?doctorId=" +
      encodeURIComponent(doctorId) +
      "&date=" +
      encodeURIComponent(activeDate);

    fetch(query, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { slots?: SlotState[] }) => {
        if (!active) return;
        const next = Array.isArray(data.slots) ? data.slots : [];
        setSlotCache((prev) => ({ ...prev, [slotKey]: next }));
      })
      .catch(() => {
        if (!active) return;
        setSlotCache((prev) => ({ ...prev, [slotKey]: [] }));
      });

    return () => {
      active = false;
    };
  }, [slotKey, doctorId, activeDate, refreshToken]);

  function pickDoctor(next: Doctor) {
    setDoctorId(next.id);
    setTime("");
    setFormError(null);
    setStep(2);
  }

  function pickDate(next: string) {
    setDate(next);
    setTime("");
    setFormError(null);
  }

  async function submit() {
    setFormError(null);
    setPhoneError(null);
    setNameError(false);

    if (name.trim().length < 2) {
      setNameError(true);
      return;
    }

    const parsed = normalizePhone(phone);
    if (!parsed.ok) {
      setPhoneError(parsed.reason);
      return;
    }

    if (!doctorId || !activeDate || !time) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          date: activeDate,
          time,
          name: name.trim(),
          phone: parsed.value,
          note: note.trim() || undefined,
          source,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setFormError("slotBusy");
          setTime("");
          setStep(2);
          // Somebody took the slot first: drop the stale grid and reload it.
          setSlotCache((prev) => {
            const next = { ...prev };
            delete next[slotKey];
            return next;
          });
          setRefreshToken((token) => token + 1);
        } else if (data?.error === "slot_past") {
          setFormError("slotPast");
        } else {
          setFormError("generic");
        }
        return;
      }

      setResult(data.appointment as BookedAppointment);
      setStep(4);
    } catch {
      setFormError("generic");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep(1);
    setDoctorId(null);
    setDate("");
    setTime("");
    setName("");
    setPhone("+998 ");
    setNote("");
    setFormError(null);
    setPhoneError(null);
    setNameError(false);
    setResult(null);
  }

  const steps = [
    { id: 1 as Step, label: t("steps.doctor") },
    { id: 2 as Step, label: t("steps.time") },
    { id: 3 as Step, label: t("steps.details") },
    { id: 4 as Step, label: t("steps.done") },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl">
      <ol className="mb-6 flex items-center gap-1.5 sm:gap-2">
        {steps.map((item, index) => {
          const done = step > item.id;
          const active = step === item.id;
          return (
            <li key={item.id} className="flex flex-1 items-center gap-1.5 sm:gap-2">
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors",
                  active
                    ? "bg-forest text-paper-card"
                    : done
                      ? "bg-forest-soft text-forest-deep"
                      : "bg-paper-deep text-ink-mute",
                ].join(" ")}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={[
                  "hidden truncate text-sm sm:block",
                  active ? "font-medium text-ink" : "text-ink-mute",
                ].join(" ")}
              >
                {item.label}
              </span>
              {index < steps.length - 1 ? (
                <span className={["h-px flex-1", done ? "bg-forest/40" : "bg-line"].join(" ")} />
              ) : null}
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">{t("doctors.title")}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t("doctors.subtitle")}</p>
          </div>

          {doctors.length === 0 ? (
            <p className="card p-6 text-sm text-ink-soft">{t("doctors.empty")}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {doctors.map((item) => (
                <DoctorCard key={item.id} doctor={item} onSelect={pickDoctor} />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {step === 2 && doctor ? (
        <section className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-ink-mute">{t("slots.pickDate")}</p>
              <h2 className="mt-0.5 font-display text-2xl font-semibold">{doctor.name}</h2>
              <p className="mt-1 text-sm text-ink-soft">
                {specialty(doctor.specialtyKey)}
                {doctor.room ? " · " + doctor.room : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn btn-quiet shrink-0 text-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("form.changeDoctor")}
            </button>
          </div>

          <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <div className="flex gap-2 snap-x snap-mandatory">
              {dates.map((day) => {
                const parts = formatDateWithWeekday(day, locale);
                const active = day === activeDate;
                const today = day === nowAtClinic().date;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => pickDate(day)}
                    className={[
                      "flex min-w-[4.25rem] shrink-0 snap-start flex-col items-center gap-0.5 rounded-2xl border px-3 py-2.5 transition-colors",
                      active
                        ? "border-forest bg-forest text-paper-card"
                        : "border-line bg-paper-card text-ink-soft hover:border-line-strong",
                    ].join(" ")}
                  >
                    <span className="text-[0.6875rem] uppercase tracking-wide opacity-80">
                      {today ? t("slots.today") : parts.weekday}
                    </span>
                    <span className="font-display text-xl leading-none font-semibold">
                      {parts.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-sm text-ink-mute">{t("slots.pickTime")}</p>
            {loadingSlots ? (
              <div className="flex items-center gap-2 py-6 text-sm text-ink-mute">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("error.load")}
              </div>
            ) : slotList.some((slot) => slot.available) ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slotList.map((slot) => {
                  const active = slot.time === time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setTime(slot.time)}
                      className={[
                        "rounded-xl border py-2.5 text-sm transition-colors",
                        active
                          ? "border-forest bg-forest font-medium text-paper-card"
                          : slot.available
                            ? "border-line bg-paper-card text-ink hover:border-forest/50"
                            : "cursor-not-allowed border-line/70 bg-paper-deep/60 text-ink-mute/70 line-through",
                      ].join(" ")}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="card p-5 text-sm text-ink-soft">{t("slots.empty")}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-sm text-ink-soft">
              {activeDate ? formatDateLong(activeDate, locale) : ""}
              {time ? " · " + time : ""}
            </p>
            <button
              type="button"
              disabled={!time}
              onClick={() => setStep(3)}
              className="btn btn-primary shrink-0"
            >
              {t("steps.details")}
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 && doctor ? (
        <section className="card space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">{t("steps.details")}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {doctor.name} · {formatDateLong(activeDate, locale)} · {time}
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
            noValidate
          >
            <div>
              <label className="label" htmlFor="patient-name">
                {t("form.name")}
              </label>
              <input
                id="patient-name"
                name="name"
                className={["field", nameError ? "field-error" : ""].join(" ")}
                placeholder={t("form.namePlaceholder")}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (nameError) setNameError(false);
                }}
                autoComplete="name"
              />
              {nameError ? (
                <p className="mt-1.5 text-sm text-clay">{t("form.nameRequired")}</p>
              ) : null}
            </div>

            <div>
              <label className="label" htmlFor="patient-phone">
                {t("form.phone")}
              </label>
              <input
                id="patient-phone"
                name="phone"
                className={["field", phoneError ? "field-error" : ""].join(" ")}
                placeholder={t("form.phonePlaceholder")}
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  if (phoneError) setPhoneError(null);
                }}
                inputMode="tel"
                autoComplete="tel"
              />
              {phoneError ? (
                <p className="mt-1.5 text-sm text-clay">
                  {phoneError === "operator"
                    ? t("form.phoneErrorOperator")
                    : phoneError === "empty"
                      ? t("form.phoneRequired")
                      : t("form.phoneErrorFormat")}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-ink-mute">{t("form.phoneHint")}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="patient-note">
                {t("form.note")}
              </label>
              <textarea
                id="patient-note"
                name="note"
                rows={2}
                className="field resize-none"
                placeholder={t("form.notePlaceholder")}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>

            <p className="text-xs leading-relaxed text-ink-mute">{t("form.consent")}</p>

            {formError ? (
              <p className="rounded-xl border border-clay/40 bg-clay-soft px-3.5 py-2.5 text-sm text-clay">
                {formError === "slotBusy"
                  ? t("error.slotBusy")
                  : formError === "slotPast"
                    ? t("error.slotPast")
                    : t("error.generic")}
              </p>
            ) : null}

            <div className="flex items-center gap-3 pt-1">
              <button type="button" onClick={() => setStep(2)} className="btn btn-quiet">
                <ChevronLeft className="h-4 w-4" />
                {t("steps.time")}
              </button>
              <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("form.submitting")}
                  </>
                ) : (
                  t("form.submit")
                )}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {step === 4 && result ? (
        <section className="card grain overflow-hidden p-6 text-center sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-soft text-forest">
            <CalendarCheck className="h-7 w-7" />
          </span>

          <h2 className="mt-4 font-display text-2xl font-semibold">{t("confirm.title")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            {t("confirm.subtitle")}
          </p>

          <div className="mx-auto mt-5 w-full max-w-xs rounded-2xl border border-dashed border-line-strong bg-paper-deep/60 px-4 py-5">
            <p className="text-xs uppercase tracking-[0.18em] text-ink-mute">{t("confirm.code")}</p>
            <p className="mt-1 font-display text-4xl font-semibold tracking-[0.08em]">
              {result.code}
            </p>
            <p className="mt-1.5 text-xs text-ink-mute">{t("confirm.codeHint")}</p>
          </div>

          <dl className="mx-auto mt-5 max-w-sm space-y-2 text-left text-sm">
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2">
              <dt className="text-ink-mute">{t("confirm.for")}</dt>
              <dd className="font-medium">{result.doctorName}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2">
              <dt className="text-ink-mute">{t("confirm.date")}</dt>
              <dd className="font-medium">{formatDateLong(result.slotDate, locale)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2">
              <dt className="text-ink-mute">{t("confirm.time")}</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5 text-ink-mute" />
                {result.slotStart.slice(0, 5)}
              </dd>
            </div>
            {result.room ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-mute">{t("confirm.room")}</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-ink-mute" />
                  {result.room}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/check" className="btn btn-primary">
              {t("confirm.check")}
            </Link>
            <button type="button" onClick={reset} className="btn btn-quiet">
              <RotateCcw className="h-4 w-4" />
              {t("confirm.new")}
            </button>
          </div>

          {source === "telegram" ? (
            <button
              type="button"
              onClick={() => {
                const webApp = (
                  window as unknown as {
                    Telegram?: { WebApp?: { close?: () => void } };
                  }
                ).Telegram?.WebApp;
                webApp?.close?.();
              }}
              className="mt-3 text-sm text-ink-mute underline-offset-4 hover:underline"
            >
              {t("telegram.close")}
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
