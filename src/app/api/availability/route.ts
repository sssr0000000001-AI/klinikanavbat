import { NextResponse, type NextRequest } from "next/server";
import { getAvailability, getDoctor } from "@/lib/booking";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const doctorId = params.get("doctorId");
  const date = params.get("date");

  if (!doctorId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const doctor = await getDoctor(doctorId);
  if (!doctor) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const slots = await getAvailability(doctorId, date);
  return NextResponse.json({ slots });
}
