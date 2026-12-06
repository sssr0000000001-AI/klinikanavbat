import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const doctors = pgTable("doctors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  /** Key used by the dictionary so the specialty reads correctly in both languages. */
  specialtyKey: text("specialty_key").notNull(),
  bioUz: text("bio_uz"),
  bioRu: text("bio_ru"),
  photo: text("photo"),
  room: text("room"),
  /** 0 = Monday ... 6 = Sunday */
  workDays: integer("work_days").array().notNull().default(sql`ARRAY[1,2,3,4,5]`),
  slotMinutes: integer("slot_minutes").notNull().default(30),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export const appointmentStatus = ["pending", "arrived", "cancelled", "no_show"] as const;
export type AppointmentStatus = (typeof appointmentStatus)[number];

export const appointmentSource = ["web", "telegram"] as const;
export type AppointmentSource = (typeof appointmentSource)[number];

export const appointments = pgTable(
  "appointments",
  {
    id: text("id").primaryKey(),
    code: text("code").notNull(),
    doctorId: text("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    patientName: text("patient_name").notNull(),
    phone: text("phone").notNull(),
    /** Calendar day inside the clinic timezone, stored as YYYY-MM-DD. */
    slotDate: date("slot_date", { mode: "string" }).notNull(),
    /** Slot start inside the clinic timezone, stored as HH:MM:SS. */
    slotStart: time("slot_start").notNull(),
    status: text("status", { enum: appointmentStatus }).notNull().default("pending"),
    note: text("note"),
    source: text("source", { enum: appointmentSource }).notNull().default("web"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("appointments_code_uniq").on(t.code),
    // The database is the single source of truth for "one patient per slot".
    // Cancelled rows release the slot, every other status keeps it occupied.
    uniqueIndex("appointments_slot_uniq")
      .on(t.doctorId, t.slotDate, t.slotStart)
      .where(sql`status <> 'cancelled'`),
    index("appointments_date_idx").on(t.slotDate),
    index("appointments_doctor_idx").on(t.doctorId),
  ],
);
