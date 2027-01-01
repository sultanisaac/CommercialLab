import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { ensureSeeded, getStudios } from "@/lib/db/repositories";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = getStore();
    await ensureSeeded();
    const studios = await getStudios();
    return NextResponse.json(
      {
        ok: true,
        backend: store.mode,
        studiosCount: studios.length,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Health check failed",
      },
      { status: 500 }
    );
  }
}

