import type { AppointmentStatus } from "@/db/schema";

export type { AppointmentStatus };

export type Doctor = {
  id: string;
  name: string;
  specialtyKey: string;
  bioUz: string | null;
  bioRu: string | null;
  photo: string | null;
  room: string | null;
  workDays: number[];
  slotMinutes: number;
};

export type Appointment = {
  id: string;
  code: string;
  doctorId: string;
  patientName: string;
  phone: string;
  slotDate: string;
  slotStart: string;
  status: AppointmentStatus;
  note: string | null;
  source: "web" | "telegram";
  createdAt: Date;
};

export type AppointmentWithDoctor = Appointment & {
  doctorName: string;
  specialtyKey: string;
  room: string | null;
};

export type SlotState = {
  time: string;
  available: boolean;
  reason: "free" | "taken" | "past";
};

export type BookedAppointment = {
  id: string;
  code: string;
  doctorName: string;
  specialtyKey: string;
  room: string | null;
  slotDate: string;
  slotStart: string;
  status: AppointmentStatus;
  patientName: string;
};

export type LookupResult = Omit<BookedAppointment, "id"> & { phone: string };
