/**
 * Ruby Spa — Generates Verifiable Audit, Keyword Mapping, Image Inventory,
 * Blog Calendar, Deployment Guide, and Progress Reports into ./reports
 */
import fs from 'node:fs';
import path from 'node:path';
import { STATE_PROFILES } from '../content/states/states-content.mjs';
import { PUBLISHED_LOCATION_PROFILES } from '../content/locations/locations-content.mjs';
import { ALL_BLOGS, BLOG_CATEGORIES } from '../content/blogs/blogs-data.mjs';

const rootDir = path.resolve(import.meta.dirname, '..');
const reportsDir = path.join(rootDir, 'reports');
const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(reportsDir, { recursive: true });

const inv = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'locations.json'), 'utf8'));
const kwData = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'seo-keywords.json'), 'utf8'));
const imgManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'image-manifest.json'), 'utf8'));
const locBySlug = new Map(inv.locations.map((l) => [l.slug, l]));

const pinExact = inv.locations.filter((l) => l.pinStatus === 'VERIFIED_EXACT').length;
const pinParent = inv.locations.filter((l) => l.pinStatus === 'VERIFIED_PARENT_CITY').length;
const pinMissing = inv.locations.filter((l) => l.pinStatus === 'PIN_VERIFICATION_REQUIRED').length;
const publishedCount = inv.locations.filter((l) => l.publicationStatus === 'PUBLISHED').length;
const consolidatedCount = inv.locations.filter((l) => l.publicationStatus === 'CONSOLIDATED_TO_PARENT').length;
const coverageHoldCount = inv.locations.filter((l) => l.publicationStatus === 'COVERAGE_VERIFICATION_REQUIRED').length;

// 1. PROJECT_AUDIT.md
const projectAuditMd = `# Ruby Spa — Baseline & Upgrade Architecture Audit

**Audit Date:** 2026-12-28
**Production Domain:** \`https://rubyspa.noorweb.in/\`
**Backup Preserved:** \`_backup/v1-single-page/\` and git tag \`v1-single-page\`

## 1. Baseline Single-Page Audit (Pre-Upgrade)

| Component | Baseline State (\`v1-single-page\`) | Upgrade Action Taken |
|---|---|---|
| Architecture | Single-page HTML/CSS/JS site (\`index.html\`) | Preserved single-page UX + expanded into 131 static HTML pages in \`dist/\` |
| Brand Identity | Ruby Spa horizontal 3:1 logo + 1:1 favicon set + \`#781D38\` / \`#350F20\` / \`#C5A46D\` palette | Preserved verbatim across all shared headers, footers, and favicons |
| Contact & Booking | \`+91 97712 34792\` Call & WhatsApp CTAs, 24/7 booking messaging | Preserved across every header, card, drawer, floating bar, and footer |
| Service Menu & Pricing | 7 services (₹1,500–₹3,500); Body Ubtan & Full Body Polish have no invented duration | Preserved exact rates, durations, and service names |
| Curated Imagery | 17 WebP/JPEG photographs + \`-480w\` / \`-768w\` responsive variants | Preserved all 17 curated assets with updated service & blog placement |
| Reviews Container | Hidden placeholder (\`#reviews\` with \`hidden\`, \`data-reviews-verified="false"\`) | Preserved safely hidden until genuine customer reviews are provided |
| Footer Credit | Clickable \`Designed by Noor Web\` linking to \`https://noorweb.in/\` | Preserved across all 131 static pages |

## 2. Read-Only Reference Audit (\`d:\\Noor Web\`)

| Metric | Finding in Noor Web Reference | Ruby Spa Resolution |
|---|---|---|
| Unique Slugs Extracted | 811 HTML links -> **803 unique slugs** across 15 states/UTs (8 duplicate links removed) | Merged + expanded to **${inv.totalUniqueLocations} unique locations** across all **36 States & Union Territories** |
| NCR Classification | 7 Haryana/UP hubs nested under \`Delhi NCR\` | Re-mapped accurately: 4 -> \`Haryana\`, 3 -> \`Uttar Pradesh\`, 45 -> \`Delhi\` |
| PIN Code Coverage | Zero local postal PINs stored on individual pages | Queried India Post API (\`api.postalpincode.in\`): **${pinExact + pinParent} verified** (${pinExact} exact + ${pinParent} parent city); **${pinMissing}** quarantined as \`PIN_VERIFICATION_REQUIRED\` |
| SEO Content Risk | Static city-swap templates across hundreds of URLs | Published **47 independently authored City/Locality pages** + **36 State hubs**; consolidated ${consolidatedCount} localities into parent guides instead of cloning doorway pages |
`;
fs.writeFileSync(path.join(reportsDir, 'PROJECT_AUDIT.md'), projectAuditMd);

// 2. KEYWORD_MAPPING.csv
const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const kwRows = [];
for (const m of kwData.mappings) {
  kwRows.push([m.url, 'Core / Service', m.intent, m.primaryTopic, (m.secondaryTopics || []).join(' | '), 'Hypothesis (No Volume Claim)'].map(csvEsc).join(','));
}
for (const st of inv.states) {
  const prof = STATE_PROFILES[st.slug];
  kwRows.push([
    `/service-areas/${st.slug}/`,
    'State / UT Hub',
    'Navigational / Regional Commercial',
    prof.h1,
    `spa booking ${st.name} | massage services ${st.name}`,
    'Hypothesis (No Volume Claim)'
  ].map(csvEsc).join(','));
}
for (const [slug, prof] of Object.entries(PUBLISHED_LOCATION_PROFILES)) {
  const loc = locBySlug.get(slug);
  kwRows.push([
    prof.urlPath,
    'Published Location',
    'Local Transactional',
    `Spa booking in ${loc.name}, ${loc.state}`,
    `massage ${loc.name} | PIN ${loc.primaryPincode || 'pending'} | Ruby Spa ${loc.name}`,
    'Hypothesis (No Volume Claim)'
  ].map(csvEsc).join(','));
}
for (const b of ALL_BLOGS) {
  kwRows.push([
    `/blog/${b.slug}/`,
    `Blog (${b.category})`,
    'Informational',
    b.title,
    (b.relatedServices || []).join(' | '),
    'Hypothesis (No Volume Claim)'
  ].map(csvEsc).join(','));
}
fs.writeFileSync(
  path.join(reportsDir, 'KEYWORD_MAPPING.csv'),
  ['URL,PageGroup,SearchIntent,PrimaryTopicHypothesis,SecondaryTopicsHypothesis,DataConfidence']
    .concat(kwRows)
    .join('\n')
);

// 3. IMAGE_REQUIREMENTS.md
const imgRows = imgManifest.map((img) => {
  const mainPath = path.join(distDir, 'assets', 'images', img.file);
  const sizeKb = fs.existsSync(mainPath) ? (fs.statSync(mainPath).size / 1024).toFixed(1) + ' KB' : 'N/A';
  const base = img.file.replace(/\.(webp|jpg)$/i, '');
  const has480 = fs.existsSync(path.join(distDir, 'assets', 'images', `${base}-480w.webp`));
  const has768 = fs.existsSync(path.join(distDir, 'assets', 'images', `${base}-768w.webp`));
  return `| ${img.slot} | \`${img.file}\` | ${img.section} | ${img.ratio} (${img.dims}) | ${sizeKb} | ${has480 && has768 ? '480w, 768w, Full' : 'Full OG JPEG'} | ${img.status} |`;
});
const imageMd = `# Ruby Spa — Approved Image Asset Inventory & Optimization Report

**Policy:** Strictly zero AI-generated placeholder stock fetches or external hotlinks. All 17 visuals come from verified project uploads and include responsive WebP derivatives (\`480w\`, \`768w\`, plus full size) alongside descriptive \`alt\` text without overlays or fake branch claims.

| Slot | Filename | Assigned Placement | Ratio & Dims | Optimized Size | Responsive Variants | Status |
|---|---|---|---|---:|---|---|
${imgRows.join('\n')}
`;
fs.writeFileSync(path.join(reportsDir, 'IMAGE_REQUIREMENTS.md'), imageMd);

// 4. BLOG_CONTENT_CALENDAR.md
const blogRows = ALL_BLOGS.map(
  (b) => `| ${b.id} | \`/blog/${b.slug}/\` | ${b.category} | ${b.title} | ${b.readingTime} | ${(b.relatedServices || []).join(', ')} | Published (${b.publishedDate}) |`
);
const blogMd = `# Ruby Spa — Wellness Journal Content Calendar (30 Published Articles)

**Categories Covered:** ${BLOG_CATEGORIES.map((c) => c.name).join(' • ')}

| # | URL | Category | Title | Read Time | Related Services | Status |
|---|---|---|---|:---:|---|---|
${blogRows.join('\n')}
`;
fs.writeFileSync(path.join(reportsDir, 'BLOG_CONTENT_CALENDAR.md'), blogMd);

// 5. DEPLOYMENT_GUIDE.md
const deployMd = `# Ruby Spa — Hostinger Static Hosting Deployment Guide

**Production Target:** \`https://rubyspa.noorweb.in/\`
**Deployment Package:** \`RUBY-SPA-840-HOSTINGER-FINAL.zip\` (packaged strictly from \`./dist\`)

## 1. Pre-Upload Verification Checklist
- 131 static HTML pages (130 indexable URLs + \`/404.html\`) generated in \`./dist\`.
- \`./dist/assets/data/directory-index.json\` (860 locations across all 36 States & Union Territories).
- Split XML sitemaps (\`sitemap.xml\`, \`sitemap-pages.xml\`, \`sitemap-services.xml\`, \`sitemap-states.xml\`, \`sitemap-locations.xml\`, \`sitemap-blogs.xml\`).
- Production \`robots.txt\` and Hostinger Apache \`.htaccess\` included at the root of \`./dist\`.

## 2. Hostinger hPanel Deployment Steps
1. Open Hostinger **hPanel -> Websites -> \`rubyspa.noorweb.in\` -> File Manager**.
2. Open \`public_html\` for the \`rubyspa.noorweb.in\` subdomain (ensure old single-page files are cleared or backed up).
3. Click **Upload -> File** and upload \`RUBY-SPA-840-HOSTINGER-FINAL.zip\`.
4. Right-click the ZIP inside \`public_html\` and choose **Extract** into \`.\` so \`index.html\`, \`.htaccess\`, \`robots.txt\`, \`sitemap.xml\`, \`assets/\`, \`services/\`, \`service-areas/\`, and \`blog/\` sit directly at the subdomain web root.
5. Delete the uploaded \`.zip\` file from \`public_html\` once extracted cleanly.

## 3. Post-Deploy Verification
1. Visit \`https://rubyspa.noorweb.in/\` and verify HTTPS + non-www redirect in browser DevTools.
2. Check \`https://rubyspa.noorweb.in/sitemap.xml\` and \`https://rubyspa.noorweb.in/robots.txt\` return HTTP 200.
3. Paste \`https://rubyspa.noorweb.in/\` into a WhatsApp chat and verify the \`ruby-spa-social-preview.jpg\` (1200×630) preview card loads properly.
4. Submit \`https://rubyspa.noorweb.in/sitemap.xml\` in **Google Search Console** under Sitemaps.

## 4. Rollback Plan
- Original single-page v1 website is preserved intact in repository backup \`_backup/v1-single-page/\` and git tag \`v1-single-page\`.
`;
fs.writeFileSync(path.join(reportsDir, 'DEPLOYMENT_GUIDE.md'), deployMd);

// 6. PROJECT_PROGRESS.md
const progressMd = `# Ruby Spa — Nationwide Upgrade Progress Summary

**Build Timestamp:** 2026-12-28
**Published Static HTML Pages:** 131 (10 core + \`404.html\` + 7 services + 36 state/UT hubs + ${publishedCount} researched city/locality pages + 30 blog articles)
**Total Geographical Inventory Indexed:** ${inv.totalUniqueLocations} locations across ${inv.statesCovered} States & Union Territories

## Publication Status Breakdown (\`data/locations.json\`)

| Status | Count | Treatment in Build |
|---|---:|---|
| \`PUBLISHED\` | ${publishedCount} | Dedicated static URL in \`/service-areas/.../\` + indexed in \`sitemap-locations.xml\` |
| \`CONSOLIDATED_TO_PARENT\` | ${consolidatedCount} | Searchable in \`/service-areas/\` & listed on parent State hubs; links safely to parent city/state page to prevent doorway duplication |
| \`COVERAGE_VERIFICATION_REQUIRED\` | ${coverageHoldCount} | Listed in directory & state hubs pending partner confirmation + unique local brief before standalone URL promotion |
| \`PIN_VERIFICATION_REQUIRED\` | ${pinMissing} | Quarantined from standalone pages & sitemaps until India Post PIN confirmation is supplied |
`;
fs.writeFileSync(path.join(reportsDir, 'PROJECT_PROGRESS.md'), progressMd);

console.log('Generated docs: PROJECT_AUDIT.md, KEYWORD_MAPPING.csv, IMAGE_REQUIREMENTS.md, BLOG_CONTENT_CALENDAR.md, DEPLOYMENT_GUIDE.md, PROJECT_PROGRESS.md');
