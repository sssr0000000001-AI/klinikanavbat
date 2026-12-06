import { NextResponse, type NextRequest } from "next/server";
import { BookingError, createAppointment } from "@/lib/booking";

export const dynamic = "force-dynamic";

const STATUS_BY_ERROR: Record<string, number> = {
  invalid: 400,
  slot_past: 400,
  slot_taken: 409,
  no_slots: 400,
  doctor_not_found: 404,
};

export async function POST(request: NextRequest) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  try {
    const result = await createAppointment(body as never);
    return NextResponse.json(
      {
        code: result.code,
        appointment: {
          id: result.appointment.id,
          code: result.appointment.code,
          doctorName: result.appointment.doctorName,
          specialtyKey: result.appointment.specialtyKey,
          room: result.appointment.room,
          slotDate: result.appointment.slotDate,
          slotStart: result.appointment.slotStart,
          status: result.appointment.status,
          patientName: result.appointment.patientName,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BookingError) {
      return NextResponse.json(
        { error: error.code },
        { status: STATUS_BY_ERROR[error.code] ?? 400 },
      );
    }
    console.error("booking failed", error);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
