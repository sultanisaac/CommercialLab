# CommercialLab

CommercialLab is a bilingual (ID / EN) commercial photo, video, and podcast studio booking and client delivery platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Upstash Redis** (with an automatic in memory fallback), **Xendit Invoice API** (with a built in prototype payment simulator), and **Vercel Blob** support.

## Quick Start (Zero Env Vars Required)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without environment variables configured, CommercialLab automatically runs with:

1. **In memory data store** mirroring the exact Upstash Redis key model and atomic slot/gear reservation logic, pre seeded on boot.
2. **Built in Xendit Mock Payment Simulator** at `/[lang]/pay/mock/[invoiceId]` allowing you to simulate Paid, Expired, and Failed webhook outcomes.
3. **Prototype Storage Provider** for gallery deliverables using bundled studio media assets.

## Demo Accounts

Visit `/id/login` or `/en/login` and click the **Fill / Isi** button next to any role:

| Role | Email | Password | Portal |
|---|---|---|---|
| Client | `client@commerciallab.id` | `Client123!` | `/[lang]/client` (2 upcoming bookings, 2 past bookings, 2 galleries, 6 credit hours, Silver tier) |
| Staff | `staff@commerciallab.id` | `Staff123!` | `/[lang]/staff` (today sessions, check in & overtime logger, gear desk, gallery uploads) |
| Admin | `admin@commerciallab.id` | `Admin123!` | `/[lang]/admin` (KPIs, master calendar with slot blocking, CRUD, CRM, payments CSV, reports & heatmap) |

To reseed demo data via CLI:

```bash
npm run seed
```

Admins can also reset demo data at any time from the Admin Dashboard (**Reset Demo Data**).

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
XENDIT_SECRET_KEY=
XENDIT_CALLBACK_TOKEN=
SESSION_SECRET=
BLOB_READ_WRITE_TOKEN=
DEMO_MODE=true
```

### Switching on Production Services

1. **Upstash Redis**: Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or connect Vercel Upstash integration which provides `KV_REST_API_URL` and `KV_REST_API_TOKEN`; both pairs are auto detected). The repository layer (`lib/db/store.ts`) automatically switches from the in memory store to `@upstash/redis` with Lua atomic slot holds and `@upstash/ratelimit`.
2. **Xendit Live / Test Invoices**: Add `XENDIT_SECRET_KEY` and `XENDIT_CALLBACK_TOKEN`, and configure Xendit webhook URL to `https://your-domain.com/api/webhooks/xendit`. When `XENDIT_SECRET_KEY` is present, `/api/bookings` creates real Xendit invoices supporting QRIS, Virtual Accounts, ewallets, and cards.
3. **Vercel Blob Storage**: Add `BLOB_READ_WRITE_TOKEN` to switch `lib/storage.ts` from `PrototypeStorageProvider` to `VercelBlobStorageProvider` for direct deliverable uploads.
4. **Session Secret**: Set a strong random string in `SESSION_SECRET` in production for HMAC SHA256 session cookie signing.

## Verification Scripts

* `npm run check:typography` scans `dictionaries/`, `data/`, `components/`, and `app/` to ensure zero em dashes (U+2014) or en dashes (U+2013) appear anywhere. Runs automatically in `prebuild`.
* `npm run check:links` verifies that internal routes use `LocalizedLink` rather than raw non localized hrefs. Runs automatically in `prebuild`.
* `npm run build` executes both checks followed by the Next.js production build.
