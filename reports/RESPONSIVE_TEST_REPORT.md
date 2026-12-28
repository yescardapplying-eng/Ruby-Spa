# Ruby Spa — Automated Headless Chrome Responsive & UI Verification Report

**Test Date:** 2026-12-28
**Browser Engine:** Headless Google Chrome via Chrome DevTools Protocol (CDP)
**Viewport Matrix:** 21 widths (320px, 360px, 375px, 390px, 393px, 412px, 414px, 430px, 480px, 600px, 768px, 820px, 912px, 1024px, 1180px, 1280px, 1366px, 1440px, 1536px, 1920px, 2560px)
**Routes Verified:** 8 representative static pages

## 1. Viewport Overflow & Image Loading Matrix (21 Widths × 8 Pages = 168 Checks)

| Route | Loaded `<img>` Count | Broken Images | Horizontal Overflow Failures |
|---|---:|---:|---|
| `/` | 23 | 0 | 0/21 widths |
| `/services/aroma-body-massage/` | 10 | 0 | 0/21 widths |
| `/service-areas/` | 4 | 0 | 0/21 widths |
| `/service-areas/bihar/` | 8 | 0 | 0/21 widths |
| `/service-areas/bihar/patna/` | 21 | 0 | 0/21 widths |
| `/blog/` | 34 | 0 | 0/21 widths |
| `/blog/swedish-massage-vs-deep-tissue-massage/` | 8 | 0 | 0/21 widths |
| `/contact/` | 4 | 0 | 0/21 widths |

## 2. Interactive Component & Conversion Verification

| Test Case | Result | Observed Details |
|---|---|---|
| Mobile Navigation Drawer (375px) | PASS | `is-open=true`, close/Escape restored `is-open=false` |
| Sequential Single-Open FAQ Accordion | PASS | Init open: 0, Click Q1: 1, Mid-collapse gap: 0, Post-340ms Q2 open: 1 |
| Gallery Lightbox & Keyboard Navigation | PASS | Closed->Open->Next (`Elegant spa reception lounge with tufted seating and warm ambient lighting. (2 / 6)`)->Escape closed |
| Hidden Reviews 2s Infinite Carousel Scaffold | PASS | Hidden by default (`hidden=true`, `data-reviews-verified=false`); in-memory 2.25s test auto-advanced slide index 0 -> 1 |
| Service Areas Directory Search, PIN & State Filter | PASS | Init: `Showing 860 of 860 verified service areas across 36 States & UTs` | PIN `800001`: `Showing 4 of 860 verified service areas across 36 States & UTs` | Rajasthan: `Showing 56 of 860 verified service areas across 36 States & UTs` |
| Call & WhatsApp Conversion Links | PASS | Call links: 15 (bad: 0), WhatsApp links: 16 (bad: 0) |
| Runtime Console Exceptions | PASS (0) | Zero uncaught console errors across all tested pages |


