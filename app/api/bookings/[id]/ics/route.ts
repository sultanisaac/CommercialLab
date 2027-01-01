import { NextRequest, NextResponse } from "next/server";
import { getBookingById } from "@/lib/db/repositories";
import { generateIcsContent } from "@/lib/booking";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = await getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  const ics = generateIcsContent(booking);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="CommercialLab-${booking.code}.ics"`,
    },
  });
}

