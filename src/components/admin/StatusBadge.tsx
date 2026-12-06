"use client";

import { useI18n } from "@/components/LocaleProvider";
import type { AppointmentStatus } from "@/db/schema";

const TONES: Record<AppointmentStatus, string> = {
  pending: "bg-gold-soft text-gold border-gold/30",
  arrived: "bg-forest-soft text-forest-deep border-forest/30",
  cancelled: "bg-clay-soft text-clay border-clay/30",
  no_show: "bg-paper-deep text-ink-soft border-line-strong",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { t } = useI18n();

  return (
    <span className={["pill border", TONES[status]].join(" ")}>
      {t("status." + status as never)}
    </span>
  );
}
