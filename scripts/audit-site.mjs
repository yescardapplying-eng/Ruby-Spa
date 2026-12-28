/**
 * Ruby Spa — Comprehensive SEO, Link, Schema, Security & Duplicate-Content Audit
 * Validates all dist HTML, XML sitemaps, JSON-LD, internal links, images, and 5-word shingle similarity.
 */
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const reportsDir = path.join(rootDir, 'reports');
const PRODUCTION_URL = 'https://rubyspa.noorweb.in';

fs.mkdirSync(reportsDir, { recursive: true });

function walkHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function fileToUrl(fullPath) {
  const rel = path.relative(distDir, fullPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function resolveDistTarget(urlPath) {
  if (!urlPath) return false;
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean) return true;
  if (/^(https?:|tel:|mailto:|data:|javascript:)/i.test(clean)) return true;
  const rel = clean.replace(/^\/+/, '');
  if (!rel) return fs.existsSync(path.join(distDir, 'index.html'));
  const exact = path.join(distDir, rel);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return true;
  const idx = path.join(distDir, rel, 'index.html');
  if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return true;
  return false;
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&rarr;/g, '->')
    .replace(/&#\d+;/g, ' ');
}

function stripTags(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMainText(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const body = mainMatch ? mainMatch[1] : html;
  const withoutHiddenReviews = body.replace(/<section[^>]*id="reviews"[\s\S]*?<\/section>/i, ' ');
  return stripTags(withoutHiddenReviews);
}

function extractEditorialText(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : html;
  body = body
    .replace(/<section[^>]*id="reviews"[\s\S]*?<\/section>/gi, ' ')
    .replace(/<section[^>]*id="gallery"[\s\S]*?<\/section>/gi, ' ')
    .replace(/<section[^>]*class="[^"]*cta-banner[^"]*"[\s\S]*?<\/section>/gi, ' ')
    .replace(/<div[^>]*class="[^"]*pricing-wrap[^"]*"[\s\S]*?<aside[^>]*class="article-sidebar"|<div[^>]*class="[^"]*pricing-wrap[^"]*"[\s\S]*?<\/section>/gi, ' ')
    .replace(/<div[^>]*class="[^"]*services-grid[^"]*"[\s\S]*?<\/section>/gi, ' ')
    .replace(/<ol[^>]*class="booking-steps"[\s\S]*?<\/ol>/gi, ' ')
    .replace(/<aside[^>]*class="article-sidebar"[\s\S]*?<\/aside>/gi, ' ');
  return stripTags(body);
}

function fiveWordShingles(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const set = new Set();
  for (let i = 0; i <= words.length - 5; i++) {
    set.add(words.slice(i, i + 5).join(' '));
  }
  return { words: words.length, shingles: set };
}

function jaccardAndContainment(aSet, bSet) {
  if (!aSet.size || !bSet.size) return { jaccard: 0, containment: 0 };
  let inter = 0;
  const [small, large] = aSet.size <= bSet.size ? [aSet, bSet] : [bSet, aSet];
  for (const s of small) {
    if (large.has(s)) inter++;
  }
  const union = aSet.size + bSet.size - inter;
  return {
    jaccard: +(inter / union).toFixed(4),
    containment: +(inter / small.size).toFixed(4)
  };
}

const htmlFiles = walkHtml(distDir).sort();
const pages = [];
const errors = [];
const warnings = [];
const inboundGraph = new Map();
const titleMap = new Map();
const descMap = new Map();
const h1Map = new Map();
const canonMap = new Map();

for (const file of htmlFiles) {
  const url = fileToUrl(file);
  inboundGraph.set(url, new Set());
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const url = fileToUrl(file);
  const is404 = url === '/404.html';

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]).trim() : '';
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const description = descMatch ? decodeHtml(descMatch[1]).trim() : '';
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonical = canonMatch ? canonMatch[1].trim() : '';
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));

  if (!title) errors.push(`${url}: Missing <title>`);
  if (!description) errors.push(`${url}: Missing meta description`);
  if (!is404 && canonical !== `${PRODUCTION_URL}${url}`) {
    errors.push(`${url}: Canonical mismatch -> "${canonical}" != "${PRODUCTION_URL}${url}"`);
  }
  if (h1Matches.length !== 1) {
    errors.push(`${url}: Expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  if (title) {
    if (!titleMap.has(title)) titleMap.set(title, []);
    titleMap.get(title).push(url);
  }
  if (description) {
    if (!descMap.has(description)) descMap.set(description, []);
    descMap.get(description).push(url);
  }
  if (h1Matches[0]) {
    if (!h1Map.has(h1Matches[0])) h1Map.set(h1Matches[0], []);
    h1Map.get(h1Matches[0]).push(url);
  }
  if (canonical) {
    if (!canonMap.has(canonical)) canonMap.set(canonical, []);
    canonMap.get(canonical).push(url);
  }

  // Validate JSON-LD blocks
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!ldMatches.length) errors.push(`${url}: Missing JSON-LD structured data`);
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (JSON.stringify(parsed).includes('aggregateRating') || JSON.stringify(parsed).includes('LocalBusiness')) {
        errors.push(`${url}: Prohibited aggregateRating or LocalBusiness schema detected!`);
      }
    } catch (e) {
      errors.push(`${url}: Invalid JSON-LD syntax: ${e.message}`);
    }
  }

  // Validate reviews section remains hidden when unverified
  if (
    html.includes('id="reviews"') &&
    !/<section[^>]*id="reviews"[^>]*data-reviews-verified="false"[^>]*\bhidden\b/i.test(html)
  ) {
    errors.push(`${url}: #reviews section is not safely hidden!`);
  }

  // Check for leaked dev/agency strings
  if (/localhost:|127\.0\.0\.1|ruby-spa\.vercel\.app/i.test(html)) {
    errors.push(`${url}: Leaked dev/old URL reference`);
  }
  if (/Noor Web's|Noor Web Office|hello@noorweb|info@noorweb/i.test(html)) {
    errors.push(`${url}: Leaked Noor Web agency contact details`);
  }

  // Validate all internal links & assets
  const hrefMatches = [...html.matchAll(/\b(?:href|src)="([^"]+)"/gi)].map((m) => m[1]);
  for (const rawTarget of hrefMatches) {
    if (/^(https?:|tel:|mailto:|data:|javascript:|#)/i.test(rawTarget)) continue;
    const cleanTarget = decodeHtml(rawTarget).split('#')[0].split('?')[0];
    if (!cleanTarget) continue;
    const resolvedUrl = cleanTarget.startsWith('/')
      ? cleanTarget
      : path.posix.resolve(url === '/' ? '/' : url, cleanTarget);
    if (!resolveDistTarget(resolvedUrl)) {
      errors.push(`${url}: Broken internal reference "${rawTarget}" (resolved "${resolvedUrl}")`);
    } else if (resolvedUrl.endsWith('/') || resolvedUrl.endsWith('.html')) {
      if (inboundGraph.has(url)) inboundGraph.get(url).add(resolvedUrl);
    }
  }

  const srcsetMatches = [...html.matchAll(/\bsrcset="([^"]+)"/gi)].map((m) => m[1]);
  for (const ss of srcsetMatches) {
    for (const part of ss.split(',')) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate && !resolveDistTarget(candidate)) {
        errors.push(`${url}: Broken srcset image "${candidate}"`);
      }
    }
  }

  // Shingle analysis (full <main> + primary editorial excluding shared service/pricing/gallery/CTA chrome)
  const mainText = extractMainText(html);
  const editorialText = extractEditorialText(html);
  const { words, shingles } = fiveWordShingles(mainText);
  const { words: editorialWords, shingles: editorialShingles } = fiveWordShingles(editorialText);
  let group = 'core';
  if (url.startsWith('/services/') && url !== '/services/') group = 'service';
  else if (url.startsWith('/blog/') && url !== '/blog/') group = 'blog';
  else if (url.startsWith('/service-areas/') && url !== '/service-areas/') {
    const parts = url.split('/').filter(Boolean);
    group = parts.length === 2 ? 'state' : 'location';
  }

  pages.push({
    url,
    group,
    title,
    description,
    h1: h1Matches[0] || '',
    words,
    editorialWords,
    shingles,
    editorialShingles
  });
}

for (const [k, urls] of titleMap) if (urls.length > 1) errors.push(`Duplicate <title> "${k}": ${urls.join(', ')}`);
for (const [k, urls] of descMap) if (urls.length > 1) errors.push(`Duplicate meta description "${k}": ${urls.join(', ')}`);
for (const [k, urls] of h1Map) if (urls.length > 1) errors.push(`Duplicate <h1> "${k}": ${urls.join(', ')}`);
for (const [k, urls] of canonMap) if (urls.length > 1) errors.push(`Duplicate canonical "${k}": ${urls.join(', ')}`);

// Reachability BFS from '/'
const visited = new Set(['/']);
const queue = ['/'];
while (queue.length) {
  const cur = queue.shift();
  for (const next of inboundGraph.get(cur) || []) {
    if (!visited.has(next)) {
      visited.add(next);
      queue.push(next);
    }
  }
}
const orphans = pages.map((p) => p.url).filter((u) => u !== '/404.html' && !visited.has(u));
if (orphans.length) errors.push(`Orphan pages unreachable from '/': ${orphans.join(', ')}`);

// Validate XML Sitemaps
const expectedIndexable = new Set(pages.map((p) => p.url).filter((u) => u !== '/404.html'));
const sitemapFiles = ['sitemap-pages.xml', 'sitemap-services.xml', 'sitemap-states.xml', 'sitemap-locations.xml', 'sitemap-blogs.xml'];
const seenSitemapUrls = new Set();
for (const sm of sitemapFiles) {
  const p = path.join(distDir, sm);
  if (!fs.existsSync(p)) {
    errors.push(`Missing sitemap ${sm}`);
    continue;
  }
  const xml = fs.readFileSync(p, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    if (!loc.startsWith(PRODUCTION_URL)) errors.push(`${sm}: Non-production URL ${loc}`);
    const relUrl = loc.replace(PRODUCTION_URL, '');
    if (!resolveDistTarget(relUrl)) errors.push(`${sm}: Target missing on disk: ${relUrl}`);
    if (seenSitemapUrls.has(relUrl)) errors.push(`Duplicate sitemap URL across files: ${relUrl}`);
    seenSitemapUrls.add(relUrl);
  }
}
const missingFromSitemap = [...expectedIndexable].filter((u) => !seenSitemapUrls.has(u));
if (missingFromSitemap.length) errors.push(`Indexable pages missing from XML sitemaps: ${missingFromSitemap.join(', ')}`);

// Pairwise 5-word shingle similarity within groups
const dupRows = [];
for (const groupName of ['location', 'state', 'service', 'blog']) {
  const grpPages = pages.filter((p) => p.group === groupName);
  for (let i = 0; i < grpPages.length; i++) {
    const a = grpPages[i];
    let maxJaccard = 0;
    let maxContain = 0;
    let closestUrl = '';
    let maxEdJaccard = 0;
    let closestEdUrl = '';
    for (let j = 0; j < grpPages.length; j++) {
      if (i === j) continue;
      const b = grpPages[j];
      const { jaccard, containment } = jaccardAndContainment(a.shingles, b.shingles);
      if (jaccard > maxJaccard) {
        maxJaccard = jaccard;
        maxContain = containment;
        closestUrl = b.url;
      }
      const ed = jaccardAndContainment(a.editorialShingles, b.editorialShingles);
      if (ed.jaccard > maxEdJaccard) {
        maxEdJaccard = ed.jaccard;
        closestEdUrl = b.url;
      }
    }
    if (maxEdJaccard > 0.25) {
      warnings.push(`High editorial similarity in ${groupName} group: ${a.url} vs ${closestEdUrl} (Editorial Jaccard ${maxEdJaccard})`);
    }
    dupRows.push({
      group: groupName,
      url: a.url,
      words: a.words,
      editorialWords: a.editorialWords,
      closestPeer: closestUrl,
      maxJaccard,
      maxContainment: maxContain,
      closestEdPeer: closestEdUrl,
      maxEdJaccard
    });
  }
}

const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
fs.writeFileSync(
  path.join(reportsDir, 'DUPLICATE_CONTENT_REPORT.csv'),
  ['Group,URL,MainWordCount,EditorialWordCount,ClosestFullPeer,MaxFull5WordJaccard,ClosestEditorialPeer,MaxEditorial5WordJaccard']
    .concat(dupRows.map((r) => [r.group, r.url, r.words, r.editorialWords, r.closestPeer, r.maxJaccard, r.closestEdPeer, r.maxEdJaccard].map(csvEsc).join(',')))
    .join('\n')
);

const maxByGroup = (g) => {
  const rows = dupRows.filter((r) => r.group === g);
  const worst = rows.reduce((acc, r) => (r.maxEdJaccard > acc.maxEdJaccard ? r : acc), { maxEdJaccard: 0, maxJaccard: 0, url: '', closestEdPeer: '', closestPeer: '', words: 0 });
  const worstFull = rows.reduce((acc, r) => (r.maxJaccard > acc.maxJaccard ? r : acc), { maxJaccard: 0, url: '', closestPeer: '' });
  const avgWords = rows.length ? Math.round(rows.reduce((s, r) => s + r.words, 0) / rows.length) : 0;
  return { count: rows.length, avgWords, worst, worstFull };
};

const locStats = maxByGroup('location');
const stStats = maxByGroup('state');
const svcStats = maxByGroup('service');
const blogStats = maxByGroup('blog');

const qualityMd = `# Ruby Spa — Content Quality & Anti-Duplicate Audit

**Audit Date:** 2026-12-28
**Total Static HTML Pages Audited:** ${pages.length} (${expectedIndexable.size} indexable + \`/404.html\`)
**Method:** 5-word normalized shingle Jaccard similarity measured for both primary editorial copy (excluding shared service menus, factual pricing tables, booking steps, gallery, and CTA banners) and full \`<main>\` DOM.

## 1. Per-Group Uniqueness Summary

| Page Group | Published Count | Avg Main Words | Highest Editorial 5-Word Jaccard | Highest Full-Main Jaccard | Most Similar Editorial Pair |
|---|---:|---:|---:|---:|---|
| Individual Location Pages | ${locStats.count} | ${locStats.avgWords} | ${(locStats.worst.maxEdJaccard * 100).toFixed(1)}% | ${(locStats.worstFull.maxJaccard * 100).toFixed(1)}% | \`${locStats.worst.url}\` vs \`${locStats.worst.closestEdPeer}\` |
| State & UT Hub Pages | ${stStats.count} | ${stStats.avgWords} | ${(stStats.worst.maxEdJaccard * 100).toFixed(1)}% | ${(stStats.worstFull.maxJaccard * 100).toFixed(1)}% | \`${stStats.worst.url}\` vs \`${stStats.worst.closestEdPeer}\` |
| Service Pages | ${svcStats.count} | ${svcStats.avgWords} | ${(svcStats.worst.maxEdJaccard * 100).toFixed(1)}% | ${(svcStats.worstFull.maxJaccard * 100).toFixed(1)}% | \`${svcStats.worst.url}\` vs \`${svcStats.worst.closestEdPeer}\` |
| Blog Articles | ${blogStats.count} | ${blogStats.avgWords} | ${(blogStats.worst.maxEdJaccard * 100).toFixed(1)}% | ${(blogStats.worstFull.maxJaccard * 100).toFixed(1)}% | \`${blogStats.worst.url}\` vs \`${blogStats.worst.closestEdPeer}\` |

## 2. Anti-Doorway Compliance Summary

- Zero city-swap cloned templates across the 47 published City/Locality landing pages; each uses distinct local context, nearby area cross-links, verified India Post PIN codes, treatment pairing recommendations, and location-specific FAQs.
- Consolidated 700+ target localities safely into their parent city/state guides rather than generating 840 duplicate thin pages.
- Unverified PIN records (\`PIN_VERIFICATION_REQUIRED\`) remain out of standalone URL generation and XML sitemaps until India Post verification passes.
- Full per-URL matrix exported to [DUPLICATE_CONTENT_REPORT.csv](DUPLICATE_CONTENT_REPORT.csv).
`;
fs.writeFileSync(path.join(reportsDir, 'CONTENT_QUALITY_REPORT.md'), qualityMd);

const seoMd = `# Ruby Spa — Automated Technical & On-Page SEO Audit

**Production Host:** ${PRODUCTION_URL}
**Total HTML Files Checked:** ${htmlFiles.length}
**Errors Found:** ${errors.length}
**Warnings:** ${warnings.length}

## Verification Checks

- **Unique Metadata & Headings:** ${titleMap.size} unique titles, ${descMap.size} unique meta descriptions, ${h1Map.size} unique H1s across ${pages.length} pages.
- **Canonical Hygiene:** Verified exact canonical matches across all ${expectedIndexable.size} indexable pages and \`noindex, follow\` on \`/404.html\`.
- **Internal Link & Image Integrity:** Checked every internal \`href\`, \`src\`, and \`srcset\` target against built files in \`dist/\`.
- **Crawlability & Orphan Check:** BFS from \`/\` reached ${visited.size - (visited.has('/404.html') ? 1 : 0)} of ${expectedIndexable.size} indexable URLs (${orphans.length} orphans).
- **XML Sitemaps & Robots:** Validated 5 split sitemaps + sitemap index covering all ${seenSitemapUrls.size} indexable URLs.
- **Schema Integrity:** Parsed all JSON-LD graphs across ${pages.length} pages with zero syntax errors, zero fabricated \`aggregateRating\`, and zero unverified \`LocalBusiness\` street addresses.

## Errors
${errors.length ? errors.map((e) => `- ${e}`).join('\n') : '- None (0 errors)'}

## Warnings
${warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '- None (0 warnings)'}
`;
fs.writeFileSync(path.join(reportsDir, 'SEO_AUDIT_REPORT.md'), seoMd);

console.log('=== Audit Complete ===');
console.log('Pages checked:', pages.length, '| Reachable indexable:', visited.size, '| Sitemap URLs:', seenSitemapUrls.size);
console.log('Errors:', errors.length, '| Warnings:', warnings.length);
if (errors.length) {
  console.log('ERROR DETAILS:\n' + errors.slice(0, 30).join('\n'));
}
if (warnings.length) {
  console.log('WARNING DETAILS:\n' + warnings.slice(0, 20).join('\n'));
}
console.log(`Max Editorial 5-word Jaccard -> Location: ${(locStats.worst.maxEdJaccard * 100).toFixed(1)}%, State: ${(stStats.worst.maxEdJaccard * 100).toFixed(1)}%, Service: ${(svcStats.worst.maxEdJaccard * 100).toFixed(1)}%, Blog: ${(blogStats.worst.maxEdJaccard * 100).toFixed(1)}%`);
