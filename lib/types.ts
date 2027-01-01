import type { Locale, LocalizedText } from "./i18n";
import type { UserRole } from "./sessionToken";

export type MembershipTier = "Standard" | "Silver" | "Gold" | "Black";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  role: UserRole;
  lang: Locale;
  company?: string;
  npwp?: string;
  tier: MembershipTier;
  creditsHours: number;
  creditBalanceIdr: number;
  totalBookedHours: number;
  referralCode: string;
  notes?: string;
  tags?: string[];
  staffTitle?: LocalizedText;
  createdAt: string;
}

export interface StudioReview {
  id: string;
  author: string;
  company: string;
  rating: number;
  comment: LocalizedText;
  date: string;
}

export interface Studio {
  slug: string;
  name: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  dimensions: string;
  ceilingHeight: string;
  maxPeople: number;
  weekdayRate: number;
  weekendPeakRate: number;
  minHours: number;
  powerSpecs: LocalizedText;
  loadInInfo: LocalizedText;
  specs: LocalizedText[];
  included: LocalizedText[];
  bestFor: LocalizedText[];
  images: string[];
  floorPlanImage: string;
  active: boolean;
  reviews: StudioReview[];
}

export type GearCategory =
  | "cameras"
  | "lenses"
  | "lighting"
  | "modifiers"
  | "audio"
  | "motion"
  | "monitoring"
  | "backdrops";

export interface GearItem {
  id: string;
  name: string;
  brand: string;
  category: GearCategory;
  description: LocalizedText;
  specs: LocalizedText[];
  sessionRate: number; // up to 12 hours
  hourlyRate: number; // in studio hourly option
  deposit: number; // external rental deposit only
  stock: number;
  status: "available" | "maintenance";
  condition: LocalizedText;
  image: string;
}

export interface GearBundle {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  gearIds: string[];
  regularPrice: number;
  bundlePrice: number;
}

export interface CrewService {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  unit: "hour" | "session" | "image" | "minute" | "episode" | "clip";
  rate: number;
  minUnits: number;
  category: "crew" | "post" | "rush";
}

export interface StudioPackage {
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  studioSlug: string;
  durationHours: number;
  price: number;
  includes: LocalizedText[];
  deliverables: LocalizedText;
  retouchLimit: number;
  popular?: boolean;
  active: boolean;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checkedIn"
  | "completed"
  | "cancelled"
  | "expired"
  | "refunded";

export type PaymentStatus = "pending" | "partial" | "paid" | "expired" | "failed" | "refunded";

export interface BookingGearLine {
  gearId: string;
  name: string;
  quantity: number;
  unitRate: number;
  subtotal: number;
}

export interface BookingCrewLine {
  serviceId: string;
  name: LocalizedText;
  units: number;
  unitRate: number;
  subtotal: number;
}

export interface ShotListItem {
  id: string;
  title: string;
  notes: string;
  done: boolean;
}

export interface Booking {
  id: string;
  code: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  company?: string;
  npwp?: string;
  lang: Locale;
  studioSlug: string;
  studioName: LocalizedText;
  packageSlug?: string;
  packageName?: LocalizedText;
  date: string; // YYYY-MM-DD in Asia/Jakarta
  startHour: number; // 7 to 22
  endHour: number; // 8 to 23
  bufferMinutes: number;
  guests: number;
  shootType: string;
  brief: string;
  moodboardUrl?: string;
  gearItems: BookingGearLine[];
  crewItems: BookingCrewLine[];
  pricing: {
    studioBase: number;
    peakHours: number;
    offPeakHours: number;
    offPeakDiscount: number;
    gearSubtotal: number;
    crewSubtotal: number;
    packageSubtotal: number;
    tierDiscount: number;
    promoCode?: string;
    promoDiscount: number;
    creditsHoursUsed: number;
    creditsDiscount: number;
    taxableSubtotal: number;
    taxRate: number;
    taxAmount: number;
    total: number;
    paymentOption: "full" | "dp50";
    amountDueNow: number;
    remainingBalance: number;
  };
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  invoiceId?: string;
  balanceInvoiceId?: string;
  overtimeMinutes: number;
  overtimeCharge: number;
  overtimeInvoiceId?: string;
  rescheduleCount: number;
  checkedInAt?: string;
  checkedOutAt?: string;
  assignedStaffId?: string;
  shotList: ShotListItem[];
  prepChecklist: { id: string; label: string; done: boolean }[];
  staffNotes?: string;
  holdExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  externalId: string;
  bookingId?: string;
  userId: string;
  type: "booking" | "dp_balance" | "overtime" | "gallery_extension" | "voucher" | "membership";
  amount: number;
  currency: "IDR";
  status: "PENDING" | "PAID" | "SETTLED" | "EXPIRED" | "FAILED" | "REFUNDED";
  paymentMethod?: string;
  description: string;
  payerEmail: string;
  lang: Locale;
  invoiceUrl: string;
  isMock: boolean;
  expiresAt: string;
  paidAt?: string;
  refundedAt?: string;
  metadata?: Record<string, string | number | boolean>;
  createdAt: string;
}

export type GalleryStatus = "waitingFiles" | "proofing" | "final" | "delivered" | "expired";

export interface AudioChapter {
  timeSec: number;
  label: string;
}

export interface GalleryFile {
  id: string;
  galleryId: string;
  name: string;
  folder: "Photos" | "Videos" | "Audio" | "Raw" | "Documents";
  fileType: "photo" | "video" | "audio" | "document";
  url: string;
  previewUrl: string;
  sizeBytes: number;
  resolution?: string;
  durationSec?: number;
  chapters?: AudioChapter[];
  favorite: boolean;
  views: number;
  downloads: number;
  uploadedAt: string;
}

export interface FileComment {
  id: string;
  fileId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  status: "open" | "inProgress" | "done";
  createdAt: string;
}

export interface Gallery {
  id: string;
  bookingId: string;
  bookingCode: string;
  userId: string;
  clientName: string;
  title: LocalizedText;
  studioSlug: string;
  status: GalleryStatus;
  proofingLimit: number;
  selectionSubmitted: boolean;
  selectionSubmittedAt?: string;
  shareToken: string;
  shareEnabled: boolean;
  sharePassword?: string;
  shareAllowDownloads: boolean;
  shareExpiresAt?: string;
  expiresAt: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromoCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend: number;
  studioSlugs: string[]; // empty means all studios
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface StudioSettings {
  openHour: number;
  closeHour: number;
  bufferMinutes: number;
  holdMinutes: number;
  taxRatePercent: number;
  offPeakDiscountPercent: number;
  peakStartHour: number;
  overtimeMultiplier: number;
  galleryRetentionDays: number;
  galleryExtensionPrice: number;
  bookingWindowStandardDays: number;
  bookingWindowVipDays: number;
  whatsappNumber: string;
  email: string;
  address: string;
  cancellationFreeHours: number;
  rescheduleFreeHours: number;
  rescheduleFee: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface QuoteLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  projectType: string;
  estimatedDays: number;
  budgetRange: string;
  message: string;
  status: "new" | "contacted" | "quoted" | "won";
  createdAt: string;
}

export interface GearCheckoutRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  gearId: string;
  gearName: string;
  quantity: number;
  checkedOutAt: string;
  returnedAt?: string;
  conditionOut: string;
  conditionIn?: string;
  staffName: string;
  status: "checkedOut" | "returned" | "damaged";
}

export interface GuideArticle {
  slug: string;
  category: LocalizedText;
  readMinutes: number;
  publishedAt: string;
  coverImage: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  sections: {
    heading: LocalizedText;
    body: LocalizedText[];
    bullets?: LocalizedText[];
  }[];
  hasDownloadableTemplate?: boolean;
}

export interface FaqItem {
  id: string;
  group:
    | "booking"
    | "payment"
    | "studio"
    | "gear"
    | "crew"
    | "files"
    | "podcast"
    | "policies";
  question: LocalizedText;
  answer: LocalizedText;
}

export interface PortfolioItem {
  id: string;
  category: "photo" | "video" | "podcast";
  title: LocalizedText;
  client: string;
  studioSlug: string;
  image: string;
  deliverableNote: LocalizedText;
}

