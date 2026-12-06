import type { Locale } from "@/lib/i18n/types";

/**
 * Clinic timezone. Uzbekistan abolished DST in 2008, so the offset is a fixed
 * UTC+5 and we deliberately avoid pulling a timezone library for it.
 */
export const CLINIC_TZ = "Asia/Tashkent";
export const CLINIC_UTC_OFFSET_MINUTES = 300;

export const DAY_START_MINUTES = 9 * 60;
export const DAY_END_MINUTES = 17 * 60;
export const SLOT_MINUTES = 30;

/** A slot must start at least this many minutes from now, so the patient can actually arrive. */
export const LEAD_TIME_MINUTES = 30;

export function slotTimes(slotMinutes: number = SLOT_MINUTES): string[] {
  const times: string[] = [];
  for (let m = DAY_START_MINUTES; m < DAY_END_MINUTES; m += slotMinutes) {
    times.push(minutesToTime(m));
  }
  return times;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Current date and time as seen from the clinic, not from the server. */
export function nowAtClinic(): { date: string; time: string; minutes: number } {
  const shifted = new Date(Date.now() + CLINIC_UTC_OFFSET_MINUTES * 60_000);
  const date = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(
    shifted.getUTCDate(),
  ).padStart(2, "0")}`;
  const minutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  return { date, time: minutesToTime(minutes), minutes };
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const base = Date.UTC(y, m - 1, d);
  const next = new Date(base + days * 86_400_000);
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(
    next.getUTCDate(),
  ).padStart(2, "0")}`;
}

/** Weekday index used by the seed data: 0 = Monday ... 6 = Sunday. */
export function weekdayIndex(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return (jsDay + 6) % 7;
}

export function isWorkday(date: string, workDays: number[]): boolean {
  return workDays.includes(weekdayIndex(date));
}

/** Instant of a slot in absolute time, used for the "no booking in the past" rule. */
export function slotInstant(date: string, time: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - CLINIC_UTC_OFFSET_MINUTES * 60_000;
}

export function isSlotInPast(date: string, time: string): boolean {
  return slotInstant(date, time) <= Date.now() + LEAD_TIME_MINUTES * 60_000;
}

const MONTHS_UZ = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

const MONTHS_RU = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const WEEKDAYS_UZ = [
  "dushanba",
  "seshanba",
  "chorshanba",
  "payshanba",
  "juma",
  "shanba",
  "yakshanba",
];

const WEEKDAYS_RU = [
  "понедельник",
  "вторник",
  "среда",
  "четверг",
  "пятница",
  "суббота",
  "воскресенье",
];

const WEEKDAYS_SHORT_UZ = ["Dush", "Sesh", "Chor", "Pay", "Jum", "Shan", "Yak"];
const WEEKDAYS_SHORT_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function formatDateLong(date: string, locale: Locale): string {
  const [, month, day] = date.split("-").map(Number);
  const index = Math.max(0, Math.min(11, month - 1));
  const weekday = WEEKDAYS_UZ[weekdayIndex(date)];

  if (locale === "ru") {
    return day + " " + MONTHS_RU[index] + ", " + WEEKDAYS_RU[weekdayIndex(date)];
  }
  return day + "-" + MONTHS_UZ[index] + ", " + weekday;
}

export function formatDateShort(date: string, locale: Locale): string {
  const [, month, day] = date.split("-").map(Number);
  const index = Math.max(0, Math.min(11, month - 1));
  return locale === "ru" ? day + " " + MONTHS_RU[index] : day + "-" + MONTHS_UZ[index];
}

export function formatDateWithWeekday(date: string, locale: Locale): { day: string; weekday: string } {
  const [, , day] = date.split("-").map(Number);
  const index = weekdayIndex(date);
  return {
    day: String(day),
    weekday: locale === "ru" ? WEEKDAYS_SHORT_RU[index] : WEEKDAYS_SHORT_UZ[index],
  };
}
