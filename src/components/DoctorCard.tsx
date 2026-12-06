"use client";

import { Check } from "lucide-react";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { useI18n } from "@/components/LocaleProvider";
import type { Doctor } from "@/lib/types";

export function DoctorCard({
  doctor,
  selected,
  onSelect,
}: {
  doctor: Doctor;
  selected?: boolean;
  onSelect?: (doctor: Doctor) => void;
}) {
  const { t, specialty } = useI18n();

  return (
    <button
      type="button"
      onClick={() => onSelect?.(doctor)}
      aria-pressed={selected}
      className={[
        "card flex w-full items-start gap-3.5 p-4 text-left transition-all duration-150",
        selected
          ? "border-forest/60 bg-forest-soft/60 shadow-[0_0_0_1px_var(--color-forest)]"
          : "hover:border-line-strong hover:shadow-[0_16px_34px_-26px_rgba(31,29,25,0.6)]"
      ].join(" ")}
    >
      <DoctorAvatar doctor={doctor} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display text-[1.0625rem] leading-snug font-semibold">
              {doctor.name}
            </p>
            <p className="mt-0.5 text-sm text-ink-soft">{specialty(doctor.specialtyKey)}</p>
          </div>
          {selected ? (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-paper-card">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          ) : null}
        </div>

        {doctor.room ? (
          <p className="mt-2 text-xs text-ink-mute">
            {t("doctors.room")}: {doctor.room}
          </p>
        ) : null}
      </div>
    </button>
  );
}
