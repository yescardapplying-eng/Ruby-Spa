/**
 * Ruby Spa — Complete Multi-Page Static Site Generator
 * Outputs Hostinger-ready static HTML, CSS, JS, JSON directory index,
 * XML sitemap index & split sitemaps, robots.txt, and .htaccess into ./dist
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BUSINESS,
  SERVICES,
  esc,
  waHref,
  GENERAL_WA,
  NEAREST_WA,
  phoneIconSvg,
  waIconSvg,
  checkSvg,
  pinSvg,
  clockSvg,
  renderServiceCards,
  renderPricingTable,
  renderGallerySection,
  renderHiddenReviewsSection,
  renderFaqList,
  renderFinalCta
} from '../src/templates/components.mjs';
import { renderPage } from '../src/templates/layout.mjs';
import {
  HOME_FAQS,
  buildHomeBody,
  renderBlogCard,
  buildServicePageBody,
  buildStatePageBody,
  buildLocationPageBody,
  buildBlogArticleBody
} from '../src/templates/pages/builders.mjs';
import { STATE_PROFILES } from '../content/states/states-content.mjs';
import { PUBLISHED_LOCATION_PROFILES } from '../content/locations/locations-content.mjs';
import { ALL_BLOGS, BLOG_CATEGORIES, BLOGS_BY_SLUG } from '../content/blogs/blogs-data.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const today = '2026-12-28';

// 1. Load 860 inventory
const invRaw = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'locations.json'), 'utf8'));
const publishedMap = new Map(Object.entries(PUBLISHED_LOCATION_PROFILES));
const locBySlug = new Map(invRaw.locations.map((l) => [l.slug, l]));

// Enrich locations with exact publication status & URL resolution
for (const loc of invRaw.locations) {
  const pub = publishedMap.get(loc.slug);
  if (pub) {
    loc.publicationStatus = 'PUBLISHED';
    loc.publishedUrl = pub.urlPath;
    loc.reviewStatus = 'APPROVED';
    loc.lastUpdated = today;
  } else if (loc.pinStatus === 'PIN_VERIFICATION_REQUIRED') {
    loc.publicationStatus = 'PIN_VERIFICATION_REQUIRED';
    loc.publishedUrl = '';
    loc.reviewStatus = 'PENDING_PIN';
    loc.lastUpdated = today;
  } else if (loc.type === 'Locality' || loc.city !== loc.name) {
    loc.publicationStatus = 'CONSOLIDATED_TO_PARENT';
    loc.publishedUrl = '';
    loc.reviewStatus = 'CONSOLIDATED';
    loc.lastUpdated = today;
  } else {
    loc.publicationStatus = 'COVERAGE_VERIFICATION_REQUIRED';
    loc.publishedUrl = '';
    loc.reviewStatus = 'AWAITING_CONFIRMATION';
    loc.lastUpdated = today;
  }
}

// Compute parent / fallback URLs for every location card in directory & state pages
const CITY_PARENT_SLUG_MAP = {
  'new-delhi': 'connaught-place',
  'nagpur': 'central-nagpur',
  'bengaluru': 'bengaluru-urban',
  'mumbai': 'mumbai-central',
  'jamshedpur': 'east-singhbhum',
  'kanpur': 'kanpur-nagar'
};
for (const loc of invRaw.locations) {
  if (loc.publishedUrl) {
    loc.directoryTargetUrl = loc.publishedUrl;
  } else {
    const citySlugGuess = loc.city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const mappedSlug = CITY_PARENT_SLUG_MAP[citySlugGuess] || citySlugGuess;
    const cityPub = publishedMap.get(mappedSlug) || publishedMap.get(loc.slug);
    loc.directoryTargetUrl = cityPub ? cityPub.urlPath : `/service-areas/${loc.stateSlug}/`;
  }
}

fs.writeFileSync(path.join(rootDir, 'data', 'locations.json'), JSON.stringify(invRaw, null, 2));

// Update LOCATION_INVENTORY.csv with final publication status
const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
fs.writeFileSync(
  path.join(rootDir, 'reports', 'LOCATION_INVENTORY.csv'),
  ['ID,Slug,Name,Type,City,District,State,PrimaryPIN,PINStatus,PublicationStatus,PublishedURL,DirectoryTargetURL']
    .concat(
      invRaw.locations.map((x) =>
        [x.id, x.slug, x.name, x.type, x.city, x.district, x.state, x.primaryPincode, x.pinStatus, x.publicationStatus, x.publishedUrl, x.directoryTargetUrl]
          .map(csvEsc)
          .join(',')
      )
    )
    .join('\n')
);

// 2. Clean & create dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

function writeDist(relPath, content) {
  const full = path.join(distDir, relPath.replace(/^\/+/, ''));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Copy static assets from root backup/current assets
copyDirSync(path.join(rootDir, 'assets', 'fonts'), path.join(distDir, 'assets', 'fonts'));
copyDirSync(path.join(rootDir, 'assets', 'icons'), path.join(distDir, 'assets', 'icons'));
copyDirSync(path.join(rootDir, 'assets', 'images'), path.join(distDir, 'assets', 'images'));
fs.mkdirSync(path.join(distDir, 'assets', 'css'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'assets', 'js'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'assets', 'data'), { recursive: true });

fs.copyFileSync(path.join(rootDir, 'assets', 'css', 'fonts.css'), path.join(distDir, 'assets', 'css', 'fonts.css'));
fs.copyFileSync(path.join(rootDir, 'src', 'styles', 'site.css'), path.join(distDir, 'assets', 'css', 'site.css'));
fs.copyFileSync(path.join(rootDir, 'src', 'scripts', 'site.js'), path.join(distDir, 'assets', 'js', 'site.js'));
fs.copyFileSync(path.join(rootDir, 'favicon.ico'), path.join(distDir, 'favicon.ico'));
fs.copyFileSync(path.join(rootDir, 'site.webmanifest'), path.join(distDir, 'site.webmanifest'));

// Directory JSON index (for instant State/City/PIN/A-Z filtering without 860 DOM nodes upfront)
const dirIndex = invRaw.locations.map((l) => ({
  name: l.name,
  city: l.city,
  district: l.district || l.city,
  state: l.state,
  pin: l.primaryPincode || '',
  url: l.directoryTargetUrl,
  status: l.publicationStatus
}));
writeDist('assets/data/directory-index.json', JSON.stringify(dirIndex));

// Track sitemaps
const sitemapPages = [];
const sitemapServices = [];
const sitemapStates = [];
const sitemapLocations = [];
const sitemapBlogs = [];

const featuredLocObjs = ['patna', 'jaisalmer', 'mumbai-central', 'bengaluru-urban', 'connaught-place', 'jaipur']
  .map((slug) => {
    const loc = locBySlug.get(slug);
    const pub = publishedMap.get(slug);
    return loc && pub ? { ...loc, ...pub } : null;
  })
  .filter(Boolean);

// 3. Homepage (/)
const homeHtml = renderPage({
  canonicalPath: '/',
  title: 'Ruby Spa | Luxury Spa & Massage Booking Across India',
  description: "Explore Ruby Spa's massage and wellness services, with prices from ₹1,500 and 45+ spa locations across India. Call or WhatsApp for 24/7 booking assistance.",
  activeNav: 'home',
  preloadHero: true,
  jsonLd: [
    {
      '@type': 'ItemList',
      name: 'Ruby Spa Services & Pricing',
      itemListElement: SERVICES.map((s, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Service',
          name: s.name,
          url: `${BUSINESS.productionUrl}/services/${s.slug}/`,
          description: s.summary,
          provider: { '@id': `${BUSINESS.productionUrl}/#organization` },
          offers: s.rates.map((r) => ({ '@type': 'Offer', name: r.duration, price: String(r.price), priceCurrency: 'INR' }))
        }
      }))
    },
    {
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    }
  ],
  bodyHtml: buildHomeBody(ALL_BLOGS, featuredLocObjs)
});
writeDist('index.html', homeHtml);
sitemapPages.push('/');

// 4. Core Pages: About, Services Index, Gallery, Contact, FAQs, Privacy, Terms, 404
writeDist(
  'about/index.html',
  renderPage({
    canonicalPath: '/about/',
    title: 'About Ruby Spa | Nationwide Wellness Booking Network',
    description: 'Learn how Ruby Spa connects individuals, couples and families across India with transparent massage and body care services starting at ₹1,500.',
    activeNav: 'about',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'About Us', url: '/about/' }],
    jsonLd: [{ '@type': 'AboutPage', name: 'About Ruby Spa', url: `${BUSINESS.productionUrl}/about/` }],
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__grid">
          <div>
            <span class="section-eyebrow">Our Brand &amp; Purpose</span>
            <h1 class="page-hero__title">About Ruby Spa India</h1>
            <p class="page-hero__desc">Ruby Spa is a centralized nationwide spa and wellness booking platform helping customers compare transparent rates and locate convenient partner spa slots across 45+ locations in India.</p>
            <div class="btn-group">
              <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
              <a class="btn btn--whatsapp" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
            </div>
          </div>
          <div class="page-hero__media image-frame">
            <img src="/assets/images/ruby-spa-premium-wellness-experience.webp" srcset="/assets/images/ruby-spa-premium-wellness-experience-480w.webp 480w, /assets/images/ruby-spa-premium-wellness-experience-768w.webp 768w, /assets/images/ruby-spa-premium-wellness-experience.webp 1200w" sizes="(max-width:959px) 92vw, 480px" alt="Warm luxury spa interior representing Ruby Spa comfort." width="1200" height="900" loading="eager" decoding="sync">
          </div>
        </div>
      </section>
      <section class="section section--ivory">
        <div class="container two-col-grid">
          <div data-reveal>
            <span class="section-eyebrow">Geographical Transparency</span>
            <h2 class="section-heading">How Our Pan-India Model Works</h2>
            <div class="prose-block">
              <p>Instead of claiming unverified street-corner ownership in every Indian neighbourhood, Ruby Spa clearly operates as a centralized appointment assistance network. Guests explore treatments and upfront INR prices first, then contact our 24/7 desk to check live partner availability near their preferred city or PIN code.</p>
              <p>Whether booking a 60-minute Aroma Body Massage in Mumbai, checking Boring Road options in Patna, or planning post-desert recovery in Jaisalmer, our process prioritizes honest communication and transparent pricing.</p>
            </div>
          </div>
          <div class="about-panel" data-reveal data-reveal-delay="100">
            <h2 class="card-title">What Ruby Spa Guarantees</h2>
            <ul class="check-list">
              <li>${checkSvg()}<span>Upfront INR rates starting at ₹1,500 across 7 core treatments</span></li>
              <li>${checkSvg()}<span>860+ service areas mapped across all 28 States &amp; 8 Union Territories</span></li>
              <li>${checkSvg()}<span>Zero hidden online payment fees or fabricated customer reviews</span></li>
              <li>${checkSvg()}<span>Individuals, couples, and families welcomed respectfully</span></li>
            </ul>
          </div>
        </div>
      </section>
      ${renderFinalCta()}
    `
  })
);
sitemapPages.push('/about/');

writeDist(
  'services/index.html',
  renderPage({
    canonicalPath: '/services/',
    title: 'Spa & Massage Services Menu & Pricing | Ruby Spa India',
    description: 'Explore all seven spa and body care treatments at Ruby Spa—Aroma Body Massage, Aroma Head to Toe, Swedish, Deep Tissue, Body Ubtan, Body Scrub and Full Body Polish.',
    activeNav: 'services',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Services', url: '/services/' }],
    jsonLd: [
      {
        '@type': 'ItemList',
        name: 'Ruby Spa Full Treatment Menu',
        itemListElement: SERVICES.map((s, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: s.name,
          url: `${BUSINESS.productionUrl}/services/${s.slug}/`
        }))
      }
    ],
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <span class="section-eyebrow">Complete Treatment Directory</span>
          <h1 class="page-hero__title">Spa &amp; Massage Services Menu</h1>
          <p class="page-hero__desc">Explore seven structured massage and body care services starting from ₹1,500. Select any service for detailed session walkthroughs and pricing.</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
      </section>
      <section class="section section--blush">
        <div class="container">${renderServiceCards(SERVICES)}</div>
      </section>
      <section class="section section--ivory">
        <div class="container">
          <header class="section-header section-header--center" data-reveal>
            <span class="section-eyebrow">Rate Chart</span>
            <h2 class="section-heading">Complete Pricing Overview</h2>
          </header>
          ${renderPricingTable()}
        </div>
      </section>
      ${renderFinalCta()}
    `
  })
);
sitemapPages.push('/services/');

writeDist(
  'gallery/index.html',
  renderPage({
    canonicalPath: '/gallery/',
    title: 'Spa Wellness Gallery — Suites & Interiors | Ruby Spa',
    description: 'Browse luxury spa suite visuals, soothing interiors, treatment setups and relaxing bath aesthetics curated for Ruby Spa.',
    activeNav: 'gallery',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Gallery', url: '/gallery/' }],
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <span class="section-eyebrow">Visual Experience</span>
          <h1 class="page-hero__title">Spa Wellness Gallery</h1>
          <p class="page-hero__desc">Inspect serene interiors, softly lit lounges, and treatment settings arranged across Ruby Spa's partner booking network.</p>
        </div>
      </section>
      ${renderGallerySection('Curated Wellness Visuals', 'Tap any photo to open the full-resolution lightbox viewer.')}
      ${renderFinalCta()}
    `
  })
);
sitemapPages.push('/gallery/');

writeDist(
  'contact/index.html',
  renderPage({
    canonicalPath: '/contact/',
    title: 'Contact Ruby Spa | 24/7 Booking Assistance Across India',
    description: 'Call or WhatsApp +91 97712 34792 anytime to check spa treatment availability, transparent INR rates and your nearest location across India.',
    activeNav: 'contact',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Contact Us', url: '/contact/' }],
    jsonLd: [{ '@type': 'ContactPage', name: 'Contact Ruby Spa', url: `${BUSINESS.productionUrl}/contact/` }],
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <span class="section-eyebrow">Central Booking Desk</span>
          <h1 class="page-hero__title">Connect With Ruby Spa</h1>
          <p class="page-hero__desc">Our booking team assists 24 hours a day with treatment selection, pricing confirmation, and locating available partner spas near your PIN code.</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
      </section>
      <section class="section section--ivory">
        <div class="container">
          <div class="contact-grid">
            <div class="contact-card" data-reveal><div class="icon-badge">${phoneIconSvg()}</div><span class="contact-card__label">Phone</span><a class="contact-card__value" href="tel:${BUSINESS.phoneE164}" data-cta="call">${esc(BUSINESS.phoneDisplay)}</a></div>
            <div class="contact-card" data-reveal data-reveal-delay="80"><div class="icon-badge">${waIconSvg()}</div><span class="contact-card__label">WhatsApp</span><a class="contact-card__value" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${esc(BUSINESS.phoneDisplay)}</a></div>
            <div class="contact-card" data-reveal data-reveal-delay="160"><div class="icon-badge">${pinSvg()}</div><span class="contact-card__label">Coverage</span><span class="contact-card__value">45+ Partner Hubs Across India</span></div>
            <div class="contact-card" data-reveal data-reveal-delay="240"><div class="icon-badge">${clockSvg()}</div><span class="contact-card__label">Booking Hours</span><span class="contact-card__value">24/7 Assistance Desk</span></div>
          </div>
        </div>
      </section>
      ${renderFinalCta()}
    `
  })
);
sitemapPages.push('/contact/');

const EXTRA_FAQS = [
  ...HOME_FAQS,
  { q: 'Why do location pages show 6-digit PIN codes without street addresses?', a: 'PIN codes indicate postal service areas verified via India Post to clarify coverage. Exact partner venue details are confirmed directly once your booking enquiry is checked.' },
  { q: 'Do I have to pay online to enquire or book?', a: 'No online payment gateway is required to enquire. Discuss treatment pricing and payment options directly with the booking team.' },
  { q: 'Are massages and scrubs offered as medical treatments?', a: 'No. All treatments are non-medical personal relaxation, wellness, and cosmetic body-care rituals.' }
];

writeDist(
  'faqs/index.html',
  renderPage({
    canonicalPath: '/faqs/',
    title: 'Spa Booking FAQs — Pricing, Locations & Hours | Ruby Spa',
    description: 'Answers to frequent questions about Ruby Spa booking, transparent INR pricing, couple/family eligibility and nationwide availability.',
    activeNav: 'faqs',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'FAQs', url: '/faqs/' }],
    jsonLd: [
      {
        '@type': 'FAQPage',
        mainEntity: EXTRA_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      }
    ],
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <span class="section-eyebrow">Support &amp; Information</span>
          <h1 class="page-hero__title">Frequently Asked Questions</h1>
          <p class="page-hero__desc">Everything you need to know before reaching out by phone or WhatsApp.</p>
        </div>
      </section>
      <section class="section section--ivory">
        <div class="container">${renderFaqList(EXTRA_FAQS, 'page-faq')}</div>
      </section>
      ${renderFinalCta()}
    `
  })
);
sitemapPages.push('/faqs/');

writeDist(
  'privacy-policy/index.html',
  renderPage({
    canonicalPath: '/privacy-policy/',
    title: 'Privacy Policy | Ruby Spa India',
    description: 'Read how Ruby Spa handles phone and WhatsApp enquiry details cleanly without selling personal data or operating invasive web tracking.',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Privacy Policy', url: '/privacy-policy/' }],
    bodyHtml: `
      <section class="page-hero"><div class="container page-hero__inner"><span class="section-eyebrow">Legal Notice</span><h1 class="page-hero__title">Privacy Policy</h1><p class="page-hero__desc">Last updated: ${today}</p></div></section>
      <section class="section section--ivory">
        <div class="container">
          <div class="article-body">
            <div class="prose-block">
              <p>Ruby Spa operates a static informational website designed to present spa treatments, service areas, and direct Call or WhatsApp booking options. We do not require account sign-ups, passwords, or online credit card entry on this website.</p>
              <p>When you voluntarily call or message ${esc(BUSINESS.phoneDisplay)} via phone or WhatsApp, details you share—such as your preferred city, locality, treatment choice, and timing—are used solely to coordinate appointment availability with relevant partner venues.</p>
              <p>We do not sell personal contact details to unrelated third-party brokers. For privacy questions, contact ${esc(BUSINESS.phoneDisplay)} directly.</p>
            </div>
          </div>
        </div>
      </section>
    `
  })
);
sitemapPages.push('/privacy-policy/');

writeDist(
  'terms-and-conditions/index.html',
  renderPage({
    canonicalPath: '/terms-and-conditions/',
    title: 'Terms & Conditions | Ruby Spa India',
    description: 'Terms governing Ruby Spa centralized appointment enquiries, partner availability verification, listed INR pricing and wellness scope.',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Terms & Conditions', url: '/terms-and-conditions/' }],
    bodyHtml: `
      <section class="page-hero"><div class="container page-hero__inner"><span class="section-eyebrow">Legal Notice</span><h1 class="page-hero__title">Terms &amp; Conditions</h1><p class="page-hero__desc">Last updated: ${today}</p></div></section>
      <section class="section section--ivory">
        <div class="container">
          <div class="article-body">
            <div class="prose-block">
              <p>Ruby Spa functions as a centralized wellness booking and coordination platform across India. Listing a city, locality, or 6-digit PIN code in our directory indicates target enquiry coverage and does not imply an owned storefront at every listed address.</p>
              <p>All listed service rates in Indian Rupees (INR) reflect standard reference prices; final local slot confirmation, branch operating hours, and partner-specific arrangements are confirmed directly with you during your phone or WhatsApp enquiry prior to booking.</p>
              <p>Treatments listed are personal relaxation, skincare, and wellness services only and do not constitute medical diagnosis or clinical therapy.</p>
            </div>
          </div>
        </div>
      </section>
    `
  })
);
sitemapPages.push('/terms-and-conditions/');

writeDist(
  '404.html',
  renderPage({
    canonicalPath: '/404.html',
    title: 'Page Not Found (404) | Ruby Spa India',
    description: 'The page you requested could not be found. Explore Ruby Spa services, service areas directory, or contact our booking desk.',
    noindex: true,
    bodyHtml: `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <span class="section-eyebrow">Error 404</span>
          <h1 class="page-hero__title">Page Not Found</h1>
          <p class="page-hero__desc">The requested link may have moved or is not published. Browse our spa services, search all 860+ Indian service areas, or connect directly on Call or WhatsApp.</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="/"><span>Go Home</span></a>
            <a class="btn btn--outline-light" href="/service-areas/"><span>Browse Areas</span></a>
            <a class="btn btn--whatsapp" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
      </section>
    `
  })
);

// 5. Seven Dedicated Service Pages (/services/<slug>/)
for (const service of SERVICES) {
  const canonicalPath = `/services/${service.slug}/`;
  const sampleLocs = ['mumbai-central', 'connaught-place', 'bengaluru-urban', 'patna', 'jaipur', 'hyderabad']
    .map((s) => {
      const loc = locBySlug.get(s);
      const pub = publishedMap.get(s);
      return loc && pub ? { ...loc, ...pub } : null;
    })
    .filter((x) => x && x.urlPath);
  const relBlogs = service.relatedBlogs.map((s) => BLOGS_BY_SLUG.get(s)).filter(Boolean);

  writeDist(
    `services/${service.slug}/index.html`,
    renderPage({
      canonicalPath,
      title: service.seoTitle,
      description: service.metaDescription,
      activeNav: 'services',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services/' },
        { name: service.name, url: canonicalPath }
      ],
      jsonLd: [
        {
          '@type': 'Service',
          name: service.name,
          description: service.summary,
          provider: { '@id': `${BUSINESS.productionUrl}/#organization` },
          areaServed: { '@type': 'Country', name: 'India' },
          offers: service.rates.map((r) => ({ '@type': 'Offer', name: r.duration, price: String(r.price), priceCurrency: 'INR' }))
        },
        {
          '@type': 'FAQPage',
          mainEntity: service.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
        }
      ],
      floatingWaText: `Hello Ruby Spa, I am interested in ${service.name}. Please share availability, pricing and booking details.`,
      bodyHtml: buildServicePageBody(service, SERVICES, sampleLocs, relBlogs)
    })
  );
  sitemapServices.push(canonicalPath);
}

// 6. Service Areas Directory (/service-areas/)
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const popularCitiesList = Array.from(publishedMap.values()).slice(0, 12).map((p) => ({ ...locBySlug.get(p.slug), ...p }));
const dirBody = `
  <section class="page-hero">
    <div class="container page-hero__inner">
      <span class="section-eyebrow">Pan-India Network</span>
      <h1 class="page-hero__title">Explore Our Service Areas</h1>
      <p class="page-hero__desc">Find spa and wellness booking options across ${invRaw.locations.length} Indian locations in all 28 States &amp; 8 Union Territories—searchable by State, City, Locality, or verified 6-digit PIN code.</p>
      <div class="btn-group">
        <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
        <a class="btn btn--whatsapp" href="${NEAREST_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="nearest">${waIconSvg()}<span>Find Spa</span></a>
      </div>
    </div>
  </section>

  <section id="service-areas-directory" class="section section--blush">
    <div class="container">
      <header class="section-header" data-reveal>
        <span class="section-eyebrow">Search &amp; PIN Lookup</span>
        <h2 class="section-heading">Search 860+ Indian Areas</h2>
      </header>
      <div class="directory-controls">
        <div class="directory-filter-grid">
          <div class="filter-field">
            <label for="dir-search">City, Locality or 6-Digit PIN</label>
            <input type="search" id="dir-search" class="filter-input" placeholder="e.g. Patna, 800001, Jaisalmer, Thane...">
          </div>
          <div class="filter-field">
            <label for="dir-state">State / Union Territory</label>
            <select id="dir-state" class="filter-select"><option value="">All 36 States &amp; UTs</option></select>
          </div>
          <div class="filter-field">
            <label for="dir-city">City</label>
            <select id="dir-city" class="filter-select"><option value="">All Cities</option></select>
          </div>
          <div>
            <button type="button" id="dir-clear" class="btn btn--outline" style="width:100%;">Clear Filters</button>
          </div>
        </div>
        <div class="alpha-bar" role="group" aria-label="Filter by first letter">
          ${alphabet.map((l) => `<button type="button" class="alpha-btn" data-letter="${l}">${l}</button>`).join('')}
        </div>
      </div>

      <div class="directory-status-row">
        <span id="dir-count">Loading ${invRaw.locations.length} service areas...</span>
        <span style="font-size:0.84rem;">PIN codes represent geographical service coverage verified via India Post.</span>
      </div>

      <div id="dir-results" class="area-cards-grid">
        <noscript><p>Browse every State and Union Territory directly below without JavaScript.</p></noscript>
      </div>
      <div id="dir-pagination" class="pagination-bar" aria-label="Directory Pagination"></div>
    </div>
  </section>

  <section id="popular-cities" class="section section--ivory">
    <div class="container">
      <header class="section-header" data-reveal>
        <span class="section-eyebrow">Featured Hubs</span>
        <h2 class="section-heading">Popular City Guides</h2>
      </header>
      <div class="area-cards-grid">
        ${popularCitiesList
          .map(
            (loc) => `<article class="area-card" data-reveal>
              <div class="area-card__meta"><span>${esc(loc.state)}</span>${loc.primaryPincode ? `<span class="pin-pill">PIN ${esc(loc.primaryPincode)}</span>` : ''}</div>
              <h3 class="card-title"><a href="${esc(loc.urlPath)}">${esc(loc.name)}</a></h3>
              <p class="card-text">${esc(loc.heroIntro.slice(0, 118))}...</p>
              <a class="area-card__link" href="${esc(loc.urlPath)}">Explore Area &rarr;</a>
            </article>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section id="states-directory" class="section section--blush">
    <div class="container">
      <header class="section-header" data-reveal>
        <span class="section-eyebrow">28 States &amp; 8 Union Territories</span>
        <h2 class="section-heading">Browse by State &amp; UT</h2>
        <p class="section-intro">Direct HTML links to every Indian state and union territory hub.</p>
      </header>
      <div class="states-grid">
        ${invRaw.states
          .map((st) => {
            const count = invRaw.locations.filter((l) => l.stateSlug === st.slug).length;
            const prof = STATE_PROFILES[st.slug];
            return `<article class="state-card" data-reveal>
              <div class="state-card__meta"><span style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);">${esc(st.type)}</span><span class="pin-pill">${count} Areas</span></div>
              <h3 class="card-title"><a href="/service-areas/${esc(st.slug)}/">${esc(st.name)}</a></h3>
              <p class="card-text">${esc(prof.intro.slice(0, 115))}...</p>
              <a class="state-card__link" href="/service-areas/${esc(st.slug)}/">View ${esc(st.name)} &rarr;</a>
            </article>`;
          })
          .join('')}
      </div>
    </div>
  </section>

  ${renderFinalCta()}
`;

writeDist(
  'service-areas/index.html',
  renderPage({
    canonicalPath: '/service-areas/',
    title: 'Spa Service Areas Across India — 860+ Locations & PIN Codes | Ruby Spa',
    description: 'Search Ruby Spa booking coverage across 860+ Indian cities and localities spanning all 28 States and 8 Union Territories with verified PIN codes.',
    activeNav: 'areas',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Service Areas', url: '/service-areas/' }],
    bodyHtml: dirBody
  })
);
sitemapPages.push('/service-areas/');

// 7. 36 State & UT Pages (/service-areas/<state>/)
for (const stateObj of invRaw.states) {
  const canonicalPath = `/service-areas/${stateObj.slug}/`;
  const stateProfile = STATE_PROFILES[stateObj.slug];
  const stateLocations = invRaw.locations.filter((l) => l.stateSlug === stateObj.slug);

  writeDist(
    `service-areas/${stateObj.slug}/index.html`,
    renderPage({
      canonicalPath,
      title: stateProfile.seoTitle,
      description: stateProfile.metaDescription,
      activeNav: 'areas',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Service Areas', url: '/service-areas/' },
        { name: stateObj.name, url: canonicalPath }
      ],
      jsonLd: [
        {
          '@type': 'FAQPage',
          mainEntity: stateProfile.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
        }
      ],
      floatingWaText: `Hello Ruby Spa, I would like to enquire about spa services in ${stateObj.name}.`,
      bodyHtml: buildStatePageBody(stateObj, stateProfile, stateLocations, publishedMap)
    })
  );
  sitemapStates.push(canonicalPath);
}

// 8. 47 Independently Researched City & Locality Pages
for (const [slug, profile] of publishedMap.entries()) {
  const locData = locBySlug.get(slug);
  if (!locData) {
    throw new Error(`Published location profile "${slug}" missing from inventory!`);
  }
  const canonicalPath = profile.urlPath;
  const relPath = canonicalPath.replace(/^\/+/, '') + 'index.html';

  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Service Areas', url: '/service-areas/' },
    { name: locData.state, url: `/service-areas/${locData.stateSlug}/` }
  ];
  if (profile.parentSlug && publishedMap.has(profile.parentSlug)) {
    const parentProf = publishedMap.get(profile.parentSlug);
    const parentLoc = locBySlug.get(profile.parentSlug);
    crumbs.push({ name: parentLoc.name, url: parentProf.urlPath });
  }
  crumbs.push({ name: locData.name, url: canonicalPath });

  const nearbyLocs = (profile.nearbySlugs || [])
    .map((ns) => locBySlug.get(ns))
    .filter(Boolean)
    .slice(0, 6);
  const relBlogs = (profile.blogSlugs || [])
    .map((bs) => BLOGS_BY_SLUG.get(bs))
    .filter(Boolean);

  writeDist(
    relPath,
    renderPage({
      canonicalPath,
      title: profile.seoTitle,
      description: profile.metaDescription,
      activeNav: 'areas',
      preloadHero: true,
      breadcrumbs: crumbs,
      jsonLd: [
        {
          '@type': 'Service',
          name: `Spa & Massage Booking Assistance in ${locData.name}`,
          provider: { '@id': `${BUSINESS.productionUrl}/#organization` },
          areaServed: { '@type': 'City', name: locData.name }
        },
        {
          '@type': 'FAQPage',
          mainEntity: profile.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
        }
      ],
      floatingWaText: `Hello Ruby Spa, I would like to enquire about spa services in ${locData.name}, ${locData.state}${locData.primaryPincode ? ' (' + locData.primaryPincode + ')' : ''}. Please share available treatments, prices and appointment timings.`,
      bodyHtml: buildLocationPageBody(locData, profile, nearbyLocs, relBlogs)
    })
  );
  sitemapLocations.push(canonicalPath);
}

// 9. Blog Directory (/blog/) + 30 Original Blog Articles (/blog/<slug>/)
const blogDirBody = `
  <section class="page-hero">
    <div class="container page-hero__inner">
      <span class="section-eyebrow">Wellness Journal</span>
      <h1 class="page-hero__title">Spa, Massage &amp; Body Care Guides</h1>
      <p class="page-hero__desc">Read 30 original educational articles across massage comparison, traditional body care, travel recovery, booking checklists, and wellness industry insights.</p>
    </div>
  </section>
  ${BLOG_CATEGORIES.map((cat, ci) => {
    const items = ALL_BLOGS.filter((b) => b.categorySlug === cat.slug);
    return `<section class="section ${ci % 2 === 0 ? 'section--ivory' : 'section--blush'}" id="${esc(cat.slug)}">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">${items.length} Articles</span>
          <h2 class="section-heading">${esc(cat.name)}</h2>
        </header>
        <div class="blog-grid">${items.map((b, i) => renderBlogCard(b, i)).join('')}</div>
      </div>
    </section>`;
  }).join('')}
  ${renderFinalCta()}
`;

writeDist(
  'blog/index.html',
  renderPage({
    canonicalPath: '/blog/',
    title: 'Wellness Journal — Spa, Massage & Skincare Guides | Ruby Spa',
    description: 'Read 30 original guides comparing Swedish vs Deep Tissue massage, aromatherapy, body polishing, travel recovery and spa booking across India.',
    activeNav: 'blog',
    breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Blog', url: '/blog/' }],
    bodyHtml: blogDirBody
  })
);
sitemapPages.push('/blog/');

for (const blog of ALL_BLOGS) {
  const canonicalPath = `/blog/${blog.slug}/`;
  const relSvcs = blog.relatedServices.map((s) => SERVICES.find((x) => x.slug === s)).filter(Boolean);
  const relLocs = blog.relatedLocations
    .map((s) => {
      const actual = s === 'delhi' ? 'connaught-place' : s;
      const l = locBySlug.get(actual);
      const p = publishedMap.get(actual);
      return l && p ? { ...l, ...p } : null;
    })
    .filter(Boolean);
  const relBlogs = blog.relatedBlogs.map((s) => BLOGS_BY_SLUG.get(s)).filter(Boolean);

  const schemas = [
    {
      '@type': 'BlogPosting',
      headline: blog.h1,
      description: blog.metaDescription,
      image: `${BUSINESS.productionUrl}${blog.image}`,
      datePublished: blog.publishedDate,
      dateModified: blog.modifiedDate,
      author: { '@type': 'Organization', name: blog.author },
      publisher: { '@id': `${BUSINESS.productionUrl}/#organization` },
      mainEntityOfPage: `${BUSINESS.productionUrl}${canonicalPath}`
    }
  ];
  if (blog.faqs && blog.faqs.length) {
    schemas.push({
      '@type': 'FAQPage',
      mainEntity: blog.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
  }

  writeDist(
    `blog/${blog.slug}/index.html`,
    renderPage({
      canonicalPath,
      title: blog.seoTitle,
      description: blog.metaDescription,
      activeNav: 'blog',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Blog', url: '/blog/' },
        { name: blog.title, url: canonicalPath }
      ],
      jsonLd: schemas,
      bodyHtml: buildBlogArticleBody(blog, relSvcs, relLocs, relBlogs)
    })
  );
  sitemapBlogs.push(canonicalPath);
}

// 10. Split XML Sitemaps + Sitemap Index + robots.txt + Hostinger .htaccess
function buildUrlSet(paths, extraImages = false) {
  const urls = paths
    .map((p) => {
      const imgBlock =
        extraImages && p === '/'
          ? `\n    <image:image><image:loc>${BUSINESS.productionUrl}/assets/images/ruby-spa-luxury-massage-hero.webp</image:loc><image:title>Ruby Spa Luxury Massage Experience</image:title></image:image>`
          : '';
      return `  <url>\n    <loc>${BUSINESS.productionUrl}${p}</loc>\n    <lastmod>${today}</lastmod>${imgBlock}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

writeDist('sitemap-pages.xml', buildUrlSet(sitemapPages, true));
writeDist('sitemap-services.xml', buildUrlSet(sitemapServices));
writeDist('sitemap-states.xml', buildUrlSet(sitemapStates));
writeDist('sitemap-locations.xml', buildUrlSet(sitemapLocations));
writeDist('sitemap-blogs.xml', buildUrlSet(sitemapBlogs));

const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${BUSINESS.productionUrl}/sitemap-pages.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${BUSINESS.productionUrl}/sitemap-services.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${BUSINESS.productionUrl}/sitemap-states.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${BUSINESS.productionUrl}/sitemap-locations.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${BUSINESS.productionUrl}/sitemap-blogs.xml</loc><lastmod>${today}</lastmod></sitemap>
</sitemapindex>
`;
writeDist('sitemap.xml', sitemapIndex);

writeDist(
  'robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${BUSINESS.productionUrl}/sitemap.xml\n`
);

writeDist(
  '.htaccess',
  `# Ruby Spa — Hostinger Production Configuration (.htaccess)
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Enforce HTTPS
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

  # Canonical non-www for rubyspa.noorweb.in
  RewriteCond %{HTTP_HOST} ^www\\.rubyspa\\.noorweb\\.in$ [NC]
  RewriteRule ^(.*)$ https://rubyspa.noorweb.in/$1 [L,R=301]
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/plain text/html text/xml text/css text/javascript application/xml application/javascript application/json image/svg+xml font/woff2
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresDefault "access plus 1 month"
  ExpiresByType text/html "access plus 1 hour"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/x-icon "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType application/xml "access plus 0 seconds"
</IfModule>

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`
);

const totalPublished =
  sitemapPages.length +
  sitemapServices.length +
  sitemapStates.length +
  sitemapLocations.length +
  sitemapBlogs.length +
  1; // + 404.html

console.log('=== Ruby Spa Build Complete ===');
console.log('Pages:', sitemapPages.length, '(+ 404.html)');
console.log('Services:', sitemapServices.length);
console.log('States & UTs:', sitemapStates.length);
console.log('Locations:', sitemapLocations.length);
console.log('Blogs:', sitemapBlogs.length);
console.log('Total Published HTML Pages:', totalPublished);
console.log('Total Geographical Inventory (directory-index.json):', dirIndex.length);
