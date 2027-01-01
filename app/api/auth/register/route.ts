import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClientUser, createSessionCookie, sanitizeUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { normalizeLocale } from "@/lib/i18n";

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().min(8).max(30),
  company: z.string().max(120).optional(),
  lang: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = await checkRateLimit(ip, "auth_register", 15, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill all required fields accurately." }, { status: 400 });
    }

    const user = await createClientUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      phone: parsed.data.phone,
      company: parsed.data.company,
      lang: normalizeLocale(parsed.data.lang),
    });

    const response = NextResponse.json({ user: sanitizeUser(user) }, { status: 201 });
    await createSessionCookie(user, response);
    return response;
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }
}

