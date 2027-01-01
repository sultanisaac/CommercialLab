import { getStore } from "@/lib/db/store";
import {
  ensureSeeded,
  getAllGear,
  getPackageBySlug,
  getPromoByCode,
  getSettings,
  getStudioBySlug,
  getStudios,
} from "@/lib/db/repositories";
import { SEED_CREW_SERVICES } from "@/data/seed/servicesAndPackages";
import {
  getJakartaCompactDate,
  getJakartaDateKey,
  getJakartaHourNow,
} from "@/lib/i18n";
import type {
  Booking,
  BookingCrewLine,
  BookingGearLine,
  MembershipTier,
  Studio,
  StudioSettings,
} from "@/lib/types";

// Sample Indonesian public holidays for peak pricing accuracy
const ID_PUBLIC_HOLIDAYS = new Set([
  "2027-01-01",
  "2027-02-06",
  "2027-03-09",
  "2027-03-10",
  "2027-03-11",
  "2027-03-26",
  "2027-05-01",
  "2027-05-17",
  "2027-06-01",
  "2027-08-17",
  "2027-12-25",
]);

export type SlotState = "available" | "held" | "booked" | "blocked" | "past";

export interface HourSlotAvailability {
  hour: number;
  state: SlotState;
  rate: number;
  isPeak: boolean;
  isOffPeak: boolean;
  refId?: string;
}

export function isWeekendOrHoliday(dateKey: string): boolean {
  if (ID_PUBLIC_HOLIDAYS.has(dateKey)) return true;
  const d = new Date(`${dateKey}T12:00:00+07:00`);
  const day = d.getUTCDay();
  return day === 0 || day === 6;
}

export function getHourRateInfo(
  studio: Studio,
  dateKey: string,
  hour: number,
  settings: StudioSettings
): { baseRate: number; effectiveRate: number; isPeak: boolean; isOffPeak: boolean; discount: number } {
  const weekend = isWeekendOrHoliday(dateKey);
  const isPeak = weekend || hour >= settings.peakStartHour;
  const isOffPeak = !weekend && hour >= settings.openHour && hour < 10;

  if (isPeak) {
    return {
      baseRate: studio.weekendPeakRate,
      effectiveRate: studio.weekendPeakRate,
      isPeak: true,
      isOffPeak: false,
      discount: 0,
    };
  }

  const baseRate = studio.weekdayRate;
  const discount = isOffPeak ? Math.round((baseRate * settings.offPeakDiscountPercent) / 100) : 0;
  return {
    baseRate,
    effectiveRate: baseRate - discount,
    isPeak: false,
    isOffPeak,
    discount,
  };
}

export async function getStudioAvailability(
  studioSlug: string,
  dateKey: string
): Promise<{
  studio: Studio;
  date: string;
  slots: HourSlotAvailability[];
  gearAvailability: Record<string, Record<number, number>>;
} | null> {
  await ensureSeeded();
  const studio = await getStudioBySlug(studioSlug);
  if (!studio) return null;
  const settings = await getSettings();
  const store = getStore();
  const compact = getJakartaCompactDate(dateKey);
  const todayKey = getJakartaDateKey();
  const nowHour = getJakartaHourNow();

  const hours: number[] = [];
  for (let h = settings.openHour; h < settings.closeHour; h++) {
    hours.push(h);
  }

  const [slotRawValues, allGear] = await Promise.all([
    Promise.all(
      hours.map((h) => {
        const hh = String(h).padStart(2, "0");
        return store.get<string | number>(`slot:${studioSlug}:${compact}:${hh}`);
      })
    ),
    getAllGear(),
  ]);

  const slots: HourSlotAvailability[] = hours.map((h, idx) => {
    const rawVal = slotRawValues[idx];
    const raw = rawVal != null ? String(rawVal) : null;
    const rateInfo = getHourRateInfo(studio, dateKey, h, settings);

    let state: SlotState = "available";
    if (dateKey < todayKey || (dateKey === todayKey && h <= nowHour)) {
      state = "past";
    } else if (raw) {
      if (raw.startsWith("block:")) {
        state = "blocked";
      } else if (raw.startsWith("hold:")) {
        state = "held";
      } else {
        state = "booked";
      }
    }

    return {
      hour: h,
      state,
      rate: rateInfo.effectiveRate,
      isPeak: rateInfo.isPeak,
      isOffPeak: rateInfo.isOffPeak,
      refId: raw || undefined,
    };
  });

  const gearHashes = await Promise.all(
    allGear.map((gear) => store.hgetall(`gearuse:${gear.id}:${compact}`))
  );

  const gearAvailability: Record<string, Record<number, number>> = {};
  allGear.forEach((gear, idx) => {
    const usedHash = gearHashes[idx] || {};
    const byHour: Record<number, number> = {};
    for (const h of hours) {
      const used = Number(usedHash[String(h)] ?? 0);
      byHour[h] = gear.status === "maintenance" ? 0 : Math.max(0, gear.stock - used);
    }
    gearAvailability[gear.id] = byHour;
  });

  return { studio, date: dateKey, slots, gearAvailability };
}

export async function getNextAvailableSlotsToday(): Promise<
  { studio: Studio; nextHour: number; rate: number; date: string }[]
> {
  await ensureSeeded();
  const studios = await getStudios();
  const today = getJakartaDateKey();
  const tomorrow = getJakartaDateKey(new Date(Date.now() + 86400000));

  const perStudio = await Promise.all(
    studios.map(async (studio) => {
      const avail = await getStudioAvailability(studio.slug, today);
      const first = avail?.slots.find((s) => s.state === "available");
      if (first) {
        return { studio, nextHour: first.hour, rate: first.rate, date: today };
      }
      const nextAvail = await getStudioAvailability(studio.slug, tomorrow);
      const nextSlot = nextAvail?.slots.find((s) => s.state === "available");
      if (nextSlot) {
        return { studio, nextHour: nextSlot.hour, rate: nextSlot.rate, date: tomorrow };
      }
      return null;
    })
  );

  return perStudio.filter(
    (x): x is { studio: Studio; nextHour: number; rate: number; date: string } => Boolean(x)
  );
}

export function getTierDiscountPercent(tier: MembershipTier): number {
  if (tier === "Black") return 15;
  if (tier === "Gold") return 10;
  if (tier === "Silver") return 5;
  return 0;
}

export interface CalculatePriceInput {
  studioSlug: string;
  date: string;
  startHour: number;
  endHour: number;
  packageSlug?: string;
  gearSelections: { gearId: string; quantity: number }[];
  crewSelections: { serviceId: string; units: number }[];
  promoCode?: string;
  creditsHoursToUse?: number;
  userTier?: MembershipTier;
  userAvailableCredits?: number;
  paymentOption: "full" | "dp50";
}

export async function calculateBookingPricing(input: CalculatePriceInput): Promise<{
  studio: Studio;
  packageName?: { id: string; en: string };
  gearLines: BookingGearLine[];
  crewLines: BookingCrewLine[];
  pricing: Booking["pricing"];
  promoError?: string;
}> {
  await ensureSeeded();
  const studio = await getStudioBySlug(input.studioSlug);
  if (!studio) throw new Error("Studio not found");

  const settings = await getSettings();
  const duration = input.endHour - input.startHour;
  if (duration < 1) throw new Error("Invalid slot range");

  const pkg = input.packageSlug ? await getPackageBySlug(input.packageSlug) : null;
  if (!pkg && duration < studio.minHours) {
    throw new Error(`Minimum booking for this studio is ${studio.minHours} hours`);
  }

  let studioBase = 0;
  let peakHours = 0;
  let offPeakHours = 0;
  let offPeakDiscount = 0;
  let packageSubtotal = 0;

  if (pkg) {
    packageSubtotal = pkg.price;
    for (let h = input.startHour; h < input.endHour; h++) {
      const info = getHourRateInfo(studio, input.date, h, settings);
      if (info.isPeak) peakHours += 1;
      if (info.isOffPeak) offPeakHours += 1;
    }
  } else {
    for (let h = input.startHour; h < input.endHour; h++) {
      const info = getHourRateInfo(studio, input.date, h, settings);
      studioBase += info.baseRate;
      offPeakDiscount += info.discount;
      if (info.isPeak) peakHours += 1;
      if (info.isOffPeak) offPeakHours += 1;
    }
  }

  const allGear = await getAllGear();
  const gearMap = new Map(allGear.map((g) => [g.id, g]));
  const gearLines: BookingGearLine[] = [];
  let gearSubtotal = 0;

  for (const sel of input.gearSelections) {
    if (sel.quantity <= 0) continue;
    const item = gearMap.get(sel.gearId);
    if (!item || item.status !== "available") continue;
    const qty = Math.min(sel.quantity, item.stock);
    // Use cheaper of hourly * duration vs session rate
    const unitRate = Math.min(item.sessionRate, item.hourlyRate * duration);
    const subtotal = unitRate * qty;
    gearLines.push({
      gearId: item.id,
      name: item.name,
      quantity: qty,
      unitRate,
      subtotal,
    });
    gearSubtotal += subtotal;
  }

  const serviceMap = new Map(SEED_CREW_SERVICES.map((s) => [s.id, s]));
  const crewLines: BookingCrewLine[] = [];
  let crewSubtotal = 0;
  for (const sel of input.crewSelections) {
    if (sel.units <= 0) continue;
    const svc = serviceMap.get(sel.serviceId);
    if (!svc) continue;
    const units = Math.max(sel.units, svc.minUnits);
    const subtotal = svc.rate * units;
    crewLines.push({
      serviceId: svc.id,
      name: svc.name,
      units,
      unitRate: svc.rate,
      subtotal,
    });
    crewSubtotal += subtotal;
  }

  // Loyalty tier discount applies to studio rental (not packages)
  const tierPct = pkg ? 0 : getTierDiscountPercent(input.userTier ?? "Standard");
  const tierDiscount = Math.round(((studioBase - offPeakDiscount) * tierPct) / 100);

  // Prepaid hour credits apply to weekday studio rate equivalent
  const maxCreditsAllowed = pkg
    ? 0
    : Math.min(
        Math.max(0, input.creditsHoursToUse ?? 0),
        input.userAvailableCredits ?? 0,
        duration
      );
  const creditsDiscount = maxCreditsAllowed * studio.weekdayRate;

  const grossBeforePromo = Math.max(
    0,
    studioBase - offPeakDiscount + packageSubtotal + gearSubtotal + crewSubtotal - tierDiscount - creditsDiscount
  );

  // Promo validation
  let promoDiscount = 0;
  let appliedPromoCode: string | undefined;
  let promoError: string | undefined;
  if (input.promoCode && input.promoCode.trim()) {
    const promo = await getPromoByCode(input.promoCode);
    const today = getJakartaDateKey();
    if (!promo || !promo.active) {
      promoError = "Promo code not found or inactive.";
    } else if (today < promo.validFrom || today > promo.validUntil) {
      promoError = "Promo code is expired.";
    } else if (promo.usedCount >= promo.usageLimit) {
      promoError = "Promo code usage limit reached.";
    } else if (promo.studioSlugs.length > 0 && !promo.studioSlugs.includes(studio.slug)) {
      promoError = "Promo code does not apply to this studio.";
    } else if (grossBeforePromo < promo.minSpend) {
      promoError = `Minimum spend of Rp ${promo.minSpend.toLocaleString("id-ID")} required.`;
    } else {
      appliedPromoCode = promo.code;
      promoDiscount =
        promo.type === "percent"
          ? Math.round((grossBeforePromo * promo.value) / 100)
          : Math.min(promo.value, grossBeforePromo);
    }
  }

  const taxableSubtotal = Math.max(0, grossBeforePromo - promoDiscount);
  const taxAmount = Math.round((taxableSubtotal * settings.taxRatePercent) / 100);
  const total = taxableSubtotal + taxAmount;

  const dpEligible = total > 3000000;
  const paymentOption = input.paymentOption === "dp50" && dpEligible ? "dp50" : "full";
  const amountDueNow = paymentOption === "dp50" ? Math.round(total * 0.5) : total;
  const remainingBalance = total - amountDueNow;

  return {
    studio,
    packageName: pkg?.name,
    gearLines,
    crewLines,
    promoError,
    pricing: {
      studioBase,
      peakHours,
      offPeakHours,
      offPeakDiscount,
      gearSubtotal,
      crewSubtotal,
      packageSubtotal,
      tierDiscount,
      promoCode: appliedPromoCode,
      promoDiscount,
      creditsHoursUsed: maxCreditsAllowed,
      creditsDiscount,
      taxableSubtotal,
      taxRate: settings.taxRatePercent,
      taxAmount,
      total,
      paymentOption,
      amountDueNow,
      remainingBalance,
    },
  };
}

export function generateIcsContent(booking: Booking): string {
  const dt = booking.date.replace(/-/g, "");
  const startH = String(booking.startHour).padStart(2, "0");
  const endH = String(booking.endHour).padStart(2, "0");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CommercialLab Jakarta//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@commerciallab.id`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Jakarta:${dt}T${startH}0000`,
    `DTEND;TZID=Asia/Jakarta:${dt}T${endH}0000`,
    `SUMMARY:CommercialLab ${booking.studioName.en} (${booking.code})`,
    `DESCRIPTION:Booking ${booking.code} for ${booking.clientName}. Shoot: ${booking.shootType}`,
    "LOCATION:CommercialLab, Jl. Kemang Raya No. 88, Jakarta Selatan 12730",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

