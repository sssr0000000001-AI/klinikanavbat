import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { setDbForTesting, type Db } from "@/lib/db";
import {
  BookingError,
  createAppointment,
  getAvailability,
  updateAppointmentStatus,
} from "@/lib/booking";
import { addDays, nowAtClinic } from "@/lib/clinic";

const DOCTOR_ID = "test-doctor";
const client = new PGlite();
const pgliteDb = drizzlePglite(client, { schema });

async function freshDate(): Promise<string> {
  let date = addDays(nowAtClinic().date, 1);
  while (new Date(date + "T00:00:00Z").getUTCDay() === 0) {
    date = addDays(date, 1);
  }
  return date;
}

beforeAll(async () => {
  await migratePglite(pgliteDb, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });
  setDbForTesting(pgliteDb as unknown as Db);

  await pgliteDb.insert(schema.doctors).values({
    id: DOCTOR_ID,
    name: "Test Doctor",
    specialtyKey: "therapy",
    workDays: [0, 1, 2, 3, 4, 5, 6],
    slotMinutes: 30,
    sortOrder: 1,
  });
});

afterAll(async () => {
  await client.close();
});

describe("booking", () => {
  it("creates an appointment and returns a readable code", async () => {
    const date = await freshDate();
    const result = await createAppointment({
      doctorId: DOCTOR_ID,
      date,
      time: "10:00",
      name: "Alisher Karimov",
      phone: "+998901234567",
    });

    expect(result.code).toMatch(/^NV-\d{4}$/);
    expect(result.appointment.status).toBe("pending");
    expect(result.appointment.phone).toBe("+998901234567");
  });

  it("rejects a second booking for the same slot", async () => {
    const date = await freshDate();
    await createAppointment({
      doctorId: DOCTOR_ID,
      date,
      time: "11:00",
      name: "Bekora Ismoilov",
      phone: "+998901234567",
    });

    await expect(
      createAppointment({
        doctorId: DOCTOR_ID,
        date,
        time: "11:00",
        name: "Sora Eshonqulov",
        phone: "+998931234567",
      }),
    ).rejects.toBeInstanceOf(BookingError);
  });

  it("lets only one of two simultaneous requests win the same slot", async () => {
    const date = await freshDate();
    const attempt = (name: string, phone: string) =>
      createAppointment({
        doctorId: DOCTOR_ID,
        date,
        time: "12:00",
        name,
        phone,
      });

    const results = await Promise.allSettled([
      attempt("Jasur Toshev", "+998901234567"),
      attempt("Madina Yuldasheva", "+998931234567"),
    ]);

    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const failure = rejected[0] as PromiseRejectedResult;
    expect(failure.reason).toBeInstanceOf(BookingError);
    expect((failure.reason as BookingError).code).toBe("slot_taken");

    const availability = await getAvailability(DOCTOR_ID, date);
    const taken = availability.filter((slot) => slot.time === "12:00");
    expect(taken).toHaveLength(1);
    expect(taken[0].available).toBe(false);
    expect(taken[0].reason).toBe("taken");
  });

  it("frees the slot again once the booking is cancelled", async () => {
    const date = await freshDate();
    const first = await createAppointment({
      doctorId: DOCTOR_ID,
      date,
      time: "13:00",
      name: "Otabek Nazarov",
      phone: "+998901234567",
    });

    await updateAppointmentStatus(first.appointment.id, "cancelled");

    const second = await createAppointment({
      doctorId: DOCTOR_ID,
      date,
      time: "13:00",
      name: "Zebo Qodirova",
      phone: "+998931234567",
    });

    expect(second.code).toMatch(/^NV-\d{4}$/);
    expect(second.code).not.toBe(first.code);
  });

  it("refuses a slot in the past", async () => {
    await expect(
      createAppointment({
        doctorId: DOCTOR_ID,
        date: "2020-01-01",
        time: "10:00",
        name: "Aziz Raximov",
        phone: "+998901234567",
      }),
    ).rejects.toMatchObject({ code: "slot_past" });
  });

  it("refuses a time outside working hours", async () => {
    const date = await freshDate();
    await expect(
      createAppointment({
        doctorId: DOCTOR_ID,
        date,
        time: "18:00",
        name: "Aziz Raximov",
        phone: "+998901234567",
      }),
    ).rejects.toMatchObject({ code: "no_slots" });
  });

  it("rejects a malformed phone number", async () => {
    const date = await freshDate();
    await expect(
      createAppointment({
        doctorId: DOCTOR_ID,
        date,
        time: "15:00",
        name: "Aziz Raximov",
        phone: "12345",
      }),
    ).rejects.toMatchObject({ code: "invalid" });
  });

  it("refuses a day the doctor does not work on", async () => {
    await pgliteDb.insert(schema.doctors).values({
      id: "weekday-doctor",
      name: "Weekday Doctor",
      specialtyKey: "cardiology",
      workDays: [0, 1, 2, 3, 4],
      slotMinutes: 30,
      sortOrder: 3,
    });

    let saturday = addDays(nowAtClinic().date, 1);
    while (new Date(saturday + "T00:00:00Z").getUTCDay() !== 6) {
      saturday = addDays(saturday, 1);
    }

    await expect(
      createAppointment({
        doctorId: "weekday-doctor",
        date: saturday,
        time: "16:00",
        name: "Aziz Raximov",
        phone: "+998901234567",
      }),
    ).rejects.toMatchObject({ code: "no_slots" });

    await pgliteDb.delete(schema.doctors).where(eq(schema.doctors.id, "weekday-doctor"));
  });

  it("keeps every appointment under the same doctor independent", async () => {
    const date = await freshDate();
    await pgliteDb.insert(schema.doctors).values({
      id: "second-doctor",
      name: "Second Doctor",
      specialtyKey: "pediatrics",
      workDays: [0, 1, 2, 3, 4, 5, 6],
      slotMinutes: 30,
      sortOrder: 2,
    });

    const first = await createAppointment({
      doctorId: DOCTOR_ID,
      date,
      time: "14:00",
      name: "Nodira Saidova",
      phone: "+998901234567",
    });
    const second = await createAppointment({
      doctorId: "second-doctor",
      date,
      time: "14:00",
      name: "Sherzod Aliyev",
      phone: "+998931234567",
    });

    expect(first.appointment.doctorId).toBe(DOCTOR_ID);
    expect(second.appointment.doctorId).toBe("second-doctor");

    await pgliteDb.delete(schema.doctors).where(eq(schema.doctors.id, "second-doctor"));
  });
});
