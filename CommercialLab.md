# CommercialLab: Build Prompt for a Commercial Photo, Video and Podcast Studio Website

You are a senior full stack engineer and product designer. Build a complete, production quality **prototype** website called **CommercialLab** using the specification below. Follow every section. When something is not specified, choose the option that is simplest, most robust and most mobile friendly.

## 0. Non negotiable rules (read first)

1. **Tech stack:** Next.js (App Router, TypeScript, latest stable), Tailwind CSS, deployed on **Vercel**. Backend data on **Upstash Redis**. Payments through **Xendit**.
2. **Currency:** everything is in **IDR (Indonesian Rupiah)** only. No other currency anywhere. Format as `Rp 1.500.000` (dot as thousand separator, no decimals) in both languages.
3. **Bilingual ID/EN:** a language toggle labelled **ID / EN** appears in the header on **every page** (public site, login, client portal, staff portal, admin portal). The chosen language **must persist** when navigating between pages, after a refresh, and after login or logout. Default language is **ID**.
4. **Mock accounts:** the login page shows demo credentials for every role (client, staff, admin) with a one tap "Fill" button for each.
5. **Three portals:** one portal per role: **Client Portal**, **Staff Portal**, **Admin Portal**. Each role only sees its own portal; access to other portals is blocked.
6. **Mobile first:** perfect on 360 px wide screens. No horizontal scrolling, no text or buttons cut off, no overflowing tables, no overlapping elements. Test at 360, 390, 414, 768, 1024 and 1440 px.
7. **Typography rule:** in **all visible website text** (UI copy, headings, data, dictionaries, SEO meta), do **not** use the em dash (the long dash) or the en dash. Also avoid unnecessary hyphen symbols: write "add on", "check in", "ecommerce", "real time", "09.00 to 12.00" instead of hyphenated forms or dash ranges. Use commas, periods, colons, the word "to" / "sampai", or line breaks instead. Add an automated check (see section 15).
8. **Prototype mode:** the site must run fully without real API keys. If Xendit keys are missing, use a built in **mock payment page** that simulates success, pending and failure. If Upstash keys are missing, fall back to an in memory store with the same interface so the demo still works locally.

## 1. Business overview

**CommercialLab** is a commercial production studio in Jakarta that rents out photo, video and podcast studios, plus camera, lighting and audio gear, and offers optional crew (photographer, videographer, editor, podcast engineer, MUA, stylist). Its customers are brands, UMKM (small businesses), ecommerce sellers, agencies, content creators, podcasters and corporate teams.

**Core customer journey (the heart of the website):**

1. **Studio and gear pricing page:** transparent hourly rates for each studio, gear rental prices, crew and add ons, ready made packages.
2. **Hourly slot reservation:** pick a studio, pick a date, pick hourly slots on a live availability grid, add gear and crew.
3. **Instant payment:** pay immediately through Xendit (QRIS, Virtual Account, ewallets, cards). The slot is held for 15 minutes while paying.
4. **Client file delivery gallery:** after the shoot, the client logs in and views, selects, comments on and downloads final photos, videos and podcast audio in a private gallery.

**Brand positioning:** "Professional studios, booked in minutes. From brief to final files in one place."
Indonesian: "Studio profesional, booking dalam hitungan menit. Dari brief sampai file final dalam satu tempat."

**Fictional business details (use consistently):**

* Name: CommercialLab
* Address: Jl. Kemang Raya No. 88, Bangka, Mampang Prapatan, Jakarta Selatan 12730
* Operating hours: every day, 07.00 to 23.00 WIB (Asia/Jakarta timezone). Overnight bookings on request.
* WhatsApp: +62 812 0000 8888 (placeholder)
* Email: hello@commerciallab.id
* Instagram / TikTok / YouTube: @commerciallab.id

## 2. Branding and visual identity

The visual direction is inspired by the reference site **https://studioartc.pages.dev/**: warm, editorial, quiet luxury, neutral earthy tones, lots of white space, serif display headings with a clean sans body, pill shaped buttons. Adapt it to feel slightly more "commercial production" (sharper grids, more data, confident dark sections).

### 2.1 Color tokens (define in Tailwind config and as CSS variables)

| Token | Hex | Usage |
|---|---|---|
| `ivory` | `#FAF9F6` | Main page background (light) |
| `linen` | `#F4F1EA` | Section background, cards, text on dark |
| `bone` | `#EAE5DC` | Alternate sections, borders on light |
| `mist` | `#E2DDD5` | Dividers, input borders |
| `sandstone` | `#C8B9A6` | Primary accent, highlights, selected slots |
| `taupe` | `#B3AAA0` | Muted text on dark, secondary icons |
| `umber` | `#5E554D` | Body text secondary, captions |
| `cocoa` | `#3A3631` | Borders on dark, hover states on dark |
| `charcoal` | `#1E1D1B` | Primary text, primary buttons, dark sections |
| `espresso` | `#181715` | Footer, admin sidebar, deepest background |
| `brick` | `#9A3B2E` | Error, destructive actions, "booked" slots |
| `rose` | `#E0A294` | Soft warning, "held / pending" slots |
| `navy` | `#31517D` | Info, links inside admin tables |
| `whatsapp` | `#25D366` | Floating WhatsApp button only |

Rules:

* Light theme by default (ivory background, charcoal text). Use charcoal / espresso full width dark sections for hero overlays, "How it works" and the footer.
* Primary button: charcoal background, linen text, fully rounded (pill, `border-radius: 9999px`). Hover: sandstone background, espresso text.
* Secondary button: transparent with 1 px charcoal border, pill shaped.
* Success states use a muted olive `#6B7F5A` (add as token `olive`).
* Maintain WCAG AA contrast. Never put taupe text on ivory for body copy.

### 2.2 Typography

* Display / headings: **Cormorant Garamond** (400, 500, 600, italic 400), via `next/font/google`.
* Body / UI: **Plus Jakarta Sans** (400, 500, 600), via `next/font/google`.
* Heading scale must use `clamp()` so long Indonesian words never overflow on 360 px screens. Add `overflow-wrap: anywhere` on headings and long labels.
* Small uppercase eyebrow labels with wide letter spacing above section titles (example: "STUDIOS", "PRICE LIST 2027").

### 2.3 Imagery and motion

* Use high quality placeholder images (Unsplash source URLs or local `/public/images` placeholders) of: white cyclorama studios, product tables, podcast rooms with microphones, video sets, lighting gear.
* Use `next/image` with proper `sizes`, blur placeholders, and lazy loading.
* Subtle motion only: fade and rise on scroll, soft image zoom on hover. Respect `prefers-reduced-motion`.
* Logo: wordmark "CommercialLab" in Cormorant Garamond with "Lab" in italic, plus a simple square aperture mark in SVG.

## 3. Information architecture and routes

Use a **locale segment** in the URL so language is always explicit and shareable: `/id/...` and `/en/...`.

### 3.1 Public site

| Route | Page |
|---|---|
| `/[lang]` | Home |
| `/[lang]/studios` | All studios overview |
| `/[lang]/studios/[slug]` | Studio detail (gallery, specs, floor plan, rates, availability preview, book button) |
| `/[lang]/gear` | Gear rental catalog with filters |
| `/[lang]/pricing` | Full price list: studios, gear, crew, add ons, packages, membership |
| `/[lang]/packages` | Ready made production packages |
| `/[lang]/services` | Crew and production services |
| `/[lang]/industries` | Use cases: ecommerce, brands, F&B, fashion, podcasters, corporate, livestream sellers |
| `/[lang]/portfolio` | Work samples filterable by Photo, Video, Podcast |
| `/[lang]/process` | How it works (booking to delivery) |
| `/[lang]/guides` | Knowledge hub list (articles) |
| `/[lang]/guides/[slug]` | Article detail |
| `/[lang]/faq` | FAQ |
| `/[lang]/policies` | Studio rules, cancellation, reschedule, overtime, damage, privacy, terms |
| `/[lang]/about` | About the studio and team |
| `/[lang]/contact` | Contact, map embed, custom quote form |
| `/[lang]/book` | Booking wizard |
| `/[lang]/book/checkout` | Order summary and payment |
| `/[lang]/book/status/[bookingId]` | Payment result and booking confirmation |
| `/[lang]/pay/mock/[invoiceId]` | Mock Xendit payment page (prototype mode only) |
| `/[lang]/login` | Login with demo credentials panel |
| `/[lang]/register` | Client registration (optional, simple) |

### 3.2 Client Portal (role: `client`)

| Route | Page |
|---|---|
| `/[lang]/client` | Dashboard: next booking countdown, active galleries, credits balance, quick rebook |
| `/[lang]/client/bookings` | Upcoming and past bookings |
| `/[lang]/client/bookings/[id]` | Booking detail: QR check in pass, reschedule, cancel, add gear, download invoice |
| `/[lang]/client/galleries` | All delivery galleries |
| `/[lang]/client/galleries/[id]` | Gallery: view, favorite, comment, request revision, download |
| `/[lang]/client/invoices` | Invoices and payment history (printable invoice page) |
| `/[lang]/client/membership` | Membership tier, prepaid hour credits, referral code |
| `/[lang]/client/profile` | Profile, company details (for invoices with NPWP), password, language preference |

### 3.3 Staff Portal (role: `staff`, for crew, studio managers, editors)

| Route | Page |
|---|---|
| `/[lang]/staff` | Today: schedule across studios, assigned jobs, check in queue |
| `/[lang]/staff/schedule` | Weekly calendar of assigned sessions |
| `/[lang]/staff/jobs/[id]` | Job detail: client brief, shot list, gear list, prep checklist, notes |
| `/[lang]/staff/checkin` | Scan or type the booking code to check in a client, start and end session timer, log overtime |
| `/[lang]/staff/gear` | Gear checkout and return log, condition reports |
| `/[lang]/staff/uploads` | Upload deliverables into a client gallery, set status (Proofing, Final, Delivered) |

### 3.4 Admin Portal (role: `admin`)

| Route | Page |
|---|---|
| `/[lang]/admin` | Dashboard KPIs: revenue today / week / month (IDR), occupancy % per studio, upcoming sessions, pending payments, top gear |
| `/[lang]/admin/calendar` | Master calendar of all studios (day and week views), drag to block slots for maintenance |
| `/[lang]/admin/bookings` | All bookings with filters, status changes, manual booking, refunds |
| `/[lang]/admin/bookings/[id]` | Booking detail and audit log |
| `/[lang]/admin/studios` | Studios CRUD: name (ID/EN), specs, photos, hourly rate, peak rate, minimum hours |
| `/[lang]/admin/gear` | Gear inventory CRUD: stock count, daily and hourly rate, condition, maintenance status |
| `/[lang]/admin/pricing` | Peak / off peak rules, weekend surcharge, promo codes, membership tiers |
| `/[lang]/admin/packages` | Packages CRUD |
| `/[lang]/admin/clients` | Client CRM: history, lifetime value, notes, tags |
| `/[lang]/admin/galleries` | All galleries, expiry dates, download stats, access links |
| `/[lang]/admin/payments` | Xendit transactions, statuses, webhook log, export CSV |
| `/[lang]/admin/staff` | Staff accounts, roles, assignments |
| `/[lang]/admin/reports` | Revenue by studio, by service, by month; occupancy heatmap by hour and weekday |
| `/[lang]/admin/settings` | Business hours, buffer minutes, hold minutes, tax rate, cancellation rules, WhatsApp number |

Every portal has its own layout: a sidebar on desktop that becomes a bottom tab bar (max 5 items plus a "More" sheet) on mobile. The ID / EN toggle and a logout button are always visible in every portal header.

## 4. Bilingual system (ID / EN) in detail

This is critical. Implement it exactly like this:

1. **URL based locale:** all pages live under `app/[lang]/...` where `lang` is `id` or `en`. Use `generateStaticParams` to return both locales for static pages.
2. **Middleware** (`middleware.ts`, or `proxy.ts` if the installed Next.js version uses that name): if a request has no locale prefix, redirect to the locale saved in the `cl_lang` cookie, otherwise to the `Accept-Language` best match, otherwise to `id`. The middleware also protects portal routes (see section 9).
3. **Toggle behavior:** the `LanguageToggle` component reads the current pathname, swaps only the first segment (`/id/pricing?studio=cyclorama` becomes `/en/pricing?studio=cyclorama`), preserves the query string and hash, writes the `cl_lang` cookie (1 year, path `/`, SameSite Lax), and navigates with `router.replace`. It must not reset forms or the booking wizard state (keep wizard state in `sessionStorage` or in a Redis draft keyed by session).
4. **All internal links** go through a `LocalizedLink` helper that automatically prefixes the current locale. Never write a raw `href="/pricing"`. Add an ESLint rule or a simple test that fails on raw internal hrefs without the locale.
5. **Dictionaries:** `dictionaries/id.json` and `dictionaries/en.json` with identical key structures. Load them in server components with a `getDictionary(lang)` function and pass needed sections to client components. Add a type so missing keys are a TypeScript error.
6. **Content data** (studios, gear, packages, FAQ, guides) is stored with bilingual fields, for example `{ name: { id: "Studio Siklorama", en: "Cyclorama Studio" } }`.
7. **Dates and times** use `Intl.DateTimeFormat` with `id-ID` or `en-GB` and timezone `Asia/Jakarta`. Time display: `09.00` in ID and `09:00` in EN. Currency always uses `Intl.NumberFormat` with `id-ID` and IDR, no decimals, in both languages.
8. **Emails, invoices, WhatsApp messages and Xendit invoice descriptions** use the client's saved language.
9. `<html lang>` updates to `id` or `en`. Add `hreflang` alternate links and a localized `sitemap.xml`.
10. **Acceptance test:** open every page listed in section 3, toggle language, navigate to three other pages via the menu, refresh, log in and log out. The chosen language must remain active every time, and no untranslated string may appear.

## 5. Studios (content for the site)

Create these five spaces. Prices are examples; store them in Redis so admin can edit.

| Slug | Name (EN / ID) | Size and specs | Best for | Weekday rate / hour | Weekend & peak rate / hour | Minimum |
|---|---|---|---|---|---|---|
| `cyclorama` | Cyclorama Hall / Aula Siklorama | 10 x 12 m, 5 m ceiling, white infinity cove 7 m wide, drive in loading door, 3 phase power | Fashion, automotive, campaign video, large product | Rp 850.000 | Rp 1.000.000 | 2 hours |
| `daylight` | Daylight Loft / Loft Cahaya Alami | 8 x 9 m, south facing windows, concrete and brick walls, blackout curtains | Lifestyle, editorial, portraits, lookbook | Rp 550.000 | Rp 650.000 | 2 hours |
| `product` | Product Table Lab / Lab Foto Produk | 5 x 6 m, 2 shooting tables, sweep backdrops, overhead rig, turntable | Ecommerce catalog, F&B, cosmetics, jewelry | Rp 350.000 | Rp 425.000 | 1 hour |
| `podcast` | Podcast Room / Ruang Podcast | Acoustically treated, 4 seat set, 3 camera setup, RODECaster Pro II, Shure SM7B x4, LED set lights, interchangeable backdrop | Video podcast, interviews, talk shows | Rp 450.000 | Rp 550.000 | 2 hours |
| `live` | Livestream & Green Screen Studio / Studio Livestream & Green Screen | 6 x 7 m, green screen wall, dedicated fiber 1 Gbps, streaming PC, teleprompter | TikTok Shop and Shopee Live selling, webinars, virtual production | Rp 400.000 | Rp 500.000 | 2 hours |

**Included in every studio booking:** basic continuous lighting kit, C stands, sandbags, Wi Fi, air conditioning, makeup and changing room, steamer and iron, mineral water, free parking for 2 cars. Podcast Room additionally includes microphones and recording to SD card with raw file handoff.

**Peak hours:** weekdays 17.00 to 23.00, weekends and public holidays all day. Off peak weekday mornings 07.00 to 10.00 get 15% off automatically.

Each studio detail page shows: photo gallery (swipeable on mobile), 360 view placeholder, floor plan image, spec list with icons, included items, optional add ons, power and load in info, "Perfect for" tags, 7 day availability preview, reviews, and a sticky "Book this studio" button (sticky bottom bar on mobile).

## 6. Gear rental catalog

Categories and example items (all rates in IDR, per session up to 12 hours, with an hourly option for in studio use):

* **Cameras:** Sony FX3 (Rp 750.000), Sony A7 IV (Rp 450.000), Canon EOS R5 (Rp 600.000), Blackmagic Pocket 6K Pro (Rp 500.000), Fujifilm GFX 100S medium format (Rp 1.200.000)
* **Lenses:** Sony 24 to 70 mm f2.8 GM II (Rp 250.000), Sony 85 mm f1.4 GM (Rp 200.000), Canon RF 100 mm Macro (Rp 200.000), Sigma 18 to 35 mm f1.8 Art (Rp 150.000)
* **Lighting:** Aputure LS 600d Pro (Rp 400.000), Aputure Amaran 200x (Rp 150.000), Godox AD600 Pro strobe (Rp 250.000), Profoto B10 kit (Rp 450.000), Nanlite PavoTube II 30X pair (Rp 200.000)
* **Modifiers and grip:** Octabox 150 cm, strip softbox, beauty dish, reflector 5 in 1, boom arm, V flat pair, black flags
* **Audio:** Shure SM7B (Rp 100.000), RODE Wireless PRO kit (Rp 200.000), Sennheiser MKE 600 shotgun (Rp 150.000), Zoom F6 recorder (Rp 250.000)
* **Motion and support:** DJI RS 4 Pro gimbal (Rp 350.000), slider 100 cm, video tripod with fluid head, teleprompter 17 inch
* **Monitoring and power:** Atomos Ninja V monitor, V mount battery set, tethering kit with 15 m cable and laptop
* **Backdrops:** paper rolls in 12 colors (Rp 75.000 per use, charged per meter used for long rolls)

Catalog features: filter by category, brand and availability on a chosen date; search; gear detail modal with specs and "Add to booking"; stock aware (cannot add more than available for the selected slots); bundles ("Podcast 4 Mic Bundle", "Product Lighting Bundle", "Run and Gun Video Bundle") at a discount. A **security deposit** (shown clearly) is required for gear taken outside the studio; in studio use needs no deposit.

## 7. Crew, services and packages

### 7.1 Crew and services (per hour, minimum 2 hours)

* Photographer: Rp 350.000 per hour
* Videographer: Rp 450.000 per hour
* Podcast engineer / switcher operator: Rp 300.000 per hour
* Livestream operator and host coordinator: Rp 300.000 per hour
* Lighting assistant: Rp 150.000 per hour
* MUA (makeup artist): Rp 750.000 per session
* Wardrobe and product stylist: Rp 500.000 per session
* Photo retouching: Rp 35.000 per image (basic), Rp 90.000 per image (high end)
* Video editing: from Rp 750.000 per finished minute (short form), podcast episode edit from Rp 500.000 per episode
* Short form clips from podcast (Reels / TikTok / Shorts with captions): Rp 150.000 per clip
* Rush delivery (24 hours): plus 50%

### 7.2 Packages

| Package | Includes | Price |
|---|---|---|
| Podcast Starter | 2 hours Podcast Room, engineer, 3 camera recording, raw files in 24 hours | Rp 1.350.000 |
| Podcast Pro | 3 hours Podcast Room, engineer, full episode edit, 5 short clips with captions, thumbnail | Rp 3.500.000 |
| Ecommerce Catalog 50 | 3 hours Product Table Lab, photographer, 50 retouched images on white background | Rp 3.750.000 |
| Brand Campaign Day | 10 hours Cyclorama Hall, photographer, videographer, lighting assistant, MUA, 30 retouched images, 1 minute hero video | Rp 18.500.000 |
| Live Selling Monthly | 8 sessions x 3 hours in Livestream Studio, operator, stable fiber, prime time slots | Rp 9.900.000 |
| Content Creator Half Day | 4 hours Daylight Loft, lighting kit, 1 hour photographer | Rp 2.450.000 |

### 7.3 Membership and credits (suggested retention feature)

* **Lab Member:** buy prepaid hour credits. 10 hours for Rp 4.500.000 (save 10%), 25 hours for Rp 10.500.000 (save 16%). Credits valid 6 months, usable on any studio at the weekday rate equivalent.
* **Tiers:** Silver (after 20 booked hours, 5% off), Gold (after 60 hours, 10% off, priority booking 60 days ahead), Black (after 150 hours, 15% off, free rescheduling anytime).
* **Referral:** both referrer and new client get Rp 100.000 credit after the first paid booking.

## 8. Booking engine (hourly slot reservation)

### 8.1 Booking wizard steps (`/[lang]/book`)

1. **Choose studio** (cards with image, rate, capacity). Can be preselected via `?studio=slug` or `?package=slug`.
2. **Choose date** using a horizontally scrollable 14 day strip plus a full month picker. Fully booked days are greyed.
3. **Choose hourly slots** on a grid from 07.00 to 23.00. Each slot shows: available (ivory with border), selected (sandstone), held by someone paying (rose, "On hold"), booked (brick muted, disabled), blocked for maintenance (striped, disabled), past (disabled). Selection must be contiguous and respect the studio minimum. Show the live total while selecting.
4. **Add gear, crew and add ons** with quantity steppers; stock checked against the selected time range.
5. **Details:** name, email, WhatsApp number, company (optional), NPWP for tax invoice (optional), number of people, shoot type, short brief, file upload for moodboard (optional), agree to policies checkbox. Logged in clients get fields prefilled.
6. **Review and pay:** itemized summary (studio hours with peak / off peak breakdown, gear, crew, discounts, promo code, credits applied, tax, total in IDR). Choose **full payment** or **50% down payment** (DP only allowed for totals above Rp 3.000.000; remaining balance due 24 hours before the session via a second Xendit invoice).

Guest checkout is allowed; an account is auto created and login details are sent by email so the client can access the delivery gallery later.

### 8.2 Rules

* **Buffer:** 30 minutes automatic buffer after each booking for cleanup and reset (configurable). Buffer blocks the next half slot; show it as part of the booked block.
* **Hold:** when the client clicks "Pay", selected slots are locked for **15 minutes** in Redis. If payment is not completed, the hold expires automatically and the slots are released.
* **Overtime:** charged per 30 minutes at 1.25 times the hourly rate, logged by staff at check out, paid through a Xendit payment link sent by WhatsApp and email.
* **Cancellation:** more than 72 hours before: full refund as credit or 90% refund to the original method. 24 to 72 hours: 50% refund as credit. Less than 24 hours: no refund.
* **Reschedule:** free once if requested more than 48 hours before; after that Rp 100.000 fee, subject to availability.
* **Booking window:** up to 45 days ahead (Gold and Black members 60 days).
* **Tax:** PPN rate is configurable in admin settings (default 11%). Prices on the public pricing page are shown before tax with a clear note.

### 8.3 Concurrency (no double booking)

* Slot lock key per studio, date and hour. Use Redis `SET key value NX EX 900` for every selected slot in a single Lua script or `MULTI` transaction so the whole range is locked atomically or not at all.
* On successful payment webhook, convert holds into permanent booked slots (no expiry) and write the booking record.
* Gear stock: keep a per hour counter hash per gear item; increment within the same atomic script and reject if it exceeds stock.

## 9. Authentication, roles and mock accounts

* Custom lightweight auth: email and password, passwords hashed with `bcryptjs`, session ID stored in an **HttpOnly, Secure, SameSite Lax** cookie named `cl_session`, session data in Redis with a 7 day TTL (sliding).
* Roles: `client`, `staff`, `admin`.
* Middleware rules: `/[lang]/client/*` requires `client` (admins may impersonate for support); `/[lang]/staff/*` requires `staff` or `admin`; `/[lang]/admin/*` requires `admin`. Unauthorized users are redirected to `/[lang]/login?next=...` keeping the language. Wrong role sees a friendly "No access" page with a link to their own portal.
* After login, redirect by role: client to `/[lang]/client`, staff to `/[lang]/staff`, admin to `/[lang]/admin`.
* Seed script (`scripts/seed.ts`, also runnable from an admin "Reset demo data" button) creates all demo data.

### 9.1 Demo credentials panel (shown on the login page)

Show a card titled "Demo accounts" / "Akun demo" under the login form, with three rows. Each row has the role badge, email, password, a copy button and a "Fill" / "Isi" button that fills the form.

| Role | Email | Password | Lands on |
|---|---|---|---|
| Client | client@commerciallab.id | Client123! | Client Portal with 2 upcoming bookings, 1 past booking, 2 galleries (1 proofing, 1 delivered), 6 hours of credits, Silver tier |
| Staff | staff@commerciallab.id | Staff123! | Staff Portal with today's assigned sessions and 1 gallery awaiting upload |
| Admin | admin@commerciallab.id | Admin123! | Admin Portal with 30 days of sample revenue, bookings and occupancy data |

Also seed 2 extra clients (a brand and a podcaster) so admin lists and reports look realistic.

## 10. Payments with Xendit

* Use the **Xendit Invoice API** (REST via `fetch` from server route handlers, no client side secret). Create an invoice with: `external_id` = booking ID, `amount` in IDR (integer), `currency: "IDR"`, payer email, localized description, item list, `invoice_duration` = 900 seconds to match the slot hold, `success_redirect_url` and `failure_redirect_url` pointing to `/[lang]/book/status/[bookingId]`.
* Enabled methods: QRIS, Virtual Accounts (BCA, BNI, BRI, Mandiri, Permata), ewallets (OVO, DANA, ShopeePay, LinkAja), credit and debit cards.
* **Webhook:** route handler at `/api/webhooks/xendit`. Verify the callback token header (`x-callback-token`) against `XENDIT_CALLBACK_TOKEN`. Make it idempotent (store processed event IDs in Redis). On `PAID` or `SETTLED`: confirm booking, convert holds, send confirmation email and WhatsApp link, create the empty delivery gallery. On `EXPIRED`: release holds and mark booking expired.
* Status page polls the booking status every 3 seconds (max 2 minutes) and shows success with a check in QR code, "Add to Google Calendar" and ".ics" download, or a retry button.
* **Refunds:** admin can trigger a refund (Xendit refund API for ewallet and card; manual flag for VA) or issue credit instead.
* **Mock mode:** if `XENDIT_SECRET_KEY` is not set, create a fake invoice in Redis and redirect to `/[lang]/pay/mock/[invoiceId]`, which looks like a simple payment page with buttons "Simulate paid", "Simulate expired", "Simulate failed" that call the same internal webhook logic.

## 11. Client file delivery gallery

The premium differentiator. Build it carefully.

* Each booking gets a gallery with status: **Waiting for files**, **Proofing**, **Final**, **Delivered**, **Expired**.
* Supports **photos** (grid with lightbox, pinch zoom on mobile, swipe navigation), **videos** (HTML5 player with poster, multiple resolutions), **podcast audio** (waveform style player, chapter markers), and **documents** (PDF call sheets, invoices).
* **Proofing mode:** watermarked, lower resolution previews. Client marks favorites (heart), adds comments per file, and submits a selection ("Select 30 of 120 photos for retouching"). Show a counter for the package limit.
* **Revision requests:** per file comment thread between client and staff, with status (Open, In progress, Done).
* **Final delivery:** full resolution downloads per file, "Download all" as ZIP (generated server side or via pre zipped archive), and per folder download (Photos, Videos, Audio, Raw).
* **Sharing:** client can create a read only share link for their team with optional password and expiry, toggle whether downloads are allowed.
* **Expiry:** galleries stay available for 30 days after delivery (configurable), with a reminder email 7 days before expiry and an option to extend for Rp 150.000 per 30 days via Xendit.
* **Storage:** for the prototype use placeholder media URLs stored in Redis. Structure the code with a `StorageProvider` interface and a Vercel Blob implementation ready (`BLOB_READ_WRITE_TOKEN`) so real uploads can be switched on. Staff upload uses direct client uploads with signed tokens, supports multiple files, progress bars and resume on failure.
* **Analytics:** track views and downloads per file for admin.

## 12. Home page content (section by section)

1. **Header:** logo, nav (Studios, Gear, Pricing, Packages, Portfolio, Guides, Contact), ID / EN toggle, Login, primary "Book now" button. On mobile: logo, ID / EN toggle, hamburger opening a full height sheet with large tap targets.
2. **Hero:** full bleed studio image or muted looping video, eyebrow "JAKARTA COMMERCIAL STUDIO", headline "Photo, video and podcast studios ready when you are." / "Studio foto, video dan podcast siap kapan pun Anda." Subtext, primary "Check availability", secondary "See price list". A quick booking bar: studio select, date, start time, duration, search button (stacks vertically on mobile).
3. **Trust bar:** client logos (placeholder), stats: "5 studios", "120+ gear items", "2.000+ sessions", "4.9 Google rating".
4. **Studios grid:** 5 studio cards with rate "from Rp 350.000 per hour" and "Book" button.
5. **How it works:** 4 steps: Choose studio and time, Pay instantly, Shoot with our crew or your team, Receive files in your private gallery.
6. **Packages highlight:** 3 best selling packages.
7. **Podcast spotlight:** dedicated section for the podcast studio with audio sample player and video clip.
8. **Gear highlight:** horizontal scroller of popular gear.
9. **Industries:** ecommerce, fashion, F&B, beauty, corporate, podcasters, live sellers, agencies.
10. **Portfolio preview:** masonry grid with Photo / Video / Podcast filter chips.
11. **Client gallery teaser:** mockup of the delivery gallery with benefits (private, fast, organized, downloadable anytime).
12. **Testimonials:** carousel of 6 reviews with name, company, rating.
13. **Live availability teaser:** "Next available slots today" list pulled from Redis.
14. **FAQ preview:** 6 top questions.
15. **Final CTA:** dark section "Ready to create?" with Book and WhatsApp buttons.
16. **Footer:** address, map link, hours, contact, quick links, policies, social icons, payment method logos (QRIS, VA banks, ewallets, cards), language toggle again, copyright.
17. **Floating WhatsApp button** (bottom right, does not cover the mobile sticky booking bar).

## 13. Additional niche content to include

Write full bilingual content for these so the site feels real and helps SEO:

### 13.1 Guides (knowledge hub, at least 6 articles)

* "How to prepare for a product photo shoot: a complete checklist" (product prep, steaming, labels, quantity per hour estimates)
* "Starting a video podcast in Jakarta: gear, format and budget in Rupiah"
* "Cyclorama vs natural light studio: which one fits your campaign?"
* "How many photos can you shoot per hour for ecommerce?" (realistic numbers: 15 to 25 SKUs per hour on white, 6 to 10 styled scenes per hour)
* "Live selling setup that converts: lighting, audio and internet"
* "Writing a creative brief your photographer will love" (with downloadable brief template)

### 13.2 FAQ (at least 20 questions, grouped)

Groups: Booking, Payment, Studio Use, Gear, Crew, Files and Delivery, Podcast, Policies. Examples:

* Can I bring my own photographer and gear? (Yes, studio only rental is allowed.)
* Is there parking and a loading area? How early can I arrive for setup?
* Can I pay with QRIS or bank transfer? Is a down payment possible?
* What happens if my session runs over time?
* How long until I receive my files? (Raw: same day via gallery. Retouched photos: 3 to 5 working days. Edited video: 5 to 10 working days. Podcast episode: 3 working days.)
* Do you provide tax invoices (faktur pajak) for companies?
* Are food, pets, smoke machines, confetti or open flames allowed? (Food shoots allowed in the Product Lab with protection; smoke machine only with hazer approval; confetti has a cleaning fee.)
* Is the podcast room soundproof? Can I livestream directly to YouTube?
* How long are my files stored?

### 13.3 Studio rules (policies page)

Arrival and setup time counts as booking time; keep the cyclorama floor clean (shoe covers provided); repainting fee for cyc damage (Rp 500.000); gear damage liability; maximum people per studio; no smoking indoors; noise rules for the podcast room; client responsible for music licensing in their content; photo release and privacy; data retention.

### 13.4 Other suggested features (implement in the prototype)

* **Quote builder** for custom projects on the contact page (multi day, outdoor, agency projects) that emails a summary and creates a lead in admin.
* **Availability widget** embeddable script (future), for now a shareable "check availability" link per studio.
* **Promo codes** (percent or fixed IDR, date range, usage limit, studio restrictions).
* **Gift cards / vouchers** purchasable via Xendit (Rp 500.000, Rp 1.000.000, Rp 2.500.000).
* **Check in QR pass** in the client portal; staff scans it in the Staff Portal.
* **Automated reminders** (email, WhatsApp click to chat link): 24 hours before, 2 hours before, balance due for DP bookings, gallery ready, gallery expiring.
* **Reviews request** after delivery with a link to Google reviews.
* **Shot list and brief builder** in the client booking detail so crew can prepare.
* **Occupancy heatmap** and **dynamic off peak discounts** suggestion in admin reports.
* **Maintenance blocks** for studios and gear.
* **Audit log** of all admin actions.
* **Accessibility:** keyboard navigable slot grid, ARIA labels, focus rings, alt text in both languages.
* **SEO:** localized metadata per page, Open Graph images, JSON LD (`LocalBusiness`, `Product` / `Offer` for studios with IDR prices, `FAQPage`, `Article`), `robots.txt`, sitemap with both locales, canonical URLs.
* **Analytics:** Vercel Analytics and Speed Insights; booking funnel events (view pricing, start booking, select slot, pay click, paid).

## 14. Data model (Upstash Redis)

Use `@upstash/redis` (REST, works on Vercel Edge and Node runtimes). Use colon separated keys. Store objects as JSON or hashes. Suggested keys:

```
user:{userId}                      hash  profile, role, passwordHash, lang, tier, credits
user:email:{email}                 string userId
session:{sessionId}                json  userId, role, expires (TTL 7 days)
studio:{slug}                      json  bilingual content, rates, minimum hours, active
studios                            set   studio slugs
gear:{gearId}                      json  bilingual content, stock, rates, deposit, status
gear:all                           set   gear IDs
package:{slug}                     json
booking:{bookingId}                json  client, studio, date, start, end, items, totals, status, payment info
bookings:byDate:{yyyymmdd}         zset  bookingIds scored by start time
bookings:byUser:{userId}           zset  bookingIds scored by created time
slot:{studio}:{yyyymmdd}:{hh}      string bookingId or "hold:{bookingId}" (holds have EX 900)
gearuse:{gearId}:{yyyymmdd}        hash  hour to quantity used
invoice:{invoiceId}                json  Xendit invoice mirror
webhook:processed:{eventId}        string (TTL 30 days) for idempotency
gallery:{galleryId}                json  bookingId, status, expiry, share settings
gallery:{galleryId}:files          list  file objects (type, url, previewUrl, size, favorite, comments count)
comment:{fileId}                   list  comments
promo:{code}                       json
settings                           hash  buffer, hold minutes, tax rate, hours, policies
audit:{yyyymm}                     list  admin actions
metrics:revenue:{yyyymmdd}         string IDR total
```

Wrap all access in a typed repository layer (`lib/db/*.ts`) so the in memory fallback and Redis share one interface.

## 15. Project structure

Use camelCase or PascalCase file names (avoid hyphenated file names):

```
CommercialLab/
  app/
    [lang]/
      layout.tsx                 fonts, html lang, header, footer, dictionary provider
      page.tsx                   home
      studios/ gear/ pricing/ packages/ services/ industries/
      portfolio/ process/ guides/ faq/ policies/ about/ contact/
      book/ (page.tsx, checkout/, status/[bookingId]/)
      pay/mock/[invoiceId]/
      login/ register/
      client/ (layout.tsx with client sidebar, pages from section 3.2)
      staff/  (layout.tsx with staff sidebar, pages from section 3.3)
      admin/  (layout.tsx with admin sidebar, pages from section 3.4)
    api/
      auth/ (login, logout, me)
      availability/              GET slots for studio and date
      bookings/                  POST create draft and hold, PATCH reschedule / cancel
      payments/ (create invoice, mock actions)
      webhooks/xendit/
      galleries/ (files, favorites, comments, selection, share, zip)
      admin/ (CRUD endpoints, reports, seed)
    sitemap.ts
    robots.ts
  components/
    layout/ (Header, Footer, MobileMenu, LanguageToggle, LocalizedLink, PortalSidebar, BottomTabBar)
    booking/ (StudioPicker, DateStrip, SlotGrid, AddOnPicker, OrderSummary, PriceTag)
    gallery/ (GalleryGrid, Lightbox, VideoPlayer, AudioPlayer, CommentThread, SelectionBar)
    ui/ (Button, Card, Badge, Input, Select, Sheet, Dialog, Tabs, Toast, Skeleton, EmptyState)
  dictionaries/ (id.json, en.json)
  lib/
    i18n.ts                      locales, getDictionary, formatIDR, formatDate, formatTime
    auth.ts                      session helpers, requireRole
    db/                          redis client, memory fallback, repositories
    booking.ts                   pricing engine, peak rules, buffer, atomic hold script
    xendit.ts                    invoice create, refund, webhook verify, mock mode
    storage.ts                   StorageProvider interface, Vercel Blob implementation
  data/seed/                     studios, gear, packages, faq, guides, demo users, demo bookings
  scripts/
    seed.ts
    checkTypography.ts           fails build if em dash or en dash found in dictionaries, data or components
  middleware.ts                  locale redirect and role protection
  .env.example
```

### 15.1 Environment variables (`.env.example`)

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
XENDIT_SECRET_KEY=
XENDIT_CALLBACK_TOKEN=
SESSION_SECRET=
BLOB_READ_WRITE_TOKEN=
DEMO_MODE=true
```

### 15.2 Typography check script

`scripts/checkTypography.ts` scans `dictionaries/`, `data/` and `components/` for the em dash character (U+2014) and en dash character (U+2013) and exits with an error listing file and line. Run it in `prebuild` so Vercel builds fail if a dash slips in. Also review copy manually for unnecessary hyphens in visible text.

## 16. Mobile quality checklist (must pass)

* Global: `html, body { overflow-x: clip; }` plus fix root causes (never rely on it alone). All containers use `max-width: 100%` and responsive padding (16 px on mobile).
* No fixed pixel widths on content; use `minmax(0, 1fr)` grids and `min-width: 0` on flex children so long words and IDR amounts wrap instead of overflowing.
* Price tables become stacked cards below 768 px. Admin data tables become card lists or horizontally scrollable **inside their own container** with a visible scroll hint (never the whole page).
* Slot grid: 2 to 3 columns on mobile with 44 px minimum tap targets; date strip scrolls horizontally within its container with scroll snap.
* Sticky bottom bar on booking and studio pages showing total in IDR and the main button; add bottom padding so content is never hidden behind it or the WhatsApp button. Respect iOS safe areas (`env(safe-area-inset-bottom)`).
* Header height stays compact on mobile; the ID / EN toggle remains visible (not hidden inside the menu only).
* Modals and sheets are full screen on mobile with a visible close button and scrollable body.
* Forms: correct input types (`tel`, `email`), 16 px font size on inputs to avoid iOS zoom, labels above fields.
* Images never stretch; use `object-fit: cover` with fixed aspect ratios.
* Test both languages on mobile, since Indonesian strings are often longer than English.

## 17. Performance, security and quality

* Lighthouse mobile target: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 100.
* Server components by default; client components only for interactive parts (toggle, slot grid, gallery, forms).
* Cache public content with ISR; availability is always dynamic (`no store`).
* Validate all inputs with `zod` on the server. Rate limit login, booking and webhook endpoints with `@upstash/ratelimit`.
* Never expose secrets to the client. Check role on every API route, not only in middleware.
* Prices are always recalculated on the server; never trust totals from the client.
* Use integers for all IDR amounts.
* Friendly empty states, loading skeletons, error boundaries and a localized 404 page.

## 18. Deliverables and acceptance criteria

The build is done when:

1. `npm run dev` works with **no env vars** (memory store plus mock payments), and `npm run build` passes including the typography check.
2. It deploys to Vercel and works with real Upstash and Xendit test keys.
3. A guest can go from pricing page to studio, pick hourly slots, add gear and crew, pay (mock or Xendit test), see confirmation, and then log in to see the booking and later the gallery.
4. Two browsers trying to book the same slot cannot both succeed; an unpaid hold is released after 15 minutes.
5. All three demo accounts work from the login page "Fill" buttons and land in the correct portal; each portal blocks the other roles.
6. Staff can check in a booking, log overtime, and upload files to a gallery; the client sees them, favorites, comments, and downloads.
7. Admin can edit studio prices, block slots, view revenue in IDR, manage promo codes, refund a booking and reset demo data.
8. The ID / EN toggle works on every page, persists across navigation, refresh, login and logout, and no untranslated text appears.
9. Every page looks correct at 360 px with no horizontal scroll or cut off content, in both languages.
10. No em dash or en dash and no unnecessary hyphen appears anywhere in visible text.
11. A `README.md` explains setup, env vars, demo accounts, how mock payment works, and how to switch on Xendit, Upstash and Vercel Blob.

