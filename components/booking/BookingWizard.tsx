"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { MonthCalendar } from "@/components/ui/MonthCalendar";
import {
  formatDate,
  formatHour,
  formatIDR,
  formatTimeRange,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { CrewService, GearItem, Studio, StudioPackage, StudioSettings } from "@/lib/types";
import type { PublicUser } from "@/lib/auth";
import type { HourSlotAvailability } from "@/lib/booking";

interface BookingWizardProps {
  lang: Locale;
  dict: Dictionary;
  studios: Studio[];
  gear: GearItem[];
  crew: CrewService[];
  packages: StudioPackage[];
  settings: StudioSettings;
  user: PublicUser | null;
  initialStep?: number;
}

interface DraftState {
  step: number; // 1: Studio, 2: Date & Time, 3: Gear & Crew, 4: Details, 5: Pay
  studioSlug: string;
  packageSlug: string;
  date: string;
  selectedHours: number[];
  gearQty: Record<string, number>;
  crewUnits: Record<string, number>;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  company: string;
  npwp: string;
  guests: number;
  shootType: string;
  brief: string;
  moodboardUrl: string;
  agreePolicies: boolean;
  promoCode: string;
  promoDiscount: number;
  creditsHoursToUse: number;
  paymentOption: "full" | "dp50";
}

const DRAFT_KEY = "cl_booking_draft_v2";

export function BookingWizard({
  lang,
  dict,
  studios,
  gear,
  crew,
  packages,
  settings,
  user,
  initialStep,
}: BookingWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const todayKey = useMemo(() => getJakartaDateKey(), []);
  const defaultDate = useMemo(() => getJakartaDateKey(new Date(Date.now() + 86400000)), []);
  const todayYear = Number(todayKey.slice(0, 4));
  const maxYear = todayYear + 3;
  const maxDate = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 3);
    return getJakartaDateKey(d);
  }, []);

  const [draft, setDraft] = useState<DraftState>(() => ({
    step: initialStep ?? 1,
    studioSlug: studios[0]?.slug || "cyclorama",
    packageSlug: "",
    date: defaultDate,
    selectedHours: [],
    gearQty: {},
    crewUnits: {},
    clientName: user?.name || "",
    clientEmail: user?.email || "",
    clientPhone: user?.phone || "",
    company: user?.company || "",
    npwp: user?.npwp || "",
    guests: 4,
    shootType: lang === "id" ? "Foto Produk / Komersial" : "Commercial / Product Shoot",
    brief: "",
    moodboardUrl: "",
    agreePolicies: false,
    promoCode: "",
    promoDiscount: 0,
    creditsHoursToUse: 0,
    paymentOption: "full",
  }));

  const [hydrated, setHydrated] = useState(false);
  const [viewYear, setViewYear] = useState(() => Number(defaultDate.slice(0, 4)) || todayYear);
  const [viewMonth, setViewMonth] = useState(() => Math.max(0, Number(defaultDate.slice(5, 7)) - 1));

  // Restore saved draft from sessionStorage and apply URL query params after hydration
  useEffect(() => {
    const studioParam = searchParams.get("studio");
    const pkgParam = searchParams.get("package");
    const dateParam = searchParams.get("date");
    const startParam = searchParams.get("start");
    const durationParam = searchParams.get("duration");
    const gearParam = searchParams.get("gear");

    setDraft((prev) => {
      let next = { ...prev };
      try {
        const saved = sessionStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<DraftState>;
          next = {
            ...next,
            ...parsed,
            step: initialStep ?? Math.min(5, Math.max(1, parsed.step ?? next.step)),
            clientName: parsed.clientName || next.clientName,
            clientEmail: parsed.clientEmail || next.clientEmail,
            clientPhone: parsed.clientPhone || next.clientPhone,
            company: parsed.company || next.company,
            npwp: parsed.npwp || next.npwp,
          };
        }
      } catch {
        // Ignore storage error
      }

      if (pkgParam) {
        const foundPkg = packages.find((p) => p.slug === pkgParam);
        if (foundPkg) {
          next.packageSlug = foundPkg.slug;
          next.studioSlug = foundPkg.studioSlug;
          next.step = Math.max(2, next.step);
        }
      } else if (studioParam && studios.some((s) => s.slug === studioParam)) {
        next.studioSlug = studioParam;
        next.packageSlug = "";
        next.step = Math.max(2, next.step);
      }

      if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        next.date = dateParam;
        next.step = Math.max(2, next.step);
      }

      if (startParam) {
        const startH = Number(startParam);
        const dur = Math.max(1, Number(durationParam || 2));
        if (startH >= 7 && startH <= 21) {
          const hrs: number[] = [];
          for (let h = startH; h < Math.min(23, startH + dur); h++) hrs.push(h);
          next.selectedHours = hrs;
        }
      }

      if (gearParam && gear.some((g) => g.id === gearParam)) {
        next.gearQty = { ...next.gearQty, [gearParam]: Math.max(1, next.gearQty[gearParam] || 0) };
      }

      if (next.date && /^\d{4}-\d{2}-\d{2}$/.test(next.date)) {
        setViewYear(Number(next.date.slice(0, 4)));
        setViewMonth(Math.max(0, Number(next.date.slice(5, 7)) - 1));
      }

      return next;
    });
    setHydrated(true);
  }, [searchParams, packages, studios, gear, initialStep]);

  // Persist draft to sessionStorage after hydration so ID/EN toggle never loses state
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [draft, hydrated]);

  const [slots, setSlots] = useState<HourSlotAvailability[]>([]);
  const [gearAvail, setGearAvail] = useState<Record<string, Record<number, number>>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [promoInput, setPromoInput] = useState(draft.promoCode);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [slotWarning, setSlotWarning] = useState("");

  const activeStudio = useMemo(
    () => studios.find((s) => s.slug === draft.studioSlug) || studios[0],
    [studios, draft.studioSlug]
  );

  const activePackage = useMemo(
    () => packages.find((p) => p.slug === draft.packageSlug) || null,
    [packages, draft.packageSlug]
  );

  const requiredMinHours = activePackage ? activePackage.durationHours : activeStudio?.minHours ?? 2;

  const fetchAvailability = useCallback(async () => {
    if (!draft.studioSlug || !draft.date) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/availability?studio=${encodeURIComponent(draft.studioSlug)}&date=${encodeURIComponent(draft.date)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots || []);
        setGearAvail(data.gearAvailability || {});
        const availSet = new Set(
          (data.slots || [])
            .filter((s: HourSlotAvailability) => s.state === "available")
            .map((s: HourSlotAvailability) => s.hour)
        );
        setDraft((prev) => {
          const filtered = prev.selectedHours.filter((h) => availSet.has(h));
          if (filtered.length === prev.selectedHours.length) return prev;
          return { ...prev, selectedHours: filtered };
        });
      }
    } finally {
      setLoadingSlots(false);
    }
  }, [draft.studioSlug, draft.date]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleSelectDate = (dateKey: string) => {
    setSlotWarning("");
    setViewYear(Number(dateKey.slice(0, 4)));
    setViewMonth(Math.max(0, Number(dateKey.slice(5, 7)) - 1));
    setDraft((p) => ({ ...p, date: dateKey, selectedHours: [] }));
  };

  const toggleSlot = (hour: number) => {
    setSlotWarning("");
    const slotObj = slots.find((s) => s.hour === hour);
    if (!slotObj || slotObj.state !== "available") return;

    setDraft((prev) => {
      const cur = [...prev.selectedHours].sort((a, b) => a - b);

      if (activePackage) {
        const block: number[] = [];
        for (let h = hour; h < hour + activePackage.durationHours; h++) {
          const s = slots.find((x) => x.hour === h);
          if (!s || s.state !== "available") {
            setSlotWarning(
              lang === "id"
                ? `Paket membutuhkan ${activePackage.durationHours} jam berurutan yang tersedia.`
                : `This package requires ${activePackage.durationHours} consecutive available hours.`
            );
            return prev;
          }
          block.push(h);
        }
        return { ...prev, selectedHours: block };
      }

      if (cur.includes(hour)) {
        if (hour === cur[0]) return { ...prev, selectedHours: cur.slice(1) };
        if (hour === cur[cur.length - 1]) return { ...prev, selectedHours: cur.slice(0, -1) };
        return { ...prev, selectedHours: [hour] };
      }

      if (cur.length === 0) {
        return { ...prev, selectedHours: [hour] };
      }

      const minH = Math.min(cur[0], hour);
      const maxH = Math.max(cur[cur.length - 1], hour);
      const range: number[] = [];
      for (let h = minH; h <= maxH; h++) {
        const s = slots.find((x) => x.hour === h);
        if (!s || s.state !== "available") {
          return { ...prev, selectedHours: [hour] };
        }
        range.push(h);
      }
      return { ...prev, selectedHours: range };
    });
  };

  const sortedHours = useMemo(
    () => [...draft.selectedHours].sort((a, b) => a - b),
    [draft.selectedHours]
  );

  const startHour = sortedHours[0] ?? 0;
  const endHour = sortedHours.length > 0 ? sortedHours[sortedHours.length - 1] + 1 : 0;
  const duration = sortedHours.length;

  const getGearMaxForSelectedHours = useCallback(
    (item: GearItem): number => {
      if (item.status !== "available") return 0;
      if (sortedHours.length === 0) return item.stock;
      const byHour = gearAvail[item.id];
      if (!byHour) return item.stock;
      return Math.min(...sortedHours.map((h) => byHour[h] ?? item.stock));
    },
    [gearAvail, sortedHours]
  );

  const totals = useMemo(() => {
    let studioBase = 0;
    let offPeakDiscount = 0;
    let peakHours = 0;
    let offPeakHours = 0;

    if (!activePackage && activeStudio) {
      for (const h of sortedHours) {
        const s = slots.find((x) => x.hour === h);
        if (!s) continue;
        if (s.isPeak) {
          studioBase += activeStudio.weekendPeakRate;
          peakHours += 1;
        } else {
          studioBase += activeStudio.weekdayRate;
          if (s.isOffPeak) {
            offPeakDiscount += Math.round((activeStudio.weekdayRate * settings.offPeakDiscountPercent) / 100);
            offPeakHours += 1;
          }
        }
      }
    }

    const packageSubtotal = activePackage ? activePackage.price : 0;

    let gearSubtotal = 0;
    for (const [gearId, qty] of Object.entries(draft.gearQty)) {
      if (qty <= 0) continue;
      const item = gear.find((g) => g.id === gearId);
      if (!item) continue;
      const unitRate = Math.min(item.sessionRate, item.hourlyRate * Math.max(1, duration));
      gearSubtotal += unitRate * qty;
    }

    let crewSubtotal = 0;
    for (const [serviceId, units] of Object.entries(draft.crewUnits)) {
      if (units <= 0) continue;
      const svc = crew.find((c) => c.id === serviceId);
      if (!svc) continue;
      crewSubtotal += svc.rate * units;
    }

    const tierPct =
      activePackage || !user
        ? 0
        : user.tier === "Black"
        ? 15
        : user.tier === "Gold"
        ? 10
        : user.tier === "Silver"
        ? 5
        : 0;
    const tierDiscount = Math.round(((studioBase - offPeakDiscount) * tierPct) / 100);

    const usableCredits = activePackage
      ? 0
      : Math.min(draft.creditsHoursToUse, user?.creditsHours ?? 0, duration);
    const creditsDiscount = usableCredits * (activeStudio?.weekdayRate ?? 0);

    const beforePromo = Math.max(
      0,
      studioBase - offPeakDiscount + packageSubtotal + gearSubtotal + crewSubtotal - tierDiscount - creditsDiscount
    );
    const promoDiscount = Math.min(draft.promoDiscount, beforePromo);
    const taxable = Math.max(0, beforePromo - promoDiscount);
    const taxAmount = Math.round((taxable * settings.taxRatePercent) / 100);
    const total = taxable + taxAmount;
    const dpEligible = total > 3000000;
    const amountDueNow = draft.paymentOption === "dp50" && dpEligible ? Math.round(total * 0.5) : total;

    return {
      studioBase,
      offPeakDiscount,
      peakHours,
      offPeakHours,
      packageSubtotal,
      gearSubtotal,
      crewSubtotal,
      tierDiscount,
      usableCredits,
      creditsDiscount,
      beforePromo,
      promoDiscount,
      taxable,
      taxAmount,
      total,
      dpEligible,
      amountDueNow,
    };
  }, [
    activePackage,
    activeStudio,
    sortedHours,
    slots,
    settings,
    draft.gearQty,
    draft.crewUnits,
    draft.creditsHoursToUse,
    draft.promoDiscount,
    draft.paymentOption,
    gear,
    crew,
    duration,
    user,
  ]);

  const applyPromo = async () => {
    setPromoMsg(null);
    if (!promoInput.trim()) return;
    const res = await fetch("/api/promos/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: promoInput.trim(),
        studioSlug: draft.studioSlug,
        subtotal: totals.beforePromo,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.valid) {
      setPromoMsg({ ok: false, text: data.error || "Invalid promo code." });
      setDraft((prev) => ({ ...prev, promoCode: "", promoDiscount: 0 }));
      return;
    }
    setDraft((prev) => ({ ...prev, promoCode: data.promo.code, promoDiscount: data.discount }));
    setPromoMsg({
      ok: true,
      text: `${data.promo.code}: -${formatIDR(data.discount)}`,
    });
  };

  const canProceedFromStep = (step: number): boolean => {
    if (step === 1) return Boolean(draft.studioSlug);
    if (step === 2) return Boolean(draft.date) && duration >= requiredMinHours;
    if (step === 3) return true;
    if (step === 4) {
      return Boolean(
        draft.clientName.trim().length >= 2 &&
          draft.clientEmail.includes("@") &&
          draft.clientPhone.trim().length >= 8 &&
          draft.agreePolicies
      );
    }
    return true;
  };

  const handleCheckoutSubmit = async () => {
    setSubmitError("");
    if (duration < requiredMinHours) {
      setSubmitError(
        lang === "id"
          ? `Minimal booking adalah ${requiredMinHours} jam.`
          : `Minimum booking is ${requiredMinHours} hours.`
      );
      return;
    }
    if (!draft.agreePolicies) {
      setSubmitError(
        lang === "id"
          ? "Mohon centang persetujuan aturan studio terlebih dahulu."
          : "Please agree to the studio policies before continuing."
      );
      return;
    }

    setSubmitting(true);
    try {
      const gearSelections = Object.entries(draft.gearQty)
        .filter(([, q]) => q > 0)
        .map(([gearId, quantity]) => ({ gearId, quantity }));
      const crewSelections = Object.entries(draft.crewUnits)
        .filter(([, u]) => u > 0)
        .map(([serviceId, units]) => ({ serviceId, units }));

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioSlug: draft.studioSlug,
          date: draft.date,
          startHour,
          endHour,
          packageSlug: draft.packageSlug || undefined,
          gearSelections,
          crewSelections,
          clientName: draft.clientName,
          clientEmail: draft.clientEmail,
          clientPhone: draft.clientPhone,
          company: draft.company || undefined,
          npwp: draft.npwp || undefined,
          guests: draft.guests,
          shootType: draft.shootType,
          brief: draft.brief,
          moodboardUrl: draft.moodboardUrl || undefined,
          promoCode: draft.promoCode || undefined,
          creditsHoursToUse: draft.creditsHoursToUse,
          paymentOption: totals.dpEligible ? draft.paymentOption : "full",
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to hold slots.");
        setSubmitting(false);
        fetchAvailability();
        return;
      }

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }

      const invoiceUrl = data.invoice?.invoiceUrl as string;
      if (invoiceUrl?.startsWith("http")) {
        window.location.href = invoiceUrl;
      } else if (invoiceUrl) {
        router.push(invoiceUrl);
      } else {
        router.push(`/${lang}/book/status/${data.booking.id}`);
      }
    } catch {
      setSubmitError(lang === "id" ? "Terjadi kendala koneksi." : "Network error. Please retry.");
      setSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, label: dict.booking.steps.studio },
    { num: 2, label: dict.booking.steps.dateTime },
    { num: 3, label: dict.booking.steps.addons },
    { num: 4, label: dict.booking.steps.details },
    { num: 5, label: dict.booking.steps.review },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-32 md:pb-16 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="eyebrow text-umber">{dict.booking.eyebrow}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.booking.title}</h1>
      </div>

      {/* 5 Step Stepper */}
      <ol className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {stepsList.map((st) => {
          const isActive = draft.step === st.num;
          const isDone = draft.step > st.num;
          return (
            <li key={st.num} className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (st.num <= draft.step || (st.num === draft.step + 1 && canProceedFromStep(draft.step))) {
                    setDraft((p) => ({ ...p, step: st.num }));
                  }
                }}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "border-charcoal bg-charcoal text-linen"
                    : isDone
                    ? "border-sandstone bg-sandstone/30 text-charcoal"
                    : "border-mist bg-linen text-umber"
                }`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ivory/20 text-[11px] font-semibold">
                  {isDone ? <Check className="h-3 w-3" /> : st.num}
                </span>
                <span>{st.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {activePackage ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sandstone bg-sandstone/20 px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-charcoal shrink-0" />
            <span>
              <strong>{dict.booking.packageSelected}:</strong> {pickLocalized(activePackage.name, lang)} (
              {formatIDR(activePackage.price)} · {activePackage.durationHours} {dict.common.hours})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDraft((p) => ({ ...p, packageSlug: "", selectedHours: [] }))}
            className="text-xs font-medium underline underline-offset-4 text-charcoal cursor-pointer"
          >
            {dict.booking.clearPackage}
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main step content */}
        <div className="lg:col-span-8 min-w-0 space-y-6">
          {/* STEP 1: Studio */}
          {draft.step === 1 ? (
            <div className="space-y-4">
              <h2 className="heading-md font-medium text-charcoal">{dict.booking.selectStudio}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {studios.map((st) => {
                  const selected = draft.studioSlug === st.slug;
                  return (
                    <button
                      key={st.slug}
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          studioSlug: st.slug,
                          packageSlug: "",
                          selectedHours: [],
                        }))
                      }
                      className={`group text-left rounded-2xl border overflow-hidden transition-all cursor-pointer min-w-0 ${
                        selected
                          ? "border-charcoal ring-2 ring-charcoal bg-linen"
                          : "border-mist bg-ivory hover:border-sandstone"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-bone">
                        <Image
                          src={st.images[0]}
                          alt={pickLocalized(st.name, lang)}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {selected ? (
                          <span className="absolute right-3 top-3 rounded-full bg-charcoal px-2.5 py-1 text-xs font-medium text-linen">
                            {dict.booking.slotLegend.selected}
                          </span>
                        ) : null}
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-xl font-medium text-charcoal">
                            {pickLocalized(st.name, lang)}
                          </h3>
                          <Badge tone="neutral">{st.dimensions}</Badge>
                        </div>
                        <p className="text-xs text-umber line-clamp-2">{pickLocalized(st.shortDesc, lang)}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-mist text-xs">
                          <span className="font-semibold text-charcoal">
                            {formatIDR(st.weekdayRate)} / {dict.common.hour}
                          </span>
                          <span className="text-umber inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {st.maxPeople} {dict.common.people} · {dict.common.minHours} {st.minHours} {dict.common.hours}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* STEP 2: Unified Interactive Calendar (3 Years Forward) + Live Hourly Slots */}
          {draft.step === 2 ? (
            <div className="space-y-5">
              <Card surface="linen" className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="heading-md font-medium text-charcoal">
                      {dict.booking.steps.dateTime}
                    </h2>
                    <p className="text-xs text-umber mt-0.5">
                      {lang === "id"
                        ? "Pilih tanggal di kalender hingga 3 tahun ke depan, lalu langsung ketuk slot jam di bawah."
                        : "Tap any date on the calendar up to 3 years ahead, then select your hourly slots right below."}
                    </p>
                  </div>
                  <select
                    aria-label={dict.booking.selectStudio}
                    value={draft.studioSlug}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        studioSlug: e.target.value,
                        packageSlug: "",
                        selectedHours: [],
                      }))
                    }
                    className="rounded-xl border border-mist bg-ivory px-3 py-2 text-xs sm:text-sm font-medium text-charcoal"
                  >
                    {studios.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {pickLocalized(s.name, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Month Calendar spanning 3 years forward */}
                <MonthCalendar
                  lang={lang}
                  selectedDate={draft.date}
                  viewYear={viewYear}
                  viewMonth={viewMonth}
                  minDate={todayKey}
                  maxDate={maxDate}
                  minYear={todayYear}
                  maxYear={maxYear}
                  compact
                  onSelectDate={handleSelectDate}
                  onChangeMonth={(y, m) => {
                    setViewYear(y);
                    setViewMonth(m);
                  }}
                />
              </Card>

              {/* Live Hourly Slots directly paired with Calendar */}
              <Card surface="linen" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-charcoal">
                      {formatDate(draft.date, lang)}
                    </h3>
                    <p className="text-xs text-umber mt-0.5">
                      {pickLocalized(activeStudio.name, lang)} · {dict.booking.contiguousRule}{" "}
                      {requiredMinHours} {dict.common.hours}.
                    </p>
                  </div>
                  <Badge tone="olive">{dict.common.offPeakBadge}</Badge>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-xs border border-charcoal bg-ivory" />
                    {dict.booking.slotLegend.available}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-xs bg-sandstone border border-charcoal" />
                    {dict.booking.slotLegend.selected}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-xs bg-rose" />
                    {dict.booking.slotLegend.held}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-xs bg-brick/25 border border-brick/40" />
                    {dict.booking.slotLegend.booked}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-xs bg-maintenance-stripe border border-mist" />
                    {dict.booking.slotLegend.blocked}
                  </span>
                </div>

                {slotWarning ? (
                  <div className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-2.5 text-xs text-brick">
                    {slotWarning}
                  </div>
                ) : null}

                {loadingSlots ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="h-16 rounded-xl bg-bone animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div
                    role="group"
                    aria-label={dict.booking.selectSlots}
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
                  >
                    {slots.map((slot) => {
                      const isSelected = sortedHours.includes(slot.hour);
                      const disabled = slot.state !== "available";
                      let classes =
                        "border-mist bg-ivory text-charcoal hover:border-charcoal";
                      if (isSelected) {
                        classes = "border-charcoal bg-sandstone text-espresso ring-2 ring-charcoal";
                      } else if (slot.state === "held") {
                        classes = "border-rose bg-rose/35 text-charcoal/80 cursor-not-allowed";
                      } else if (slot.state === "booked") {
                        classes = "border-brick/30 bg-brick/15 text-brick/80 cursor-not-allowed";
                      } else if (slot.state === "blocked") {
                        classes = "border-mist bg-maintenance-stripe text-umber cursor-not-allowed";
                      } else if (slot.state === "past") {
                        classes = "border-mist bg-bone/60 text-taupe cursor-not-allowed";
                      }

                      return (
                        <button
                          key={slot.hour}
                          type="button"
                          disabled={disabled}
                          aria-pressed={isSelected}
                          onClick={() => toggleSlot(slot.hour)}
                          className={`min-h-[64px] rounded-xl border p-2.5 text-left transition-all flex flex-col justify-between ${
                            disabled ? "" : "cursor-pointer"
                          } ${classes}`}
                        >
                          <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                            <span>
                              {formatHour(slot.hour, lang)} {lang === "id" ? "sampai" : "to"}{" "}
                              {formatHour(slot.hour + 1, lang)}
                            </span>
                            {slot.isOffPeak && slot.state === "available" ? (
                              <span className="rounded bg-olive/20 px-1 py-0.5 text-[10px] text-olive">
                                15%
                              </span>
                            ) : null}
                          </div>
                          <span className="text-[11px] font-medium truncate">
                            {slot.state === "available"
                              ? activePackage
                                ? dict.booking.slotLegend.available
                                : formatIDR(slot.rate)
                              : slot.state === "held"
                              ? dict.booking.slotLegend.held
                              : slot.state === "booked"
                              ? dict.booking.slotLegend.booked
                              : slot.state === "blocked"
                              ? dict.booking.slotLegend.blocked
                              : dict.booking.slotLegend.past}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="text-xs text-umber flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {dict.booking.bufferNote}
                </p>
              </Card>
            </div>
          ) : null}

          {/* STEP 3: Gear & Crew Add Ons */}
          {draft.step === 3 ? (
            <div className="space-y-6">
              <Card surface="linen" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="heading-md font-medium text-charcoal">{dict.booking.addGearTitle}</h2>
                  <Badge tone="olive">{dict.gear.inStudioNoDeposit}</Badge>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {gear.map((item) => {
                    const maxAvail = getGearMaxForSelectedHours(item);
                    const qty = draft.gearQty[item.id] || 0;
                    const effectiveRate = Math.min(item.sessionRate, item.hourlyRate * Math.max(1, duration));
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-mist bg-ivory p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                          <p className="text-xs text-umber">
                            {formatIDR(effectiveRate)} · {maxAvail} {dict.gear.stockAvailable}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            disabled={qty <= 0}
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                gearQty: { ...p.gearQty, [item.id]: Math.max(0, qty - 1) },
                              }))
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-linen text-charcoal disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                          <button
                            type="button"
                            aria-label={`Add ${item.name}`}
                            disabled={qty >= maxAvail}
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                gearQty: { ...p.gearQty, [item.id]: Math.min(maxAvail, qty + 1) },
                              }))
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-charcoal bg-charcoal text-linen disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card surface="linen" className="space-y-4">
                <h2 className="heading-md font-medium text-charcoal">{dict.booking.addCrewTitle}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {crew.map((svc) => {
                    const units = draft.crewUnits[svc.id] || 0;
                    return (
                      <div
                        key={svc.id}
                        className="rounded-xl border border-mist bg-ivory p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-charcoal">{pickLocalized(svc.name, lang)}</p>
                          <p className="text-xs text-umber">
                            {formatIDR(svc.rate)} / {svc.unit} (min {svc.minUnits})
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Decrease ${svc.name.en}`}
                            disabled={units <= 0}
                            onClick={() =>
                              setDraft((p) => {
                                const next = units <= svc.minUnits ? 0 : units - 1;
                                return { ...p, crewUnits: { ...p.crewUnits, [svc.id]: next } };
                              })
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-linen text-charcoal disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{units}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${svc.name.en}`}
                            onClick={() =>
                              setDraft((p) => {
                                const next = units === 0 ? Math.max(svc.minUnits, svc.unit === "hour" ? duration || svc.minUnits : svc.minUnits) : units + 1;
                                return { ...p, crewUnits: { ...p.crewUnits, [svc.id]: next } };
                              })
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-charcoal bg-charcoal text-linen cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          ) : null}

          {/* STEP 4: Client Details */}
          {draft.step === 4 ? (
            <Card surface="linen" className="space-y-4">
              <h2 className="heading-md font-medium text-charcoal">{dict.booking.clientDetails}</h2>
              {!user ? (
                <p className="rounded-xl bg-ivory border border-mist px-4 py-3 text-xs text-umber">
                  {dict.booking.guestNote}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.name} *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={draft.clientName}
                    onChange={(e) => setDraft((p) => ({ ...p, clientName: e.target.value }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="bk-email" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.email} *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    required
                    value={draft.clientEmail}
                    onChange={(e) => setDraft((p) => ({ ...p, clientEmail: e.target.value }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="bk-phone" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.whatsapp} *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    placeholder="+62 812..."
                    value={draft.clientPhone}
                    onChange={(e) => setDraft((p) => ({ ...p, clientPhone: e.target.value }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="bk-company" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.company}
                  </label>
                  <input
                    id="bk-company"
                    type="text"
                    value={draft.company}
                    onChange={(e) => setDraft((p) => ({ ...p, company: e.target.value }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="bk-npwp" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.npwp}
                  </label>
                  <input
                    id="bk-npwp"
                    type="text"
                    placeholder="01.234.567.8-012.000"
                    value={draft.npwp}
                    onChange={(e) => setDraft((p) => ({ ...p, npwp: e.target.value }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="bk-guests" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                    {dict.booking.guests} (max {activeStudio.maxPeople})
                  </label>
                  <input
                    id="bk-guests"
                    type="number"
                    min={1}
                    max={activeStudio.maxPeople}
                    value={draft.guests}
                    onChange={(e) => setDraft((p) => ({ ...p, guests: Number(e.target.value) || 1 }))}
                    className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-shoot" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                  {dict.booking.shootType}
                </label>
                <input
                  id="bk-shoot"
                  type="text"
                  value={draft.shootType}
                  onChange={(e) => setDraft((p) => ({ ...p, shootType: e.target.value }))}
                  className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                />
              </div>

              <div>
                <label htmlFor="bk-brief" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                  {dict.booking.brief}
                </label>
                <textarea
                  id="bk-brief"
                  rows={3}
                  value={draft.brief}
                  onChange={(e) => setDraft((p) => ({ ...p, brief: e.target.value }))}
                  className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                />
              </div>

              <div>
                <label htmlFor="bk-mood" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
                  {dict.booking.moodboard}
                </label>
                <input
                  id="bk-mood"
                  type="text"
                  placeholder="https://..."
                  value={draft.moodboardUrl}
                  onChange={(e) => setDraft((p) => ({ ...p, moodboardUrl: e.target.value }))}
                  className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal"
                />
              </div>

              <label className="flex items-start gap-3 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.agreePolicies}
                  onChange={(e) => setDraft((p) => ({ ...p, agreePolicies: e.target.checked }))}
                  className="mt-1 h-5 w-5 accent-charcoal shrink-0"
                />
                <span className="text-xs text-charcoal leading-relaxed">{dict.booking.agreePolicies}</span>
              </label>
            </Card>
          ) : null}

          {/* STEP 5: Review & Payment */}
          {draft.step === 5 ? (
            <Card surface="linen" className="space-y-6">
              <h2 className="heading-md font-medium text-charcoal">{dict.booking.summaryTitle}</h2>

              {submitError ? (
                <div role="alert" className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-3 text-sm text-brick">
                  {submitError}
                </div>
              ) : null}

              <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.steps.studio}</span>
                  <span className="font-medium text-right">{pickLocalized(activeStudio.name, lang)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.steps.date}</span>
                  <span className="font-medium text-right">{formatDate(draft.date, lang)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.steps.slots}</span>
                  <span className="font-medium text-right">
                    {duration > 0 ? formatTimeRange(startHour, endHour, lang) : "None"} ({duration} {dict.common.hours})
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.name}</span>
                  <span className="font-medium text-right">{draft.clientName} ({draft.clientEmail})</span>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="promo-code" className="block text-xs font-semibold uppercase tracking-wider text-umber">
                  <Tag className="inline h-3.5 w-3.5 mr-1" />
                  {dict.booking.promoCode} (WELCOME10, KEMANG150, PODCAST20)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="WELCOME10"
                    className="flex-1 min-w-0 rounded-xl border border-mist bg-ivory px-4 py-2.5 text-charcoal uppercase"
                  />
                  <Button type="button" variant="secondary" onClick={applyPromo}>
                    {dict.booking.applyPromo}
                  </Button>
                </div>
                {promoMsg ? (
                  <p className={`text-xs ${promoMsg.ok ? "text-olive" : "text-brick"}`}>{promoMsg.text}</p>
                ) : null}
              </div>

              {user && user.creditsHours > 0 && !activePackage ? (
                <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-charcoal">
                      {dict.booking.useCredits} ({user.creditsHours} {dict.common.hours})
                    </span>
                    <span className="text-xs font-semibold text-olive">
                      -{formatIDR(totals.creditsDiscount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.min(user.creditsHours, duration)}
                    value={draft.creditsHoursToUse}
                    onChange={(e) => setDraft((p) => ({ ...p, creditsHoursToUse: Number(e.target.value) }))}
                    className="w-full accent-charcoal"
                  />
                  <p className="text-xs text-umber">
                    {draft.creditsHoursToUse} {dict.common.hours}
                  </p>
                </div>
              ) : null}

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-umber">
                  {dict.booking.paymentOption}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, paymentOption: "full" }))}
                    className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      draft.paymentOption === "full" || !totals.dpEligible
                        ? "border-charcoal bg-sandstone/25"
                        : "border-mist bg-ivory"
                    }`}
                  >
                    <p className="text-sm font-semibold text-charcoal">{dict.booking.payFull}</p>
                    <p className="text-xs text-umber mt-1">{formatIDR(totals.total)}</p>
                  </button>
                  <button
                    type="button"
                    disabled={!totals.dpEligible}
                    onClick={() => setDraft((p) => ({ ...p, paymentOption: "dp50" }))}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      !totals.dpEligible
                        ? "border-mist bg-bone/50 opacity-60 cursor-not-allowed"
                        : draft.paymentOption === "dp50"
                        ? "border-charcoal bg-sandstone/25 cursor-pointer"
                        : "border-mist bg-ivory cursor-pointer"
                    }`}
                  >
                    <p className="text-sm font-semibold text-charcoal">{dict.booking.payDp}</p>
                    <p className="text-xs text-umber mt-1">
                      {totals.dpEligible ? formatIDR(Math.round(totals.total * 0.5)) : "> Rp 3.000.000"}
                    </p>
                  </button>
                </div>
                <p className="text-xs text-umber">{dict.booking.dpEligibleNote}</p>
              </div>

              <div className="rounded-xl bg-charcoal text-linen p-4 text-xs leading-relaxed">
                {dict.booking.holdNotice}
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
                onClick={handleCheckoutSubmit}
              >
                {submitting ? dict.booking.processing : `${dict.booking.payNow} (${formatIDR(totals.amountDueNow)})`}
              </Button>
            </Card>
          ) : null}

          {/* Desktop Navigation buttons */}
          <div className="hidden md:flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={draft.step <= 1}
              onClick={() => setDraft((p) => ({ ...p, step: Math.max(1, p.step - 1) }))}
            >
              <ChevronLeft className="h-4 w-4" />
              {dict.common.back}
            </Button>

            {draft.step < 5 ? (
              <Button
                type="button"
                variant="primary"
                disabled={!canProceedFromStep(draft.step)}
                onClick={() => setDraft((p) => ({ ...p, step: Math.min(5, p.step + 1) }))}
              >
                {dict.common.next}
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {/* Sticky Order Summary Sidebar */}
        <aside className="lg:col-span-4 min-w-0">
          <Card surface="ivory" className="lg:sticky lg:top-24 space-y-4">
            <p className="eyebrow text-umber">{dict.booking.summaryTitle}</p>
            <div className="space-y-1">
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(activeStudio.name, lang)}
              </h3>
              <p className="text-xs text-umber">
                {formatDate(draft.date, lang)}
                {duration > 0 ? ` · ${formatTimeRange(startHour, endHour, lang)}` : ""}
              </p>
            </div>

            <div className="space-y-2 border-t border-mist pt-3 text-sm">
              {activePackage ? (
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.packageSubtotal}</span>
                  <span>{formatIDR(totals.packageSubtotal)}</span>
                </div>
              ) : (
                <div className="flex justify-between gap-2">
                  <span className="text-umber">
                    {dict.booking.studioSubtotal} ({duration} {dict.common.hours})
                  </span>
                  <span>{formatIDR(totals.studioBase)}</span>
                </div>
              )}

              {totals.offPeakDiscount > 0 ? (
                <div className="flex justify-between gap-2 text-olive">
                  <span>{dict.booking.offPeakDiscount}</span>
                  <span>-{formatIDR(totals.offPeakDiscount)}</span>
                </div>
              ) : null}

              {totals.gearSubtotal > 0 ? (
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.gearSubtotal}</span>
                  <span>{formatIDR(totals.gearSubtotal)}</span>
                </div>
              ) : null}

              {totals.crewSubtotal > 0 ? (
                <div className="flex justify-between gap-2">
                  <span className="text-umber">{dict.booking.crewSubtotal}</span>
                  <span>{formatIDR(totals.crewSubtotal)}</span>
                </div>
              ) : null}

              {totals.tierDiscount > 0 ? (
                <div className="flex justify-between gap-2 text-olive">
                  <span>{dict.booking.tierDiscount} ({user?.tier})</span>
                  <span>-{formatIDR(totals.tierDiscount)}</span>
                </div>
              ) : null}

              {totals.creditsDiscount > 0 ? (
                <div className="flex justify-between gap-2 text-olive">
                  <span>{dict.booking.creditsDiscount}</span>
                  <span>-{formatIDR(totals.creditsDiscount)}</span>
                </div>
              ) : null}

              {totals.promoDiscount > 0 ? (
                <div className="flex justify-between gap-2 text-olive">
                  <span>{dict.booking.promoDiscount}</span>
                  <span>-{formatIDR(totals.promoDiscount)}</span>
                </div>
              ) : null}

              <div className="flex justify-between gap-2 text-xs text-umber pt-1">
                <span>
                  {dict.booking.taxLabel} ({settings.taxRatePercent}%)
                </span>
                <span>{formatIDR(totals.taxAmount)}</span>
              </div>
            </div>

            <div className="border-t border-mist pt-3 flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-charcoal">{dict.booking.totalLabel}</span>
              <span className="font-serif text-2xl font-semibold text-charcoal">
                {formatIDR(totals.amountDueNow)}
              </span>
            </div>
            {totals.dpEligible && draft.paymentOption === "dp50" ? (
              <p className="text-[11px] text-umber">
                50% DP of {formatIDR(totals.total)}
              </p>
            ) : null}
          </Card>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-mist bg-ivory/95 backdrop-blur-md px-4 pt-3 pb-safe md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-umber">{dict.booking.totalLabel}</p>
            <p className="font-serif text-xl font-semibold text-charcoal truncate">
              {formatIDR(totals.amountDueNow)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {draft.step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setDraft((p) => ({ ...p, step: Math.max(1, p.step - 1) }))}
              >
                {dict.common.back}
              </Button>
            ) : null}
            {draft.step < 5 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!canProceedFromStep(draft.step)}
                onClick={() => setDraft((p) => ({ ...p, step: Math.min(5, p.step + 1) }))}
              >
                {dict.common.next}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={submitting}
                onClick={handleCheckoutSubmit}
              >
                {submitting ? "..." : dict.booking.payNow}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
