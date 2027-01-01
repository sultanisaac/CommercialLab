import { getStore } from "./store";
import { SEED_STUDIOS } from "@/data/seed/studios";
import { SEED_GEAR } from "@/data/seed/gear";
import { SEED_PACKAGES } from "@/data/seed/servicesAndPackages";
import { buildDemoSeedData, DEFAULT_SETTINGS } from "@/data/seed/demoData";
import { getJakartaCompactDate } from "@/lib/i18n";
import type {
  AuditLogEntry,
  Booking,
  FileComment,
  Gallery,
  GalleryFile,
  GearCheckoutRecord,
  GearItem,
  Invoice,
  PromoCode,
  QuoteLead,
  Studio,
  StudioPackage,
  StudioSettings,
  User,
} from "@/lib/types";

const SEED_FLAG_KEY = "cl:seeded:v1";

let seedingPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  const store = getStore();
  const already = await store.get<string | number>(SEED_FLAG_KEY);
  if (String(already) === "1" || String(already) === "seeded") return;

  if (!seedingPromise) {
    seedingPromise = seedDatabase(false).finally(() => {
      seedingPromise = null;
    });
  }
  await seedingPromise;
}

export async function seedDatabase(forceReset = false): Promise<void> {
  const store = getStore();
  if (forceReset) {
    await store.flushPrefix([
      "cl:",
      "user:",
      "studio:",
      "studios",
      "gear:",
      "package:",
      "packages",
      "booking:",
      "bookings:",
      "slot:",
      "gearuse:",
      "invoice:",
      "invoices",
      "gallery:",
      "galleries",
      "comment:",
      "promo:",
      "promos",
      "settings",
      "audit:",
      "metrics:",
      "leads",
      "gearlogs",
      "webhook:",
    ]);
  } else {
    const already = await store.get<string | number>(SEED_FLAG_KEY);
    if (String(already) === "1" || String(already) === "seeded") return;
  }

  // Studios
  for (const studio of SEED_STUDIOS) {
    await store.set(`studio:${studio.slug}`, studio);
    await store.sadd("studios", studio.slug);
  }

  // Gear
  for (const gear of SEED_GEAR) {
    await store.set(`gear:${gear.id}`, gear);
    await store.sadd("gear:all", gear.id);
  }

  // Packages
  for (const pkg of SEED_PACKAGES) {
    await store.set(`package:${pkg.slug}`, pkg);
    await store.sadd("packages", pkg.slug);
  }

  const demo = buildDemoSeedData();

  // Users
  for (const user of demo.users) {
    await store.set(`user:${user.id}`, user);
    await store.set(`user:email:${user.email.toLowerCase()}`, user.id);
    await store.sadd("user:all", user.id);
  }

  // Settings
  await store.set("settings", demo.settings);

  // Promos
  for (const promo of demo.promos) {
    await store.set(`promo:${promo.code.toUpperCase()}`, promo);
    await store.sadd("promos", promo.code.toUpperCase());
  }

  // Bookings & occupied slots & revenue
  for (const booking of demo.bookings) {
    await saveBookingInternal(booking);
    const compact = getJakartaCompactDate(booking.date);
    if (
      booking.status === "confirmed" ||
      booking.status === "checkedIn" ||
      booking.status === "completed"
    ) {
      const hours: number[] = [];
      for (let h = booking.startHour; h < booking.endHour; h++) {
        hours.push(h);
      }
      // Also block buffer hour if buffer > 0 and within studio hours (show booked slot)
      await store.confirmSlotsPermanent(booking.studioSlug, compact, hours, booking.id);
      for (const g of booking.gearItems) {
        for (const h of hours) {
          await store.hincrby(`gearuse:${g.gearId}:${compact}`, String(h), g.quantity);
        }
      }
      if (booking.paymentStatus === "paid" || booking.paymentStatus === "partial") {
        await store.incrby(`metrics:revenue:${compact}`, booking.pricing.amountDueNow);
      }
    } else if (booking.status === "pending") {
      for (let h = booking.startHour; h < booking.endHour; h++) {
        const hh = String(h).padStart(2, "0");
        await store.set(`slot:${booking.studioSlug}:${compact}:${hh}`, `hold:${booking.id}`, 900);
      }
    }
  }

  // Invoices
  for (const inv of demo.invoices) {
    await store.set(`invoice:${inv.id}`, inv);
    await store.zadd("invoices", new Date(inv.createdAt).getTime(), inv.id);
  }

  // Galleries, files, comments
  for (const gal of demo.galleries) {
    await store.set(`gallery:${gal.id}`, gal);
    await store.set(`gallery:byBooking:${gal.bookingId}`, gal.id);
    await store.sadd("galleries", gal.id);
    const files = demo.galleryFiles[gal.id] ?? [];
    for (const file of files) {
      await store.rpush(`gallery:${gal.id}:files`, file);
    }
  }

  for (const [fileId, fileComments] of Object.entries(demo.comments)) {
    for (const c of fileComments) {
      await store.rpush(`comment:${fileId}`, c);
    }
  }

  // Gear logs
  for (const log of demo.gearLogs) {
    await store.lpush("gearlogs", log);
  }

  // Quote leads
  for (const lead of demo.quoteLeads) {
    await store.lpush("leads", lead);
  }

  // Audit logs
  const monthKey = new Date().toISOString().slice(0, 7).replace("-", "");
  for (const entry of demo.auditLogs) {
    await store.lpush(`audit:${monthKey}`, entry);
  }

  await store.set(SEED_FLAG_KEY, "1");
}

async function saveBookingInternal(booking: Booking): Promise<void> {
  const store = getStore();
  await store.set(`booking:${booking.id}`, booking);
  await store.set(`booking:code:${booking.code.toUpperCase()}`, booking.id);
  const compact = getJakartaCompactDate(booking.date);
  await store.zadd(`bookings:byDate:${compact}`, booking.startHour, booking.id);
  await store.zadd(`bookings:byUser:${booking.userId}`, new Date(booking.createdAt).getTime(), booking.id);
  await store.zadd("bookings:all", new Date(booking.createdAt).getTime(), booking.id);
}

// Studios
export async function getStudios(includeInactive = false): Promise<Studio[]> {
  await ensureSeeded();
  const store = getStore();
  const slugs = await store.smembers("studios");
  const studios = await Promise.all(slugs.map((s) => store.get<Studio>(`studio:${s}`)));
  const valid = studios.filter((s): s is Studio => Boolean(s));
  const order = ["cyclorama", "daylight", "product", "podcast", "live"];
  valid.sort((a, b) => {
    const ia = order.indexOf(a.slug);
    const ib = order.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  return includeInactive ? valid : valid.filter((s) => s.active);
}

export async function getStudioBySlug(slug: string): Promise<Studio | null> {
  await ensureSeeded();
  return getStore().get<Studio>(`studio:${slug}`);
}

export async function saveStudio(studio: Studio): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`studio:${studio.slug}`, studio);
  await store.sadd("studios", studio.slug);
}

export async function deleteStudio(slug: string): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.del(`studio:${slug}`);
  await store.srem("studios", slug);
}

// Gear
export async function getAllGear(): Promise<GearItem[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.smembers("gear:all");
  const items = await Promise.all(ids.map((id) => store.get<GearItem>(`gear:${id}`)));
  return items.filter((g): g is GearItem => Boolean(g)).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
}

export async function getGearById(id: string): Promise<GearItem | null> {
  await ensureSeeded();
  return getStore().get<GearItem>(`gear:${id}`);
}

export async function saveGear(item: GearItem): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`gear:${item.id}`, item);
  await store.sadd("gear:all", item.id);
}

export async function deleteGear(id: string): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.del(`gear:${id}`);
  await store.srem("gear:all", id);
}

// Packages
export async function getPackages(includeInactive = false): Promise<StudioPackage[]> {
  await ensureSeeded();
  const store = getStore();
  const slugs = await store.smembers("packages");
  const pkgs = await Promise.all(slugs.map((s) => store.get<StudioPackage>(`package:${s}`)));
  const valid = pkgs.filter((p): p is StudioPackage => Boolean(p));
  return includeInactive ? valid : valid.filter((p) => p.active);
}

export async function getPackageBySlug(slug: string): Promise<StudioPackage | null> {
  await ensureSeeded();
  return getStore().get<StudioPackage>(`package:${slug}`);
}

export async function savePackage(pkg: StudioPackage): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`package:${pkg.slug}`, pkg);
  await store.sadd("packages", pkg.slug);
}

export async function deletePackage(slug: string): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.del(`package:${slug}`);
  await store.srem("packages", slug);
}

// Users
export async function getUserById(id: string): Promise<User | null> {
  await ensureSeeded();
  return getStore().get<User>(`user:${id}`);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  await ensureSeeded();
  const store = getStore();
  const id = await store.get<string>(`user:email:${email.toLowerCase().trim()}`);
  if (!id) return null;
  return store.get<User>(`user:${id}`);
}

export async function getAllUsers(): Promise<User[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.smembers("user:all");
  const users = await Promise.all(ids.map((id) => store.get<User>(`user:${id}`)));
  return users.filter((u): u is User => Boolean(u));
}

export async function saveUser(user: User): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`user:${user.id}`, user);
  await store.set(`user:email:${user.email.toLowerCase().trim()}`, user.id);
  await store.sadd("user:all", user.id);
}

// Bookings
export async function saveBooking(booking: Booking): Promise<void> {
  await ensureSeeded();
  await saveBookingInternal(booking);
}

export async function getBookingById(id: string): Promise<Booking | null> {
  await ensureSeeded();
  return getStore().get<Booking>(`booking:${id}`);
}

export async function getBookingByCode(code: string): Promise<Booking | null> {
  await ensureSeeded();
  const store = getStore();
  const id = await store.get<string>(`booking:code:${code.toUpperCase().trim()}`);
  if (!id) return null;
  return store.get<Booking>(`booking:${id}`);
}

export async function getAllBookings(): Promise<Booking[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.zrange("bookings:all", 0, -1, true);
  const bookings = await Promise.all(ids.map((id) => store.get<Booking>(`booking:${id}`)));
  return bookings.filter((b): b is Booking => Boolean(b));
}

export async function getBookingsByUser(userId: string): Promise<Booking[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.zrange(`bookings:byUser:${userId}`, 0, -1, true);
  const bookings = await Promise.all(ids.map((id) => store.get<Booking>(`booking:${id}`)));
  return bookings.filter((b): b is Booking => Boolean(b));
}

export async function getBookingsByDate(dateKey: string): Promise<Booking[]> {
  await ensureSeeded();
  const store = getStore();
  const compact = getJakartaCompactDate(dateKey);
  const ids = await store.zrange(`bookings:byDate:${compact}`, 0, -1, false);
  const bookings = await Promise.all(ids.map((id) => store.get<Booking>(`booking:${id}`)));
  return bookings.filter((b): b is Booking => Boolean(b));
}

// Invoices
export async function saveInvoice(invoice: Invoice): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`invoice:${invoice.id}`, invoice);
  await store.zadd("invoices", new Date(invoice.createdAt).getTime(), invoice.id);
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  await ensureSeeded();
  return getStore().get<Invoice>(`invoice:${id}`);
}

export async function getAllInvoices(): Promise<Invoice[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.zrange("invoices", 0, -1, true);
  const invoices = await Promise.all(ids.map((id) => store.get<Invoice>(`invoice:${id}`)));
  return invoices.filter((i): i is Invoice => Boolean(i));
}

// Galleries
export async function getAllGalleries(): Promise<Gallery[]> {
  await ensureSeeded();
  const store = getStore();
  const ids = await store.smembers("galleries");
  const galleries = await Promise.all(ids.map((id) => store.get<Gallery>(`gallery:${id}`)));
  return galleries
    .filter((g): g is Gallery => Boolean(g))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getGalleryById(id: string): Promise<Gallery | null> {
  await ensureSeeded();
  return getStore().get<Gallery>(`gallery:${id}`);
}

export async function getGalleryByBookingId(bookingId: string): Promise<Gallery | null> {
  await ensureSeeded();
  const store = getStore();
  const galId = await store.get<string>(`gallery:byBooking:${bookingId}`);
  if (!galId) return null;
  return store.get<Gallery>(`gallery:${galId}`);
}

export async function saveGallery(gallery: Gallery): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  await store.set(`gallery:${gallery.id}`, gallery);
  await store.set(`gallery:byBooking:${gallery.bookingId}`, gallery.id);
  await store.sadd("galleries", gallery.id);
}

export async function getGalleryFiles(galleryId: string): Promise<GalleryFile[]> {
  await ensureSeeded();
  return getStore().lrange<GalleryFile>(`gallery:${galleryId}:files`, 0, -1);
}

export async function addGalleryFile(galleryId: string, file: GalleryFile): Promise<void> {
  await ensureSeeded();
  await getStore().rpush(`gallery:${galleryId}:files`, file);
}

export async function updateGalleryFile(
  galleryId: string,
  fileId: string,
  updater: (file: GalleryFile) => GalleryFile
): Promise<GalleryFile | null> {
  await ensureSeeded();
  const store = getStore();
  const files = await store.lrange<GalleryFile>(`gallery:${galleryId}:files`, 0, -1);
  const idx = files.findIndex((f) => f.id === fileId);
  if (idx === -1) return null;
  const updated = updater(files[idx]);
  await store.lset(`gallery:${galleryId}:files`, idx, updated);
  return updated;
}

export async function getFileComments(fileId: string): Promise<FileComment[]> {
  await ensureSeeded();
  return getStore().lrange<FileComment>(`comment:${fileId}`, 0, -1);
}

export async function addFileComment(fileId: string, comment: FileComment): Promise<void> {
  await ensureSeeded();
  await getStore().rpush(`comment:${fileId}`, comment);
}

export async function updateFileCommentStatus(
  fileId: string,
  commentId: string,
  status: FileComment["status"]
): Promise<FileComment | null> {
  await ensureSeeded();
  const store = getStore();
  const list = await store.lrange<FileComment>(`comment:${fileId}`, 0, -1);
  const idx = list.findIndex((c) => c.id === commentId);
  if (idx === -1) return null;
  const next = { ...list[idx], status };
  await store.lset(`comment:${fileId}`, idx, next);
  return next;
}

// Promos
export async function getAllPromos(): Promise<PromoCode[]> {
  await ensureSeeded();
  const store = getStore();
  const codes = await store.smembers("promos");
  const promos = await Promise.all(codes.map((c) => store.get<PromoCode>(`promo:${c}`)));
  return promos.filter((p): p is PromoCode => Boolean(p));
}

export async function getPromoByCode(code: string): Promise<PromoCode | null> {
  await ensureSeeded();
  return getStore().get<PromoCode>(`promo:${code.toUpperCase().trim()}`);
}

export async function savePromo(promo: PromoCode): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  const normalized = { ...promo, code: promo.code.toUpperCase().trim() };
  await store.set(`promo:${normalized.code}`, normalized);
  await store.sadd("promos", normalized.code);
}

export async function deletePromo(code: string): Promise<void> {
  await ensureSeeded();
  const store = getStore();
  const upper = code.toUpperCase().trim();
  await store.del(`promo:${upper}`);
  await store.srem("promos", upper);
}

// Settings
export async function getSettings(): Promise<StudioSettings> {
  await ensureSeeded();
  const saved = await getStore().get<StudioSettings>("settings");
  return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
}

export async function saveSettings(settings: StudioSettings): Promise<void> {
  await ensureSeeded();
  await getStore().set("settings", settings);
}

// Audit logs
export async function addAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<void> {
  await ensureSeeded();
  const now = new Date();
  const monthKey = now.toISOString().slice(0, 7).replace("-", "");
  const full: AuditLogEntry = {
    ...entry,
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now.toISOString(),
  };
  await getStore().lpush(`audit:${monthKey}`, full);
}

export async function getAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  await ensureSeeded();
  const monthKey = new Date().toISOString().slice(0, 7).replace("-", "");
  return getStore().lrange<AuditLogEntry>(`audit:${monthKey}`, 0, limit - 1);
}

// Leads
export async function saveQuoteLead(lead: QuoteLead): Promise<void> {
  await ensureSeeded();
  await getStore().lpush("leads", lead);
}

export async function getQuoteLeads(): Promise<QuoteLead[]> {
  await ensureSeeded();
  return getStore().lrange<QuoteLead>("leads", 0, 100);
}

// Gear Checkout Logs
export async function saveGearLog(record: GearCheckoutRecord): Promise<void> {
  await ensureSeeded();
  await getStore().lpush("gearlogs", record);
}

export async function getGearLogs(): Promise<GearCheckoutRecord[]> {
  await ensureSeeded();
  return getStore().lrange<GearCheckoutRecord>("gearlogs", 0, 100);
}

export async function markGearLogReturned(
  logId: string,
  conditionIn: string,
  damaged = false
): Promise<GearCheckoutRecord | null> {
  await ensureSeeded();
  const store = getStore();
  const list = await store.lrange<GearCheckoutRecord>("gearlogs", 0, 100);
  const idx = list.findIndex((l) => l.id === logId);
  if (idx === -1) return null;
  const updated: GearCheckoutRecord = {
    ...list[idx],
    returnedAt: new Date().toISOString(),
    conditionIn,
    status: damaged ? "damaged" : "returned",
  };
  await store.lset("gearlogs", idx, updated);
  return updated;
}

// Revenue metrics
export async function recordRevenue(dateKey: string, amountIdr: number): Promise<void> {
  const compact = getJakartaCompactDate(dateKey);
  await getStore().incrby(`metrics:revenue:${compact}`, Math.round(amountIdr));
}

