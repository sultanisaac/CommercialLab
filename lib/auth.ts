import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { getUserByEmail, getUserById, saveUser } from "@/lib/db/repositories";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
  type UserRole,
} from "@/lib/sessionToken";
import type { Locale } from "@/lib/i18n";
import type { User } from "@/lib/types";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  lang: Locale;
  company?: string;
  npwp?: string;
  tier: User["tier"];
  creditsHours: number;
  creditBalanceIdr: number;
  totalBookedHours: number;
  referralCode: string;
}

export function sanitizeUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    lang: user.lang,
    company: user.company,
    npwp: user.npwp,
    tier: user.tier,
    creditsHours: user.creditsHours,
    creditBalanceIdr: user.creditBalanceIdr,
    totalBookedHours: user.totalBookedHours,
    referralCode: user.referralCode,
  };
}

export async function verifyCredentials(email: string, password: string): Promise<User | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}

export async function createClientUser(input: {
  email: string;
  password: string;
  name: string;
  phone: string;
  company?: string;
  npwp?: string;
  lang: Locale;
}): Promise<User> {
  const existing = await getUserByEmail(input.email);
  if (existing) {
    throw new Error("EMAIL_EXISTS");
  }
  const hash = await bcrypt.hash(input.password, 8);
  const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const refPrefix = input.name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "CLAB";
  const user: User = {
    id,
    email: input.email.toLowerCase().trim(),
    passwordHash: hash,
    name: input.name.trim(),
    phone: input.phone.trim(),
    role: "client",
    lang: input.lang,
    company: input.company?.trim() || undefined,
    npwp: input.npwp?.trim() || undefined,
    tier: "Standard",
    creditsHours: 0,
    creditBalanceIdr: 0,
    totalBookedHours: 0,
    referralCode: `${refPrefix}${Math.floor(100 + Math.random() * 899)}`,
    createdAt: new Date().toISOString(),
  };
  await saveUser(user);
  return user;
}

export async function createSessionCookie(user: User, response: NextResponse): Promise<void> {
  const sid = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const store = getStore();
  await store.set(
    `session:${sid}`,
    { userId: user.id, role: user.role, expires: exp },
    SESSION_TTL_SECONDS
  );

  const token = await signSessionToken({ sid, uid: user.id, role: user.role, exp });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySessionCookie(response: NextResponse): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (payload?.sid) {
    await getStore().del(`session:${payload.sid}`);
  }
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const store = getStore();
  const storedSession = await store.get<{ userId: string; role: UserRole; expires: number }>(
    `session:${payload.sid}`
  );

  // In Upstash Redis mode, enforce server side session presence and refresh sliding TTL
  if (store.mode === "upstash") {
    if (!storedSession) return null;
    await store.set(
      `session:${payload.sid}`,
      {
        userId: payload.uid,
        role: payload.role,
        expires: Date.now() + SESSION_TTL_SECONDS * 1000,
      },
      SESSION_TTL_SECONDS
    );
  } else if (storedSession) {
    await store.set(
      `session:${payload.sid}`,
      {
        userId: payload.uid,
        role: payload.role,
        expires: Date.now() + SESSION_TTL_SECONDS * 1000,
      },
      SESSION_TTL_SECONDS
    );
  }

  const user = await getUserById(payload.uid);
  return user;
}

export async function requireApiRole(
  allowedRoles: UserRole[]
): Promise<{ user: User } | { error: NextResponse }> {
  const user = await getCurrentSessionUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (!allowedRoles.includes(user.role)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { user };
}

