"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";
import { useI18n } from "@/components/LocaleProvider";

export function AdminFilters({
  doctors,
}: {
  doctors: { id: string; name: string }[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();

  const date = params.get("date") ?? "";
  const doctor = params.get("doctor") ?? "";
  const status = params.get("status") ?? "";

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.replace(query ? "/admin?" + query : "/admin");
  }

  const hasFilters = Boolean(date || doctor || status);

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink-soft">
        <Filter className="h-4 w-4" />
        {t("admin.subtitle")}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="filter-date">
            {t("admin.filterDate")}
          </label>
          <input
            id="filter-date"
            type="date"
            className="field"
            value={date}
            onChange={(event) => update("date", event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="filter-doctor">
            {t("admin.filterDoctor")}
          </label>
          <select
            id="filter-doctor"
            className="field"
            value={doctor}
            onChange={(event) => update("doctor", event.target.value)}
          >
            <option value="">{t("admin.allDoctors")}</option>
            {doctors.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="filter-status">
            {t("admin.filterStatus")}
          </label>
          <select
            id="filter-status"
            className="field"
            value={status}
            onChange={(event) => update("status", event.target.value)}
          >
            <option value="">{t("admin.all")}</option>
            <option value="pending">{t("status.pending")}</option>
            <option value="arrived">{t("status.arrived")}</option>
            <option value="cancelled">{t("status.cancelled")}</option>
            <option value="no_show">{t("status.no_show")}</option>
          </select>
        </div>
      </div>

      {hasFilters ? (
        <button
          type="button"
          onClick={() => router.replace("/admin")}
          className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-mute transition-colors hover:text-clay"
        >
          <X className="h-3.5 w-3.5" />
          {t("admin.clear")}
        </button>
      ) : null}
    </div>
  );
}
