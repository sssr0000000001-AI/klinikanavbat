"use client";

import { useState } from "react";
import { CalendarX2, Loader2, Search } from "lucide-react";
import { useI18n } from "@/components/LocaleProvider";
import { formatDateLong } from "@/lib/clinic";
import type { LookupResult } from "@/lib/types";

export function CheckLookup() {
  const { t, locale, specialty } = useI18n();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState<"notFound" | "invalid" | null>(null);
  const [loading, setLoading] = useState(false);

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);

    const clean = code.trim().toUpperCase();
    if (!/^NV-\d{4}$/.test(clean)) {
      setError("invalid");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/appointments/code?code=" + encodeURIComponent(clean), {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        setError("notFound");
        return;
      }
      setResult(data.appointment as LookupResult);
    } catch {
      setError("notFound");
    } finally {
      setLoading(false);
    }
  }

  const statusTone =
    result?.status === "arrived"
      ? "bg-forest-soft text-forest-deep"
      : result?.status === "cancelled"
        ? "bg-clay-soft text-clay"
        : result?.status === "no_show"
          ? "bg-paper-deep text-ink-soft"
          : "bg-gold-soft text-gold";

  return (
    <div className="space-y-5">
      <form onSubmit={lookup} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="lookup-code">
            {t("check.codeLabel")}
          </label>
          <input
            id="lookup-code"
            className={["field", "font-display tracking-[0.12em]", error ? "field-error" : ""].join(" ")}
            placeholder={t("check.codePlaceholder")}
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              if (error) setError(null);
            }}
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary sm:mb-0">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {t("check.submit")}
        </button>
      </form>

      {error ? (
        <p className="rounded-xl border border-clay/40 bg-clay-soft px-4 py-3 text-sm text-clay">
          {error === "invalid" ? t("error.invalid") : t("check.notFound")}
        </p>
      ) : null}

      {result ? (
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink-mute">
                {t("check.found")}
              </p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-[0.06em]">
                {result.code}
              </p>
            </div>
            <span className={["pill", statusTone].join(" ")}>
              {t("status." + result.status as never)}
            </span>
          </div>

          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2.5">
              <dt className="text-ink-mute">{t("check.doctor")}</dt>
              <dd className="font-medium">{result.doctorName}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2.5">
              <dt className="text-ink-mute">{t("check.specialty")}</dt>
              <dd className="font-medium">{specialty(result.specialtyKey)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2.5">
              <dt className="text-ink-mute">{t("check.date")}</dt>
              <dd className="font-medium">{formatDateLong(result.slotDate, locale)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2.5">
              <dt className="text-ink-mute">{t("check.time")}</dt>
              <dd className="font-medium">{result.slotStart.slice(0, 5)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-2.5">
              <dt className="text-ink-mute">{t("check.patient")}</dt>
              <dd className="font-medium">{result.patientName}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-mute">{t("check.phone")}</dt>
              <dd className="font-medium">{result.phone}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {!result && !error ? (
        <p className="flex items-center gap-2 text-sm text-ink-mute">
          <CalendarX2 className="h-4 w-4" />
          {t("check.subtitle")}
        </p>
      ) : null}
    </div>
  );
}
