/**
 * Ruby Spa — Production Subdomain Configuration Helper
 * Usage: node scripts/configure-domain.mjs https://rubyspa.example.noorweb.in
 * Populates canonical URL, Open Graph URL, Organization/WebSite URLs,
 * sitemap.xml, robots.txt, and site.config.json from one approved domain.
 */
import fs from 'node:fs';
import path from 'node:path';

const rawUrl = process.argv[2];
if (!rawUrl) {
  console.error('Usage: node scripts/configure-domain.mjs <https://approved-subdomain>');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(rawUrl);
} catch {
  console.error('Invalid URL:', rawUrl);
  process.exit(1);
}

if (parsed.protocol !== 'https:') {
  console.error('Production URL must use https://');
  process.exit(1);
}

const origin = parsed.origin;
const rootDir = path.resolve(import.meta.dirname, '..');

// 1. Update site.config.json
const configJsonPath = path.join(rootDir, 'site.config.json');
const configJson = JSON.parse(fs.readFileSync(configJsonPath, 'utf8'));
configJson.productionUrl = origin;
fs.writeFileSync(configJsonPath, JSON.stringify(configJson, null, 2) + '\n');

// 2. Update assets/js/site-config.js
const siteConfigJsPath = path.join(rootDir, 'assets/js/site-config.js');
let siteConfigJs = fs.readFileSync(siteConfigJsPath, 'utf8');
siteConfigJs = siteConfigJs.replace(
  /productionUrl:\s*['"][^'"]*['"].*/,
  `productionUrl: '${origin}',`
);
fs.writeFileSync(siteConfigJsPath, siteConfigJs);

// 3. Update index.html canonical & og:url & JSON-LD url/logo
const indexPath = path.join(rootDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(
  /<!-- CANONICAL_URL_SLOT -->/,
  `<link rel="canonical" href="${origin}/">`
);
html = html.replace(
  /<!-- OG_URL_AND_IMAGE_SLOT -->/,
  `<meta property="og:url" content="${origin}/">`
);
html = html.replace(
  /"@id": "#organization",\s*"name": "Ruby Spa",/,
  `"@id": "${origin}/#organization",\n        "name": "Ruby Spa",\n        "url": "${origin}/",\n        "logo": "${origin}/assets/images/ruby-spa-logo.png",`
);
html = html.replace(
  /"@id": "#website",\s*"name": "Ruby Spa",/,
  `"@id": "${origin}/#website",\n        "name": "Ruby Spa",\n        "url": "${origin}/",`
);
html = html.replaceAll('"@id": "#organization"', `"@id": "${origin}/#organization"`);
fs.writeFileSync(indexPath, html);

// 4. Update sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`;
fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), sitemapXml);

// 5. Update robots.txt
const robotsTxt = `User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`;
fs.writeFileSync(path.join(rootDir, 'robots.txt'), robotsTxt);

console.log('Configured Ruby Spa static site for:', origin);
