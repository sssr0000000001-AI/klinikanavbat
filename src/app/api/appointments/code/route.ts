import { NextResponse, type NextRequest } from "next/server";
import { findByCode } from "@/lib/booking";
import { maskPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase() ?? "";
  if (!/^NV-\d{4}$/.test(code)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const appointment = await findByCode(code);
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return NextResponse.json({
    appointment: {
      code: appointment.code,
      status: appointment.status,
      doctorName: appointment.doctorName,
      specialtyKey: appointment.specialtyKey,
      room: appointment.room,
      slotDate: appointment.slotDate,
      slotStart: appointment.slotStart,
      patientName: appointment.patientName,
      phone: maskPhone(appointment.phone),
    },
  });
}
