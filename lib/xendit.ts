import { getStore } from "@/lib/db/store";
import {
  addAuditLog,
  getBookingById,
  getGalleryByBookingId,
  getGalleryById,
  getInvoiceById,
  getPromoByCode,
  getSettings,
  getUserById,
  recordRevenue,
  saveBooking,
  saveGallery,
  saveInvoice,
  savePromo,
  saveUser,
} from "@/lib/db/repositories";
import { getJakartaCompactDate, getJakartaDateKey, type Locale } from "@/lib/i18n";
import type { Booking, Gallery, Invoice } from "@/lib/types";

export interface CreateXenditInvoiceParams {
  externalId: string;
  bookingId?: string;
  userId: string;
  type: Invoice["type"];
  amount: number;
  payerEmail: string;
  description: string;
  lang: Locale;
  durationSeconds?: number;
  items?: { name: string; quantity: number; price: number }[];
  successPath: string;
  failurePath: string;
  metadata?: Record<string, string | number | boolean>;
}

export async function createPaymentInvoice(params: CreateXenditInvoiceParams): Promise<Invoice> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const secretKey = process.env.XENDIT_SECRET_KEY;
  const duration = params.durationSeconds ?? 900;
  const expiresAt = new Date(Date.now() + duration * 1000).toISOString();
  const amount = Math.max(1000, Math.round(params.amount));

  if (secretKey) {
    try {
      const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
      const res = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          external_id: params.externalId,
          amount,
          currency: "IDR",
          payer_email: params.payerEmail,
          description: params.description,
          invoice_duration: duration,
          success_redirect_url: `${siteUrl}${params.successPath}`,
          failure_redirect_url: `${siteUrl}${params.failurePath}`,
          payment_methods: [
            "QRIS",
            "BCA",
            "BNI",
            "BRI",
            "MANDIRI",
            "PERMATA",
            "OVO",
            "DANA",
            "SHOPEEPAY",
            "LINKAJA",
            "CREDIT_CARD",
          ],
          items: params.items,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const inv: Invoice = {
          id: data.id,
          externalId: params.externalId,
          bookingId: params.bookingId,
          userId: params.userId,
          type: params.type,
          amount,
          currency: "IDR",
          status: "PENDING",
          description: params.description,
          payerEmail: params.payerEmail,
          lang: params.lang,
          invoiceUrl: data.invoice_url,
          isMock: false,
          expiresAt: data.expiry_date || expiresAt,
          metadata: params.metadata,
          createdAt: new Date().toISOString(),
        };
        await saveInvoice(inv);
        return inv;
      }
    } catch {
      // Fall through to prototype mock invoice if network/key fails
    }
  }

  // Prototype Mock Payment Mode
  const mockId = `inv-mock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const inv: Invoice = {
    id: mockId,
    externalId: params.externalId,
    bookingId: params.bookingId,
    userId: params.userId,
    type: params.type,
    amount,
    currency: "IDR",
    status: "PENDING",
    description: params.description,
    payerEmail: params.payerEmail,
    lang: params.lang,
    invoiceUrl: `/${params.lang}/pay/mock/${mockId}`,
    isMock: true,
    expiresAt,
    metadata: params.metadata,
    createdAt: new Date().toISOString(),
  };
  await saveInvoice(inv);
  return inv;
}

export function verifyXenditCallbackToken(headerToken: string | null): boolean {
  const expected = process.env.XENDIT_CALLBACK_TOKEN;
  if (!expected) return true; // Prototype mode allows local webhook simulation
  return headerToken === expected;
}

export interface PaymentEventPayload {
  eventId: string;
  invoiceId: string;
  externalId?: string;
  status: "PAID" | "SETTLED" | "EXPIRED" | "FAILED";
  paymentMethod?: string;
}

export async function processPaymentWebhookEvent(
  event: PaymentEventPayload
): Promise<{ ok: boolean; duplicate?: boolean; booking?: Booking | null; invoice?: Invoice | null }> {
  const store = getStore();
  const idempKey = `webhook:processed:${event.eventId}`;
  const acquired = await store.setNx(idempKey, "1", 30 * 24 * 60 * 60);
  if (!acquired) {
    return { ok: true, duplicate: true };
  }

  const invoice = await getInvoiceById(event.invoiceId);
  if (!invoice) {
    return { ok: false, invoice: null };
  }

  const nowIso = new Date().toISOString();
  const isSuccess = event.status === "PAID" || event.status === "SETTLED";

  invoice.status = isSuccess ? "PAID" : event.status;
  invoice.paymentMethod = event.paymentMethod || invoice.paymentMethod || "QRIS";
  if (isSuccess) {
    invoice.paidAt = nowIso;
  }
  await saveInvoice(invoice);

  // Record revenue for paid invoices
  if (isSuccess) {
    await recordRevenue(getJakartaDateKey(), invoice.amount);
  }

  // Handle non-booking invoice types
  if (invoice.type === "gallery_extension" && isSuccess && invoice.metadata?.galleryId) {
    const gal = await getGalleryById(String(invoice.metadata.galleryId));
    if (gal) {
      const currentExp = new Date(gal.expiresAt).getTime();
      const base = Number.isNaN(currentExp) ? Date.now() : Math.max(Date.now(), currentExp);
      gal.expiresAt = getJakartaDateKey(new Date(base + 30 * 86400000));
      if (gal.status === "expired") gal.status = "delivered";
      gal.updatedAt = nowIso;
      await saveGallery(gal);
    }
    return { ok: true, invoice };
  }

  if (invoice.type === "membership" && isSuccess) {
    const user = await getUserById(invoice.userId);
    const hours = Number(invoice.metadata?.hours ?? 0);
    if (user && hours > 0) {
      user.creditsHours += hours;
      await saveUser(user);
    }
    return { ok: true, invoice };
  }

  if (invoice.type === "voucher" && isSuccess) {
    const user = await getUserById(invoice.userId);
    if (user) {
      user.creditBalanceIdr += invoice.amount;
      await saveUser(user);
    }
    return { ok: true, invoice };
  }

  // Handle booking payment
  const bookingId = invoice.bookingId || event.externalId;
  if (!bookingId) {
    return { ok: true, invoice };
  }

  const booking = await getBookingById(bookingId);
  if (!booking) {
    return { ok: true, invoice };
  }

  const compact = getJakartaCompactDate(booking.date);
  const hours: number[] = [];
  for (let h = booking.startHour; h < booking.endHour; h++) {
    hours.push(h);
  }

  if (invoice.type === "overtime" && isSuccess) {
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return { ok: true, booking, invoice };
  }

  if (invoice.type === "dp_balance" && isSuccess) {
    booking.paymentStatus = "paid";
    booking.pricing.remainingBalance = 0;
    booking.updatedAt = nowIso;
    await saveBooking(booking);
    return { ok: true, booking, invoice };
  }

  if (isSuccess) {
    booking.status = "confirmed";
    booking.paymentStatus = booking.pricing.paymentOption === "dp50" ? "partial" : "paid";
    booking.updatedAt = nowIso;
    await saveBooking(booking);

    // Convert temporary holds into permanent booked slots
    await store.confirmSlotsPermanent(booking.studioSlug, compact, hours, booking.id);

    // Deduct credits used and update booked hours + loyalty tier
    const user = await getUserById(booking.userId);
    if (user) {
      if (booking.pricing.creditsHoursUsed > 0) {
        user.creditsHours = Math.max(0, user.creditsHours - booking.pricing.creditsHoursUsed);
      }
      user.totalBookedHours += booking.endHour - booking.startHour;
      if (user.totalBookedHours >= 150) user.tier = "Black";
      else if (user.totalBookedHours >= 60) user.tier = "Gold";
      else if (user.totalBookedHours >= 20) user.tier = "Silver";
      await saveUser(user);
    }

    // Increment promo usage count
    if (booking.pricing.promoCode) {
      const promo = await getPromoByCode(booking.pricing.promoCode);
      if (promo) {
        promo.usedCount += 1;
        await savePromo(promo);
      }
    }

    // Create empty delivery gallery if not yet created
    const existingGal = await getGalleryByBookingId(booking.id);
    if (!existingGal) {
      const settings = await getSettings();
      const galId = `gal-${booking.code.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
      const newGal: Gallery = {
        id: galId,
        bookingId: booking.id,
        bookingCode: booking.code,
        userId: booking.userId,
        clientName: booking.clientName,
        title: {
          id: `${booking.studioName.id} (${booking.code})`,
          en: `${booking.studioName.en} (${booking.code})`,
        },
        studioSlug: booking.studioSlug,
        status: "waitingFiles",
        proofingLimit: 30,
        selectionSubmitted: false,
        shareToken: `${galId}-${Math.random().toString(36).slice(2, 8)}`,
        shareEnabled: false,
        shareAllowDownloads: false,
        expiresAt: getJakartaDateKey(new Date(Date.now() + settings.galleryRetentionDays * 86400000)),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await saveGallery(newGal);
    }
  } else {
    // Expired or failed: release holds and gear stock
    booking.status = event.status === "EXPIRED" ? "expired" : "cancelled";
    booking.paymentStatus = event.status === "EXPIRED" ? "expired" : "failed";
    booking.updatedAt = nowIso;
    await saveBooking(booking);

    await store.releaseSlotsAndGear(
      booking.studioSlug,
      compact,
      hours,
      `hold:${booking.id}`,
      booking.gearItems.map((g) => ({ gearId: g.gearId, quantity: g.quantity }))
    );
  }

  return { ok: true, booking, invoice };
}

export async function triggerInvoiceRefund(
  invoiceId: string,
  mode: "original" | "credit",
  actor: { id: string; name: string }
): Promise<{ ok: boolean; error?: string }> {
  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) return { ok: false, error: "Invoice not found" };

  const nowIso = new Date().toISOString();
  const secretKey = process.env.XENDIT_SECRET_KEY;

  if (mode === "original" && secretKey && !invoice.isMock) {
    try {
      const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
      await fetch("https://api.xendit.co/refunds", {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          invoice_id: invoice.id,
          amount: invoice.amount,
          reason: "REQUESTED_BY_CUSTOMER",
        }),
      });
    } catch {
      // Proceed with marking refunded in ledger
    }
  }

  invoice.status = "REFUNDED";
  invoice.refundedAt = nowIso;
  await saveInvoice(invoice);

  if (mode === "credit") {
    const user = await getUserById(invoice.userId);
    if (user) {
      user.creditBalanceIdr += invoice.amount;
      await saveUser(user);
    }
  }

  if (invoice.bookingId) {
    const booking = await getBookingById(invoice.bookingId);
    if (booking) {
      booking.status = "refunded";
      booking.paymentStatus = "refunded";
      booking.updatedAt = nowIso;
      await saveBooking(booking);

      const hours: number[] = [];
      for (let h = booking.startHour; h < booking.endHour; h++) hours.push(h);
      await getStore().releaseSlotsAndGear(
        booking.studioSlug,
        getJakartaCompactDate(booking.date),
        hours,
        booking.id,
        booking.gearItems.map((g) => ({ gearId: g.gearId, quantity: g.quantity }))
      );
    }
  }

  await addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: "admin",
    action: "INVOICE_REFUND",
    targetType: "invoice",
    targetId: invoice.id,
    summary: `Refunded ${invoice.amount} IDR via ${mode} mode.`,
  });

  return { ok: true };
}

