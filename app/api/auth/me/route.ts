import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getCurrentSessionUser, sanitizeUser } from "@/lib/auth";
import { saveUser } from "@/lib/db/repositories";
import { LANG_COOKIE, isLocale } from "@/lib/i18n";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: sanitizeUser(user) });
}

const updateProfileSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  phone: z.string().min(8).max(30).optional(),
  company: z.string().max(120).optional(),
  npwp: z.string().max(40).optional(),
  lang: z.enum(["id", "en"]).optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

export async function PATCH(request: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile data." }, { status: 400 });
    }

    const updated = {
      ...user,
      name: parsed.data.name ?? user.name,
      phone: parsed.data.phone ?? user.phone,
      company: parsed.data.company !== undefined ? parsed.data.company : user.company,
      npwp: parsed.data.npwp !== undefined ? parsed.data.npwp : user.npwp,
      lang: parsed.data.lang ?? user.lang,
      passwordHash: parsed.data.newPassword
        ? await bcrypt.hash(parsed.data.newPassword, 8)
        : user.passwordHash,
    };

    await saveUser(updated);
    const res = NextResponse.json({ user: sanitizeUser(updated) });
    if (parsed.data.lang && isLocale(parsed.data.lang)) {
      res.cookies.set(LANG_COOKIE, parsed.data.lang, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return res;
  } catch {
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

