/**
 * Ruby Spa — Production Subdomain Configuration Helper
 * Usage: node scripts/configure-domain.mjs https://rubyspa.noorweb.in
 * Populates canonical URL, Open Graph URL & absolute image URLs,
 * JSON-LD URLs, sitemap.xml (with image namespace), robots.txt, and site.config.json.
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

// 3. Update index.html canonical, og:url, absolute og/twitter image URLs, and JSON-LD
const indexPath = path.join(rootDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(
  /<!-- CANONICAL_URL_SLOT -->/,
  `<link rel="canonical" href="${origin}/">`
);
html = html.replace(
  /<!-- OG_URL_SLOT -->/,
  `<meta property="og:url" content="${origin}/">`
);
html = html.replaceAll(
  'content="assets/images/ruby-spa-social-preview.jpg"',
  `content="${origin}/assets/images/ruby-spa-social-preview.jpg"`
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

// 4. Update sitemap.xml with image sitemap entries
const today = new Date().toISOString().slice(0, 10);
const images = [
  ['assets/images/ruby-spa-luxury-massage-hero.webp', 'Ruby Spa Luxury Massage Experience'],
  ['assets/images/ruby-spa-premium-wellness-experience.webp', 'Ruby Spa Wellness Suite'],
  ['assets/images/ruby-spa-aroma-body-massage.webp', 'Aroma Body Massage'],
  ['assets/images/ruby-spa-aroma-head-to-toe-massage.webp', 'Aroma Head to Toe Massage'],
  ['assets/images/ruby-spa-swedish-massage.webp', 'Swedish Massage'],
  ['assets/images/ruby-spa-deep-tissue-massage.webp', 'Deep Tissue Massage'],
  ['assets/images/ruby-spa-herbal-body-ubtan.webp', 'Body Ubtan Treatment'],
  ['assets/images/ruby-spa-body-scrub-treatment.webp', 'Body Scrub Treatment'],
  ['assets/images/ruby-spa-full-body-polish.webp', 'Full Body Polish'],
  ['assets/images/ruby-spa-couples-family-wellness.webp', 'Couples and Family Spa Wellness']
];
const imageXml = images
  .map(([loc, title]) => `    <image:image>\n      <image:loc>${origin}/${loc}</image:loc>\n      <image:title>${title}</image:title>\n    </image:image>`)
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${origin}/</loc>
    <lastmod>${today}</lastmod>
${imageXml}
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
