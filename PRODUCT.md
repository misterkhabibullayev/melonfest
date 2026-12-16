# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary — Domestic & international visitors / tourists:** Planning a summer trip to Khiva (Arda Khiva & Ichan Qal'a), discovering the festival atmosphere, tasting heritage Khorezm melons, checking the 3-day program, venue directions, and practical visitor info (free entry, hours).
- **Secondary — Farmers, growers & craft participants:** Reviewing nomination rules, competition categories, and contacting the organizing committee to participate or exhibit in regional pavilions.
- **Secondary — Media, partners & sponsors:** Accessing official multilingual news releases, high-resolution festival photography, promo videos, partner attribution, and direct official contacts.

## Product Purpose

Official multilingual digital portal for the International **Qovun Sayli** Festival (`qovunsayli.uz`) held in historic Khiva, Khorezm, Uzbekistan. It informs visitors, participants, and international audiences about Khorezm's melon-growing heritage and festival program, delivers live official news and photo galleries, and channels participant/partner inquiries directly to the organizing committee.

## Positioning

The single authoritative, government-backed multilingual showcase of Khorezm's 3,000+ year melon cultivation heritage in Khiva — uniting 7 interface languages, 10-language promo videos, 12 authentic Uzbek melon variety profiles, live official media feeds, and a Khiva 360° virtual tour link in one free-access public portal.

## Operating Context

- Used across mobile phones (visitors on the ground in Khiva or discovering via `@qovunsayli` Instagram) and desktop browsers (international travelers, media, and institutional partners).
- Frequently accessed over variable or slow mobile networks; network resilience, timeout diagnostics, and non-blocking error states are essential.
- Paired with official social channels (Instagram `@qovunsayli`, Telegram, YouTube, Facebook), Google Maps directions to Arda Khiva, and the external Khiva 360° virtual tour (`khiva360.nazzar.uz`).

## Capabilities and Constraints

- **Multilingual support:** 7 UI locales (`uz`, `en`, `ru`, `es`, `fr`, `zh`, `ja`) with localized API content (`qovunsayli.uz/api/{lang}/news`, gallery, and contact submission; API maps `zh` → `cn` and `ja` → `jp`).
- **Core routes:** Home (`/`), About Festival (`/about`), Photo Gallery (`/gallery`), News (`/news`, `/news/:id`), Contents Directory (`/contents`), Nominations (`/nomination`), Contact (`/contact`), and Login (`/login`, currently Coming Soon).
- **Site-wide search:** Indexes all static pages, melon varieties, program days, FAQs, directory items, nominations, contacts, and live news articles with Uzbek Latin diacritic tolerance.
- **Contact form:** International phone country picker, quick topic starters, 500-character message limit, and live API submission (`POST /contact`).
- **Pre-announcement embargo (durable constraint):** Nominations and Grand Prize details are officially announced on **August 5** by the official jury/commission. Until officially announced, no specific car brand or prize model may be named or depicted on `/nomination` or `/about` (mystery silhouette & August 5 notice remain in place).
- **Open/undecided facts:**
  - Exact 2026 festival dates remain subject to final official confirmation (season: July – August; `siteConfig.festivalSchedule.exactDate` is `null` until officially locked).
  - User account / registration workflows behind `/login` are not yet live (currently Coming Soon).
- **Deployment:** SPA hosted with clean client-side route rewrites (`vercel.json`).

## Brand Commitments

- **Official Name:** Qovun Sayli (International Melon Festival, Khiva, Khorezm).
- **Official Partners:** Xorazm viloyati hokimligi (`xorazm.uz`), Uzbekistan Travel (`uzbekistan.travel`), Khorezm Heritage (`my-khorezm.uz`).
- **Developer Attribution:** Limon (`public/media/logo/limon.webp`, presented cleanly without background box or hover motion).
- **Voice & Terminology:** Warm, hospitable, authoritative cultural tone; navigation uses "Festival haqida" (About Festival) and "Video lavha" (Video reel); Uzbek locale follows the project's established Latin orthography.
- **Entry Policy:** Free public entry to festival grounds (Arda Khiva & Ichan Qal'a).

## Evidence on Hand

- **Live backend data (`https://qovunsayli.uz/api`):** Official multilingual news articles (`/{lang}/news`), photo gallery (`/{lang}/gallery`), and contact form endpoint.
- **Brand & festival media:** Official logo (`public/media/logo.png`), Khiva elder hero visual (`public/media/heroimage.png`), festival photography (`public/media/about1.jpg`–`about3.jpg`), official Instagram preview (`public/media/instagram-screen.jpg`), partner logos (`public/media/partners/`), and 12 botanically accurate melon variety images (`public/media/melons/`).
- **Promo videos:** 10 localized Full HD festival videos (`public/media/videos/{uz,en,ru,tr,ar,cn,de,es,fr,jp}.mp4`).
- **Official contacts:** `+998 62 224 67 36`, `+998 93 466 10 01`, `+998 98 577 57 11`, `info@qovunsayli.uz`, Monday–Friday `09:00–18:00` (Tashkent time).
- **Do not fabricate:** Unannounced 2026 nomination winners, unannounced Grand Prize car models/brands, fake ticket prices, or invented testimonials.

## Product Principles

1. **Cultural authenticity first:** Represent Khiva and Khorezm melon heritage accurately — from real melon varieties to official decree/venue facts — without generic filler.
2. **Instant clarity for visitors in any language:** Every visitor across all 7 languages should find festival dates, venue directions, melon varieties, news, and contacts within seconds.
3. **Graceful under real-world connectivity:** Slow or offline mobile connections must surface clear diagnostics and top-level network notifications rather than broken screens.
4. **Respect official embargoes:** Keep unannounced prizes, nominations, and dates explicitly marked as pending official announcement until confirmed.
5. **Accessible to every guest:** Preserve government-portal accessibility controls across every page, modal, and media view.

## Accessibility & Inclusion

- Required built-in accessibility controls across all pages: Light/Dark theme switch, Grayscale mode (implemented via non-breaking overlay so fixed modals and videos remain functional), and 3-tier root text scaling (`A-`, `A`, `A+`).
- Keyboard navigation and focus rings across interactive modals, dropdowns, carousels, and site search (`Ctrl+K` / `Esc` / arrow keys), plus `prefers-reduced-motion` support via Framer Motion `MotionConfig`.
