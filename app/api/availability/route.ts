import { NextRequest, NextResponse } from "next/server";
import { getStudioAvailability } from "@/lib/booking";
import { getJakartaDateKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const studio = searchParams.get("studio") || "cyclorama";
  const date = searchParams.get("date") || getJakartaDateKey();

  const data = await getStudioAvailability(studio, date);
  if (!data) {
    return NextResponse.json({ error: "Studio not found" }, { status: 404 });
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

