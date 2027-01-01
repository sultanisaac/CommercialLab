import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addAuditLog,
  getBookingById,
  getGearById,
  getSettings,
  getStudioBySlug,
  getUserById,
  saveBooking,
  saveUser,
} from "@/lib/db/repositories";
import { getStore } from "@/lib/db/store";
import { getCurrentSessionUser } from "@/lib/auth";
import { createPaymentInvoice } from "@/lib/xendit";
import { getJakartaCompactDate } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = await getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  return NextResponse.json(
    { booking },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

const patchSchema = z.object({
  action: z.enum([
    "reschedule",
    "cancel",
    "addGear",
    "updateShotList",
    "updatePrep",
    "checkIn",
    "checkOut",
    "logOvertime",
    "adminStatus",
    "staffNotes",
  ]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startHour: z.number().int().min(7).max(22).optional(),
  endHour: z.number().int().min(8).max(23).optional(),
  gearId: z.string().optional(),
  quantity: z.number().int().min(1).max(10).optional(),
  shotList: z
    .array(z.object({ id: z.string(), title: z.string(), notes: z.string(), done: z.boolean() }))
    .optional(),
  brief: z.string().max(2000).optional(),
  prepChecklist: z
    .array(z.object({ id: z.string(), label: z.string(), done: z.boolean() }))
    .optional(),
  overtimeMinutes: z.number().int().min(30).max(240).optional(),
  status: z
    .enum(["pending", "confirmed", "checkedIn", "completed", "cancelled", "expired", "refunded"])
    .optional(),
  staffNotes: z.string().max(2000).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const booking = await getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const isOwner = booking.userId === user.id;
  const isStaffOrAdmin = user.role === "staff" || user.role === "admin";
  if (!isOwner && !isStaffOrAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();
  const store = getStore();

  if (data.action === "updateShotList") {
    if (data.shotList) booking.shotList = data.shotList;
    if (data.brief !== undefined) booking.brief = data.brief;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return NextResponse.json({ booking });
  }

  if (data.action === "updatePrep" && isStaffOrAdmin) {
    if (data.prepChecklist) booking.prepChecklist = data.prepChecklist;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return NextResponse.json({ booking });
  }

  if (data.action === "staffNotes" && isStaffOrAdmin) {
    booking.staffNotes = data.staffNotes ?? "";
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return NextResponse.json({ booking });
  }

  if (data.action === "checkIn" && isStaffOrAdmin) {
    booking.status = "checkedIn";
    booking.checkedInAt = nowIso;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    await addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "BOOKING_CHECKIN",
      targetType: "booking",
      targetId: booking.id,
      summary: `Checked in ${booking.code} (${booking.clientName}).`,
    });
    return NextResponse.json({ booking });
  }

  if (data.action === "checkOut" && isStaffOrAdmin) {
    booking.status = "completed";
    booking.checkedOutAt = nowIso;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    await addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "BOOKING_CHECKOUT",
      targetType: "booking",
      targetId: booking.id,
      summary: `Completed session ${booking.code}.`,
    });
    return NextResponse.json({ booking });
  }

  if (data.action === "logOvertime" && isStaffOrAdmin) {
    const mins = data.overtimeMinutes ?? 30;
    const studio = await getStudioBySlug(booking.studioSlug);
    const settings = await getSettings();
    const blocks = Math.ceil(mins / 30);
    const hourlyRate = studio?.weekdayRate ?? 500000;
    const charge = Math.round(blocks * 0.5 * hourlyRate * settings.overtimeMultiplier);

    const inv = await createPaymentInvoice({
      externalId: `${booking.id}-ot-${Date.now()}`,
      bookingId: booking.id,
      userId: booking.userId,
      type: "overtime",
      amount: charge,
      payerEmail: booking.clientEmail,
      description: `CommercialLab Overtime ${mins} min (${booking.code})`,
      lang: booking.lang,
      durationSeconds: 3600 * 24,
      successPath: `/${booking.lang}/client/bookings/${booking.id}`,
      failurePath: `/${booking.lang}/client/bookings/${booking.id}`,
    });

    booking.overtimeMinutes += mins;
    booking.overtimeCharge += charge;
    booking.overtimeInvoiceId = inv.id;
    booking.updatedAt = nowIso;
    await saveBooking(booking);

    await addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "BOOKING_OVERTIME",
      targetType: "booking",
      targetId: booking.id,
      summary: `Logged ${mins} min overtime (${charge} IDR) for ${booking.code}.`,
    });

    return NextResponse.json({ booking, overtimeInvoice: inv });
  }

  if (data.action === "addGear" && data.gearId) {
    const gear = await getGearById(data.gearId);
    if (!gear) return NextResponse.json({ error: "Gear not found" }, { status: 404 });
    const qty = data.quantity ?? 1;
    const duration = booking.endHour - booking.startHour;
    const unitRate = Math.min(gear.sessionRate, gear.hourlyRate * duration);
    const subtotal = unitRate * qty;
    booking.gearItems.push({
      gearId: gear.id,
      name: gear.name,
      quantity: qty,
      unitRate,
      subtotal,
    });
    booking.pricing.gearSubtotal += subtotal;
    booking.pricing.taxableSubtotal += subtotal;
    const addedTax = Math.round((subtotal * booking.pricing.taxRate) / 100);
    booking.pricing.taxAmount += addedTax;
    booking.pricing.total += subtotal + addedTax;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return NextResponse.json({ booking });
  }

  if (data.action === "reschedule" && data.date && data.startHour !== undefined && data.endHour !== undefined) {
    const oldCompact = getJakartaCompactDate(booking.date);
    const oldHours: number[] = [];
    for (let h = booking.startHour; h < booking.endHour; h++) oldHours.push(h);

    const newCompact = getJakartaCompactDate(data.date);
    const newHours: number[] = [];
    for (let h = data.startHour; h < data.endHour; h++) newHours.push(h);

    const hold = await store.acquireSlotsAndGear({
      studioSlug: booking.studioSlug,
      dateCompact: newCompact,
      hours: newHours,
      holdValue: booking.id,
      ttlSeconds: 365 * 24 * 60 * 60,
      gearChecks: [],
    });
    if (!hold.ok) {
      return NextResponse.json({ error: "Selected new slots are not available." }, { status: 409 });
    }

    await store.releaseSlotsAndGear(booking.studioSlug, oldCompact, oldHours, booking.id, []);
    await store.confirmSlotsPermanent(booking.studioSlug, newCompact, newHours, booking.id);

    booking.date = data.date;
    booking.startHour = data.startHour;
    booking.endHour = data.endHour;
    booking.rescheduleCount += 1;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return NextResponse.json({ booking });
  }

  if (data.action === "cancel") {
    const sessionTime = new Date(`${booking.date}T${String(booking.startHour).padStart(2, "0")}:00:00+07:00`).getTime();
    const hoursUntil = (sessionTime - Date.now()) / 3600000;
    let creditRefund = 0;
    if (hoursUntil > 72) {
      creditRefund = booking.pricing.amountDueNow;
    } else if (hoursUntil >= 24) {
      creditRefund = Math.round(booking.pricing.amountDueNow * 0.5);
    }

    const compact = getJakartaCompactDate(booking.date);
    const hours: number[] = [];
    for (let h = booking.startHour; h < booking.endHour; h++) hours.push(h);
    await store.releaseSlotsAndGear(
      booking.studioSlug,
      compact,
      hours,
      booking.id,
      booking.gearItems.map((g) => ({ gearId: g.gearId, quantity: g.quantity }))
    );

    booking.status = "cancelled";
    booking.updatedAt = nowIso;
    await saveBooking(booking);

    if (creditRefund > 0) {
      const owner = await getUserById(booking.userId);
      if (owner) {
        owner.creditBalanceIdr += creditRefund;
        await saveUser(owner);
      }
    }

    return NextResponse.json({ booking, creditRefund });
  }

  if (data.action === "adminStatus" && user.role === "admin" && data.status) {
    booking.status = data.status;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    await addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: "admin",
      action: "BOOKING_STATUS_CHANGE",
      targetType: "booking",
      targetId: booking.id,
      summary: `Changed booking ${booking.code} status to ${data.status}.`,
    });
    return NextResponse.json({ booking });
  }

  return NextResponse.json({ error: "Action not permitted" }, { status: 403 });
}

