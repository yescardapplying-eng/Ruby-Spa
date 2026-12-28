# Ruby Spa — Baseline & Upgrade Architecture Audit

**Audit Date:** 2026-12-28
**Production Domain:** `https://rubyspa.noorweb.in/`
**Backup Preserved:** `_backup/v1-single-page/` and git tag `v1-single-page`

## 1. Baseline Single-Page Audit (Pre-Upgrade)

| Component | Baseline State (`v1-single-page`) | Upgrade Action Taken |
|---|---|---|
| Architecture | Single-page HTML/CSS/JS site (`index.html`) | Preserved single-page UX + expanded into 131 static HTML pages in `dist/` |
| Brand Identity | Ruby Spa horizontal 3:1 logo + 1:1 favicon set + `#781D38` / `#350F20` / `#C5A46D` palette | Preserved verbatim across all shared headers, footers, and favicons |
| Contact & Booking | `+91 97712 34792` Call & WhatsApp CTAs, 24/7 booking messaging | Preserved across every header, card, drawer, floating bar, and footer |
| Service Menu & Pricing | 7 services (₹1,500–₹3,500); Body Ubtan & Full Body Polish have no invented duration | Preserved exact rates, durations, and service names |
| Curated Imagery | 17 WebP/JPEG photographs + `-480w` / `-768w` responsive variants | Preserved all 17 curated assets with updated service & blog placement |
| Reviews Container | Hidden placeholder (`#reviews` with `hidden`, `data-reviews-verified="false"`) | Preserved safely hidden until genuine customer reviews are provided |
| Footer Credit | Clickable `Designed by Noor Web` linking to `https://noorweb.in/` | Preserved across all 131 static pages |

## 2. Read-Only Reference Audit (`d:\Noor Web`)

| Metric | Finding in Noor Web Reference | Ruby Spa Resolution |
|---|---|---|
| Unique Slugs Extracted | 811 HTML links -> **803 unique slugs** across 15 states/UTs (8 duplicate links removed) | Merged + expanded to **860 unique locations** across all **36 States & Union Territories** |
| NCR Classification | 7 Haryana/UP hubs nested under `Delhi NCR` | Re-mapped accurately: 4 -> `Haryana`, 3 -> `Uttar Pradesh`, 45 -> `Delhi` |
| PIN Code Coverage | Zero local postal PINs stored on individual pages | Queried India Post API (`api.postalpincode.in`): **784 verified** (692 exact + 92 parent city); **76** quarantined as `PIN_VERIFICATION_REQUIRED` |
| SEO Content Risk | Static city-swap templates across hundreds of URLs | Published **47 independently authored City/Locality pages** + **36 State hubs**; consolidated 187 localities into parent guides instead of cloning doorway pages |
