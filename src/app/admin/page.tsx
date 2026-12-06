import Link from "next/link";
import { CalendarDays, LogOut, Phone, User } from "lucide-react";
import { logoutAction, updateStatusAction } from "@/app/admin/actions";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/admin-auth";
import { listAppointments, listDoctors } from "@/lib/booking";
import { formatDateLong } from "@/lib/clinic";
import { getLocale, translate, type TranslationKey } from "@/lib/i18n";
import type { AppointmentStatus } from "@/db/schema";

export const dynamic = "force-dynamic";

const STATUSES: AppointmentStatus[] = ["pending", "arrived", "cancelled", "no_show"];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; doctor?: string; status?: string }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const locale = await getLocale();
  const t = (key: TranslationKey) => translate(locale, key);

  const doctors = await listDoctors();
  const status = STATUSES.includes(params.status as AppointmentStatus)
    ? (params.status as AppointmentStatus)
    : undefined;

  const filters = {
    date: params.date || undefined,
    doctorId: params.doctor || undefined,
    status,
  };

  const [appointments, dayAppointments] = await Promise.all([
    listAppointments(filters),
    listAppointments({ date: filters.date, doctorId: filters.doctorId }),
  ]);

  const stats = {
    total: dayAppointments.length,
    pending: dayAppointments.filter((item) => item.status === "pending").length,
    arrived: dayAppointments.filter((item) => item.status === "arrived").length,
    cancelled: dayAppointments.filter((item) => item.status === "cancelled").length,
    no_show: dayAppointments.filter((item) => item.status === "no_show").length,
  };

  const statCards = [
    { label: t("admin.stats.total"), value: stats.total, tone: "text-ink" },
    { label: t("admin.stats.pending"), value: stats.pending, tone: "text-gold" },
    { label: t("admin.stats.arrived"), value: stats.arrived, tone: "text-forest" },
    { label: t("admin.stats.cancelled"), value: stats.cancelled, tone: "text-clay" },
    { label: t("admin.stats.no_show"), value: stats.no_show, tone: "text-ink-soft" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">{t("admin.title")}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {filters.date ? formatDateLong(filters.date, locale) : t("admin.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" className="btn btn-quiet text-sm">
            {t("nav.home")}
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-quiet text-sm">
              <LogOut className="h-4 w-4" />
              {t("admin.signOut")}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {statCards.map((card) => (
          <div key={card.label} className="card px-4 py-3">
            <p className={["font-display text-2xl font-semibold", card.tone].join(" ")}>
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-ink-mute">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <AdminFilters doctors={doctors.map((item) => ({ id: item.id, name: item.name }))} />
      </div>

      <section className="mt-6 space-y-3">
        {appointments.length === 0 ? (
          <p className="card p-8 text-center text-sm text-ink-soft">{t("admin.empty")}</p>
        ) : (
          appointments.map((appointment) => (
            <article key={appointment.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl font-semibold">
                      {appointment.slotStart.slice(0, 5)}
                    </span>
                    <StatusBadge status={appointment.status} />
                    {appointment.source === "telegram" ? (
                      <span className="pill border border-line bg-paper-deep text-ink-mute">
                        {t("admin.sourceTelegram")}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium">
                    <User className="h-3.5 w-3.5 text-ink-mute" />
                    {appointment.patientName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                    <Phone className="h-3.5 w-3.5 text-ink-mute" />
                    {appointment.phone}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                    <CalendarDays className="h-3.5 w-3.5 text-ink-mute" />
                    {appointment.doctorName} · {appointment.slotDate}
                  </p>
                  {appointment.note ? (
                    <p className="mt-2 rounded-lg bg-paper-deep/70 px-3 py-2 text-xs text-ink-soft">
                      {appointment.note}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {appointment.status !== "arrived" ? (
                    <form action={updateStatusAction}>
                      <input type="hidden" name="id" value={appointment.id} />
                      <input type="hidden" name="status" value="arrived" />
                      <button type="submit" className="btn btn-primary text-sm">
                        {t("admin.markArrived")}
                      </button>
                    </form>
                  ) : null}

                  {appointment.status === "pending" ? (
                    <>
                      <form action={updateStatusAction}>
                        <input type="hidden" name="id" value={appointment.id} />
                        <input type="hidden" name="status" value="no_show" />
                        <button type="submit" className="btn btn-quiet text-sm">
                          {t("admin.markNoShow")}
                        </button>
                      </form>
                      <form action={updateStatusAction}>
                        <input type="hidden" name="id" value={appointment.id} />
                        <input type="hidden" name="status" value="cancelled" />
                        <button type="submit" className="btn btn-quiet text-sm">
                          {t("admin.cancel")}
                        </button>
                      </form>
                    </>
                  ) : null}

                  {appointment.status !== "pending" ? (
                    <form action={updateStatusAction}>
                      <input type="hidden" name="id" value={appointment.id} />
                      <input type="hidden" name="status" value="pending" />
                      <button type="submit" className="btn btn-quiet text-sm">
                        {t("admin.restore")}
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
