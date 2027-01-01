import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSessionCookie, sanitizeUser, verifyCredentials } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = await checkRateLimit(ip, "auth_login", 30, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const user = await verifyCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({ user: sanitizeUser(user) });
    await createSessionCookie(user, response);
    return response;
  } catch {
    return NextResponse.json({ error: "Failed to process login." }, { status: 500 });
  }
}

