import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateBookingPricing } from "@/lib/booking";
import { createPaymentInvoice } from "@/lib/xendit";
import {
  getAllBookings,
  getAllGear,
  getBookingsByUser,
  getSettings,
  getUserByEmail,
  saveBooking,
} from "@/lib/db/repositories";
import { getStore } from "@/lib/db/store";
import { createClientUser, getCurrentSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { getJakartaCompactDate, normalizeLocale } from "@/lib/i18n";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

const createBookingSchema = z.object({
  studioSlug: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startHour: z.number().int().min(7).max(22),
  endHour: z.number().int().min(8).max(23),
  packageSlug: z.string().optional(),
  gearSelections: z
    .array(z.object({ gearId: z.string(), quantity: z.number().int().min(1).max(20) }))
    .default([]),
  crewSelections: z
    .array(z.object({ serviceId: z.string(), units: z.number().int().min(1).max(500) }))
    .default([]),
  clientName: z.string().min(2).max(120),
  clientEmail: z.string().email(),
  clientPhone: z.string().min(8).max(30),
  company: z.string().max(120).optional(),
  npwp: z.string().max(40).optional(),
  guests: z.number().int().min(1).max(60).default(4),
  shootType: z.string().min(2).max(100).default("Commercial Shoot"),
  brief: z.string().max(2000).default(""),
  moodboardUrl: z.string().max(500).optional(),
  promoCode: z.string().max(40).optional(),
  creditsHoursToUse: z.number().int().min(0).max(24).default(0),
  paymentOption: z.enum(["full", "dp50"]).default("full"),
  lang: z.enum(["id", "en"]).default("id"),
  manualConfirm: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const bookings =
    user.role === "admin" || user.role === "staff"
      ? await getAllBookings()
      : await getBookingsByUser(user.id);
  return NextResponse.json({ bookings });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = await checkRateLimit(ip, "bookings_create", 25, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many booking requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all booking fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.endHour <= data.startHour) {
      return NextResponse.json({ error: "End hour must be after start hour." }, { status: 400 });
    }

    const sessionUser = await getCurrentSessionUser();
    const isAdminManual = Boolean(data.manualConfirm && sessionUser?.role === "admin");

    // Resolve or auto-create client account for guest checkout
    let ownerUser = sessionUser && sessionUser.role === "client" ? sessionUser : await getUserByEmail(data.clientEmail);
    let autoCreatedGuest = false;
    if (!ownerUser) {
      const tempPass = `CL${Math.random().toString(36).slice(2, 10)}!`;
      ownerUser = await createClientUser({
        email: data.clientEmail,
        password: tempPass,
        name: data.clientName,
        phone: data.clientPhone,
        company: data.company,
        npwp: data.npwp,
        lang: normalizeLocale(data.lang),
      });
      autoCreatedGuest = true;
    }

    // Recalculate authoritative pricing on the server
    const calc = await calculateBookingPricing({
      studioSlug: data.studioSlug,
      date: data.date,
      startHour: data.startHour,
      endHour: data.endHour,
      packageSlug: data.packageSlug,
      gearSelections: data.gearSelections,
      crewSelections: data.crewSelections,
      promoCode: data.promoCode,
      creditsHoursToUse: sessionUser?.id === ownerUser.id ? data.creditsHoursToUse : 0,
      userTier: ownerUser.tier,
      userAvailableCredits: ownerUser.creditsHours,
      paymentOption: data.paymentOption,
    });

    const settings = await getSettings();
    const holdSeconds = settings.holdMinutes * 60;
    const bookingId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const bookingCode = `CL-${String(Math.floor(3000 + Math.random() * 6999))}`;
    const compact = getJakartaCompactDate(data.date);
    const hours: number[] = [];
    for (let h = data.startHour; h < data.endHour; h++) {
      hours.push(h);
    }

    const allGear = await getAllGear();
    const gearMap = new Map(allGear.map((g) => [g.id, g]));
    const gearChecks = calc.gearLines
      .map((line) => {
        const g = gearMap.get(line.gearId);
        return g ? { gearId: g.id, quantity: line.quantity, maxStock: g.stock } : null;
      })
      .filter((x): x is { gearId: string; quantity: number; maxStock: number } => Boolean(x));

    // Atomically lock slots and gear stock (15 min hold)
    const store = getStore();
    const holdResult = await store.acquireSlotsAndGear({
      studioSlug: data.studioSlug,
      dateCompact: compact,
      hours,
      holdValue: isAdminManual ? bookingId : `hold:${bookingId}`,
      ttlSeconds: isAdminManual ? 365 * 24 * 60 * 60 : holdSeconds,
      gearChecks,
    });

    if (!holdResult.ok) {
      return NextResponse.json(
        {
          error:
            holdResult.conflictReason === "gear"
              ? data.lang === "id"
                ? "Stok peralatan yang dipilih sudah tidak mencukupi untuk jam tersebut."
                : "Selected gear does not have enough stock for the chosen hours."
              : data.lang === "id"
              ? "Salah satu slot jam baru saja dipesan atau sedang ditahan pelanggan lain. Silakan pilih jam lain."
              : "One or more selected hours were just reserved or placed on hold. Please choose another slot.",
          conflict: holdResult,
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const booking: Booking = {
      id: bookingId,
      code: bookingCode,
      userId: ownerUser.id,
      clientName: data.clientName,
      clientEmail: data.clientEmail,
      clientPhone: data.clientPhone,
      company: data.company,
      npwp: data.npwp,
      lang: data.lang,
      studioSlug: calc.studio.slug,
      studioName: calc.studio.name,
      packageSlug: data.packageSlug,
      packageName: calc.packageName,
      date: data.date,
      startHour: data.startHour,
      endHour: data.endHour,
      bufferMinutes: settings.bufferMinutes,
      guests: data.guests,
      shootType: data.shootType,
      brief: data.brief,
      moodboardUrl: data.moodboardUrl,
      gearItems: calc.gearLines,
      crewItems: calc.crewLines,
      pricing: calc.pricing,
      status: isAdminManual ? "confirmed" : "pending",
      paymentStatus: isAdminManual ? "paid" : "pending",
      overtimeMinutes: 0,
      overtimeCharge: 0,
      rescheduleCount: 0,
      assignedStaffId: "usr-staff-1",
      shotList: [],
      prepChecklist: [
        { id: `pr-${Date.now()}-1`, label: "Verify studio lighting kit and power panel", done: false },
        { id: `pr-${Date.now()}-2`, label: "Prepare client welcome room and AC", done: false },
      ],
      holdExpiresAt: isAdminManual
        ? undefined
        : new Date(Date.now() + holdSeconds * 1000).toISOString(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (isAdminManual) {
      await store.confirmSlotsPermanent(data.studioSlug, compact, hours, booking.id);
      await saveBooking(booking);
      return NextResponse.json({ booking, manual: true }, { status: 201 });
    }

    // Create Xendit (or mock) invoice
    const desc =
      data.lang === "id"
        ? `Booking CommercialLab ${bookingCode}: ${calc.studio.name.id} (${data.date})`
        : `CommercialLab Booking ${bookingCode}: ${calc.studio.name.en} (${data.date})`;

    const invoice = await createPaymentInvoice({
      externalId: booking.id,
      bookingId: booking.id,
      userId: ownerUser.id,
      type: "booking",
      amount: calc.pricing.amountDueNow,
      payerEmail: data.clientEmail,
      description: desc,
      lang: data.lang,
      durationSeconds: holdSeconds,
      successPath: `/${data.lang}/book/status/${booking.id}`,
      failurePath: `/${data.lang}/book/status/${booking.id}`,
    });

    booking.invoiceId = invoice.id;
    await saveBooking(booking);

    return NextResponse.json(
      {
        booking,
        invoice,
        autoCreatedGuest,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Booking creation failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

