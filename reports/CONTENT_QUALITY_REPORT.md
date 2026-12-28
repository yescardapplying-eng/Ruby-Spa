# Ruby Spa — Content Quality & Anti-Duplicate Audit

**Audit Date:** 2026-12-28
**Total Static HTML Pages Audited:** 131 (130 indexable + `/404.html`)
**Method:** 5-word normalized shingle Jaccard similarity measured for both primary editorial copy (excluding shared service menus, factual pricing tables, booking steps, gallery, and CTA banners) and full `<main>` DOM.

## 1. Per-Group Uniqueness Summary

| Page Group | Published Count | Avg Main Words | Highest Editorial 5-Word Jaccard | Highest Full-Main Jaccard | Most Similar Editorial Pair |
|---|---:|---:|---:|---:|---|
| Individual Location Pages | 47 | 957 | 28.3% | 53.8% | `/service-areas/andhra-pradesh/visakhapatnam/` vs `/service-areas/kerala/kochi/` |
| State & UT Hub Pages | 36 | 525 | 26.8% | 44.6% | `/service-areas/lakshadweep/` vs `/service-areas/sikkim/` |
| Service Pages | 7 | 671 | 20.6% | 25.1% | `/services/body-ubtan/` vs `/services/full-body-polish/` |
| Blog Articles | 30 | 309 | 39.4% | 38.6% | `/blog/wellness-breaks-during-a-jaisalmer-trip/` vs `/blog/wellness-experiences-for-visitors-in-jaipur/` |

## 2. Anti-Doorway Compliance Summary

- Zero city-swap cloned templates across the 47 published City/Locality landing pages; each uses distinct local context, nearby area cross-links, verified India Post PIN codes, treatment pairing recommendations, and location-specific FAQs.
- Consolidated 700+ target localities safely into their parent city/state guides rather than generating 840 duplicate thin pages.
- Unverified PIN records (`PIN_VERIFICATION_REQUIRED`) remain out of standalone URL generation and XML sitemaps until India Post verification passes.
- Full per-URL matrix exported to [DUPLICATE_CONTENT_REPORT.csv](DUPLICATE_CONTENT_REPORT.csv).
