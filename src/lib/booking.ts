import { and, asc, eq, ne, type SQL } from "drizzle-orm";
import { z } from "zod";
import { appointments, doctors, type AppointmentStatus } from "@/db/schema";
import { getDb } from "@/lib/db";
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  isSlotInPast,
  isWorkday,
  slotTimes,
  timeToMinutes,
} from "@/lib/clinic";
import { generateCode } from "@/lib/codes";
import { normalizePhone } from "@/lib/phone";
import type { AppointmentWithDoctor, Doctor, SlotState } from "@/lib/types";

export type {
  Appointment,
  AppointmentStatus,
  AppointmentWithDoctor,
  Doctor,
  SlotState,
} from "@/lib/types";

export const bookingInputSchema = z.object({
  doctorId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(32),
  note: z.string().trim().max(500).optional(),
  source: z.enum(["web", "telegram"]).default("web"),
});

/** Input shape: `source` is optional and defaults to "web" inside the schema. */
export type BookingInput = z.input<typeof bookingInputSchema>;

export type BookingErrorCode =
  | "invalid"
  | "slot_past"
  | "slot_taken"
  | "no_slots"
  | "doctor_not_found"
  | "internal";

export class BookingError extends Error {
  constructor(
    public readonly code: BookingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "BookingError";
  }
}

export async function listDoctors(): Promise<Doctor[]> {
  const db = await getDb();
  return db
    .select()
    .from(doctors)
    .where(eq(doctors.isActive, true))
    .orderBy(asc(doctors.sortOrder), asc(doctors.name));
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  const db = await getDb();
  const rows = await db.select().from(doctors).where(eq(doctors.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getAvailability(doctorId: string, date: string): Promise<SlotState[]> {
  const doctor = await getDoctor(doctorId);
  if (!doctor) return [];

  const db = await getDb();
  const taken = await db
    .select({ time: appointments.slotStart })
    .from(appointments)
    .where(
      and(
        eq(appointments.doctorId, doctorId),
        eq(appointments.slotDate, date),
        ne(appointments.status, "cancelled"),
      ),
    );

  const takenSet = new Set(taken.map((row) => row.time.slice(0, 5)));

  return slotTimes(doctor.slotMinutes).map((time) => {
    if (takenSet.has(time)) return { time, available: false, reason: "taken" as const };
    if (isSlotInPast(date, time)) return { time, available: false, reason: "past" as const };
    return { time, available: true, reason: "free" as const };
  });
}

export async function getBookableDates(doctorId: string, days = 14): Promise<string[]> {
  const doctor = await getDoctor(doctorId);
  if (!doctor) return [];
  const db = await getDb();
  const from = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const start = `${from.getUTCFullYear()}-${String(from.getUTCMonth() + 1).padStart(2, "0")}-${String(
    from.getUTCDate(),
  ).padStart(2, "0")}`;

  const booked = await db
    .select({ date: appointments.slotDate })
    .from(appointments)
    .where(and(eq(appointments.doctorId, doctorId), ne(appointments.status, "cancelled")));

  const bookedByDate = new Map<string, number>();
  for (const row of booked) bookedByDate.set(row.date, (bookedByDate.get(row.date) ?? 0) + 1);

  const result: string[] = [];
  for (let i = 0; i < days; i += 1) {
    const date = new Date(Date.UTC(
      Number(start.slice(0, 4)),
      Number(start.slice(5, 7)) - 1,
      Number(start.slice(8, 10)) + i,
    ));
    const iso = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(
      date.getUTCDate(),
    ).padStart(2, "0")}`;
    if (!isWorkday(iso, doctor.workDays)) continue;
    const total = slotTimes(doctor.slotMinutes).length;
    if ((bookedByDate.get(iso) ?? 0) >= total) continue;
    result.push(iso);
  }
  return result;
}

export type CreateAppointmentResult = {
  code: string;
  appointment: AppointmentWithDoctor;
};

/**
 * Creates a booking.
 *
 * Two people tapping the same slot at the same moment is a real scenario, not
 * a theoretical one, so the uniqueness rule lives in the database: a partial
 * unique index covers every status except "cancelled". The insert relies on
 * ON CONFLICT DO NOTHING, which makes the losing request fail atomically
 * instead of racing through a check-then-insert in application code.
 */
export async function createAppointment(rawInput: BookingInput): Promise<CreateAppointmentResult> {
  const parsed = bookingInputSchema.safeParse(rawInput);
  if (!parsed.success) throw new BookingError("invalid", "Invalid booking payload");

  const input = parsed.data;

  const phone = normalizePhone(input.phone);
  if (!phone.ok) throw new BookingError("invalid", "Invalid phone number");

  const doctor = await getDoctor(input.doctorId);
  if (!doctor) throw new BookingError("doctor_not_found", "Doctor not found");

  const time = input.time;
  const minutes = timeToMinutes(time);
  if (minutes < DAY_START_MINUTES || minutes >= DAY_END_MINUTES) {
    throw new BookingError("no_slots", "Time outside working hours");
  }
  if (!slotTimes(doctor.slotMinutes).includes(time)) {
    throw new BookingError("no_slots", "Time is not a valid slot");
  }
  if (!isWorkday(input.date, doctor.workDays)) {
    throw new BookingError("no_slots", "Doctor does not work on this day");
  }
  if (isSlotInPast(input.date, time)) {
    throw new BookingError("slot_past", "Slot is in the past");
  }

  const db = await getDb();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateCode();
    const inserted = await db
      .insert(appointments)
      .values({
        id: crypto.randomUUID(),
        code,
        doctorId: doctor.id,
        patientName: input.name,
        phone: phone.value,
        slotDate: input.date,
        slotStart: `${time}:00`,
        status: "pending",
        note: input.note ?? null,
        source: input.source,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted.length > 0) {
      const appointment = await findById(inserted[0].id);
      if (!appointment) throw new BookingError("internal", "Appointment vanished after insert");
      return { code: appointment.code, appointment };
    }

    // Nothing was written. Either the slot was taken (the common case) or the
    // generated code collided with an existing one (very rare).
    const slot = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctor.id),
          eq(appointments.slotDate, input.date),
          eq(appointments.slotStart, `${time}:00`),
          ne(appointments.status, "cancelled"),
        ),
      )
      .limit(1);

    if (slot.length > 0) throw new BookingError("slot_taken", "Slot is already booked");
  }

  throw new BookingError("internal", "Could not allocate a booking code");
}

export async function findById(id: string): Promise<AppointmentWithDoctor | null> {
  const db = await getDb();
  const rows = await db
    .select({
      appointment: appointments,
      doctorName: doctors.name,
      specialtyKey: doctors.specialtyKey,
      room: doctors.room,
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.id, id))
    .limit(1);

  if (rows.length === 0) return null;
  const { appointment, doctorName, specialtyKey, room } = rows[0];
  return { ...appointment, doctorName, specialtyKey, room };
}

export async function findByCode(code: string): Promise<AppointmentWithDoctor | null> {
  const db = await getDb();
  const rows = await db
    .select({
      appointment: appointments,
      doctorName: doctors.name,
      specialtyKey: doctors.specialtyKey,
      room: doctors.room,
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.code, code.trim().toUpperCase()))
    .limit(1);

  if (rows.length === 0) return null;
  const { appointment, doctorName, specialtyKey, room } = rows[0];
  return { ...appointment, doctorName, specialtyKey, room };
}

export type AppointmentFilters = {
  date?: string;
  doctorId?: string;
  status?: AppointmentStatus;
};

export async function listAppointments(filters: AppointmentFilters = {}): Promise<AppointmentWithDoctor[]> {
  const db = await getDb();
  const conditions: SQL[] = [];
  if (filters.date) conditions.push(eq(appointments.slotDate, filters.date));
  if (filters.doctorId) conditions.push(eq(appointments.doctorId, filters.doctorId));
  if (filters.status) conditions.push(eq(appointments.status, filters.status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      appointment: appointments,
      doctorName: doctors.name,
      specialtyKey: doctors.specialtyKey,
      room: doctors.room,
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(where)
    .orderBy(asc(appointments.slotDate), asc(appointments.slotStart));

  return rows.map(({ appointment, doctorName, specialtyKey, room }) => ({
    ...appointment,
    doctorName,
    specialtyKey,
    room,
  }));
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<AppointmentWithDoctor | null> {
  const db = await getDb();
  await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(eq(appointments.id, id));
  return findById(id);
}
