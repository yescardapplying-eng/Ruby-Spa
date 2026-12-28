/**
 * Shared HTML5 Document Shell for All Static Pages
 */
import { BUSINESS, SERVICES, esc, waHref, GENERAL_WA, phoneIconSvg, waIconSvg, pinSvg, clockSvg, renderBreadcrumbs } from './components.mjs';

export function renderPage({
  canonicalPath,
  title,
  description,
  activeNav = '',
  breadcrumbs = null,
  jsonLd = [],
  preloadHero = false,
  noindex = false,
  floatingWaText = '',
  bodyHtml
}) {
  const canonicalUrl = `${BUSINESS.productionUrl}${canonicalPath}`;
  const ogImageUrl = `${BUSINESS.productionUrl}${BUSINESS.socialPreviewImage}`;
  const waFloatHref = floatingWaText ? waHref(floatingWaText) : GENERAL_WA;
  const waFloatAttr = floatingWaText ? ` data-wa-text="${esc(floatingWaText)}"` : ' data-wa-mode="general"';

  const baseGraph = [
    {
      '@type': 'Organization',
      '@id': `${BUSINESS.productionUrl}/#organization`,
      name: BUSINESS.brandName,
      url: `${BUSINESS.productionUrl}/`,
      logo: `${BUSINESS.productionUrl}${BUSINESS.logoPath}`,
      telephone: BUSINESS.phoneE164,
      areaServed: { '@type': 'Country', name: 'India' },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BUSINESS.phoneE164,
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: 'English',
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59'
        }
      }
    },
    {
      '@type': 'WebSite',
      '@id': `${BUSINESS.productionUrl}/#website`,
      name: BUSINESS.brandName,
      url: `${BUSINESS.productionUrl}/`,
      inLanguage: 'en-IN',
      publisher: { '@id': `${BUSINESS.productionUrl}/#organization` }
    }
  ];

  if (breadcrumbs && breadcrumbs.length > 1) {
    baseGraph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: `${BUSINESS.productionUrl}${b.url}`
      }))
    });
  }

  const fullGraph = [...baseGraph, ...jsonLd];

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
  <meta name="theme-color" content="#350F20">
  ${noindex ? '' : `<link rel="canonical" href="${esc(canonicalUrl)}">`}

  ${
    preloadHero
      ? `<link rel="preload" as="image" href="/assets/images/ruby-spa-luxury-massage-hero.webp" imagesrcset="/assets/images/ruby-spa-luxury-massage-hero-480w.webp 480w, /assets/images/ruby-spa-luxury-massage-hero-768w.webp 768w, /assets/images/ruby-spa-luxury-massage-hero.webp 1000w" imagesizes="(max-width: 767px) 92vw, 440px" fetchpriority="high">`
      : ''
  }

  <!-- Open Graph Metadata -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(BUSINESS.brandName)}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(ogImageUrl)}">
  <meta property="og:image:secure_url" content="${esc(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:alt" content="Luxury Ruby Spa wellness experience in a warmly illuminated spa setting.">

  <!-- Twitter/X Card Metadata -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImageUrl)}">
  <meta name="twitter:image:alt" content="Luxury Ruby Spa wellness experience in a warmly illuminated spa setting.">

  <!-- Favicons & App Icons -->
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/icons/favicon-16x16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/icons/favicon-48x48.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">

  <!-- Self-Hosted Fonts & Design System -->
  <link rel="stylesheet" href="/assets/css/fonts.css">
  <link rel="stylesheet" href="/assets/css/site.css">

  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': fullGraph })}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <div class="announcement-bar" role="region" aria-label="Booking highlights">
    <div class="container announcement-bar__inner">
      <span class="announcement-bar__item">${pinSvg()}<span>45+ Spa Locations Across India</span></span>
      <span class="announcement-bar__divider" aria-hidden="true">•</span>
      <span class="announcement-bar__item">${clockSvg()}<span>24/7 Booking Assistance</span></span>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-logo" href="/" aria-label="Ruby Spa Home">
        <img src="/assets/images/ruby-spa-logo.png" alt="Ruby Spa — Spa &amp; Wellness Logo" width="1000" height="333">
      </a>

      <nav class="desktop-nav" aria-label="Primary Navigation">
        <ul class="desktop-nav__list">
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'home' ? ' is-active' : ''}" href="/">Home</a></li>
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'about' ? ' is-active' : ''}" href="/about/">About Us</a></li>
          <li class="desktop-nav__item">
            <a class="desktop-nav__link${activeNav === 'services' ? ' is-active' : ''}" href="/services/">
              <span>Services</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </a>
            <div class="nav-dropdown" aria-label="Services submenu">
              ${SERVICES.map(
                (s) => `<a class="nav-dropdown__link" href="/services/${esc(s.slug)}/"><span>${esc(s.name)}</span><span class="nav-dropdown__meta">₹${s.startingPrice.toLocaleString('en-IN')}</span></a>`
              ).join('')}
            </div>
          </li>
          <li class="desktop-nav__item">
            <a class="desktop-nav__link${activeNav === 'areas' ? ' is-active' : ''}" href="/service-areas/">
              <span>Service Areas</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </a>
            <div class="nav-dropdown" aria-label="Service Areas submenu">
              <a class="nav-dropdown__link" href="/service-areas/#popular-cities"><span>Popular Cities</span></a>
              <a class="nav-dropdown__link" href="/service-areas/#states-directory"><span>Browse by State (36)</span></a>
              <a class="nav-dropdown__link" href="/service-areas/#service-areas-directory"><span>Search by PIN Code</span></a>
              <a class="nav-dropdown__link" href="/service-areas/"><span>Explore All 860 Areas</span></a>
            </div>
          </li>
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'gallery' ? ' is-active' : ''}" href="/gallery/">Gallery</a></li>
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'blog' ? ' is-active' : ''}" href="/blog/">Blog</a></li>
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'faqs' ? ' is-active' : ''}" href="/faqs/">FAQs</a></li>
          <li class="desktop-nav__item"><a class="desktop-nav__link${activeNav === 'contact' ? ' is-active' : ''}" href="/contact/">Contact Us</a></li>
        </ul>
      </nav>

      <div class="header-actions">
        <a class="btn btn--primary btn--sm" href="tel:${BUSINESS.phoneE164}" data-cta="call" aria-label="Call Ruby Spa now">${phoneIconSvg()}<span>Book Now</span></a>
        <a class="btn btn--whatsapp btn--sm" href="${waFloatHref}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${waFloatAttr} aria-label="WhatsApp Ruby Spa">${waIconSvg()}<span>WhatsApp</span></a>
      </div>

      <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav-drawer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
    </div>
  </header>

  <div class="mobile-nav-backdrop" id="mobile-nav-backdrop" aria-hidden="true"></div>
  <aside class="mobile-nav-drawer" id="mobile-nav-drawer" aria-label="Mobile Navigation" aria-hidden="true">
    <div class="mobile-nav-drawer__head">
      <img src="/assets/images/ruby-spa-logo.png" alt="Ruby Spa Logo" width="1000" height="333">
      <button type="button" class="menu-close" id="menu-close" aria-label="Close navigation menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" width="22" height="22" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <nav aria-label="Mobile Section Links">
      <ul class="mobile-nav__list">
        <li><a class="mobile-nav__link${activeNav === 'home' ? ' is-active' : ''}" href="/">Home</a></li>
        <li><a class="mobile-nav__link${activeNav === 'about' ? ' is-active' : ''}" href="/about/">About Us</a></li>
        <li>
          <details class="mobile-nav__details">
            <summary class="mobile-nav__summary"><span>Services</span><span aria-hidden="true">+</span></summary>
            <div class="mobile-nav__sublist">
              <a href="/services/">All Spa Services</a>
              ${SERVICES.map((s) => `<a href="/services/${esc(s.slug)}/">${esc(s.name)}</a>`).join('')}
            </div>
          </details>
        </li>
        <li>
          <details class="mobile-nav__details">
            <summary class="mobile-nav__summary"><span>Service Areas</span><span aria-hidden="true">+</span></summary>
            <div class="mobile-nav__sublist">
              <a href="/service-areas/">Explore All 860 Areas</a>
              <a href="/service-areas/#popular-cities">Popular Cities</a>
              <a href="/service-areas/#states-directory">Browse by State</a>
              <a href="/service-areas/#service-areas-directory">Search by PIN Code</a>
            </div>
          </details>
        </li>
        <li><a class="mobile-nav__link${activeNav === 'gallery' ? ' is-active' : ''}" href="/gallery/">Gallery</a></li>
        <li><a class="mobile-nav__link${activeNav === 'blog' ? ' is-active' : ''}" href="/blog/">Blog</a></li>
        <li><a class="mobile-nav__link${activeNav === 'faqs' ? ' is-active' : ''}" href="/faqs/">FAQs</a></li>
        <li><a class="mobile-nav__link${activeNav === 'contact' ? ' is-active' : ''}" href="/contact/">Contact Us</a></li>
      </ul>
    </nav>

    <div class="mobile-nav__actions">
      <a class="btn btn--primary" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
      <a class="btn btn--whatsapp" href="${waFloatHref}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${waFloatAttr}>${waIconSvg()}<span>WhatsApp</span></a>
      <p class="mobile-nav__meta">24/7 Booking Assistance • ${esc(BUSINESS.phoneDisplay)}</p>
    </div>
  </aside>

  ${renderBreadcrumbs(breadcrumbs)}

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="site-footer" data-reveal>
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="footer-logo-surface" href="/" aria-label="Ruby Spa Home">
            <img src="/assets/images/ruby-spa-logo.png" alt="Ruby Spa — Spa &amp; Wellness Logo" width="1000" height="333">
          </a>
          <p class="footer-brand__desc">Ruby Spa provides nationwide spa and massage appointment assistance across 45+ partner locations in India with transparent INR pricing.</p>
          <ul class="footer-contact-list">
            <li>Phone: <a href="tel:${BUSINESS.phoneE164}" data-cta="call">${esc(BUSINESS.phoneDisplay)}</a></li>
            <li>WhatsApp: <a href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${esc(BUSINESS.phoneDisplay)}</a></li>
            <li>Booking Desk: 24/7 Assistance</li>
          </ul>
        </div>

        <div>
          <h2 class="footer-heading">Spa Services</h2>
          <ul class="footer-links">
            <li><a href="/services/">All Services &amp; Pricing</a></li>
            ${SERVICES.map((s) => `<li><a href="/services/${esc(s.slug)}/">${esc(s.name)}</a></li>`).join('')}
          </ul>
        </div>

        <div>
          <h2 class="footer-heading">Service Areas</h2>
          <ul class="footer-links">
            <li><a href="/service-areas/">Pan-India Directory (860+)</a></li>
            <li><a href="/service-areas/maharashtra/mumbai/">Spa Booking in Mumbai</a></li>
            <li><a href="/service-areas/delhi/connaught-place/">Connaught Place, Delhi</a></li>
            <li><a href="/service-areas/karnataka/bengaluru/">Spa Booking in Bengaluru</a></li>
            <li><a href="/service-areas/bihar/patna/">Spa Booking in Patna</a></li>
            <li><a href="/service-areas/rajasthan/jaisalmer/">Spa Booking in Jaisalmer</a></li>
            <li><a href="/service-areas/telangana/hyderabad/">Spa Booking in Hyderabad</a></li>
          </ul>
        </div>

        <div>
          <h2 class="footer-heading">Company &amp; Guides</h2>
          <ul class="footer-links">
            <li><a href="/about/">About Ruby Spa</a></li>
            <li><a href="/gallery/">Wellness Gallery</a></li>
            <li><a href="/blog/">Wellness Journal (30 Articles)</a></li>
            <li><a href="/faqs/">Frequently Asked Questions</a></li>
            <li><a href="/contact/">Contact Booking Desk</a></li>
            <li><a href="/privacy-policy/">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions/">Terms &amp; Conditions</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; <span id="current-year">2026</span> Ruby Spa. All Rights Reserved.</p>
        <p class="footer-credit">
          <span>Designed by <a href="${esc(BUSINESS.developerCredit.url)}" target="_blank" rel="noopener noreferrer">${esc(BUSINESS.developerCredit.name)}</a></span>
        </p>
      </div>
    </div>
  </footer>

  <!-- Lightbox Modal for Gallery -->
  <div class="lightbox" id="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Spa Wellness Gallery Lightbox" aria-hidden="true" hidden>
    <div class="lightbox__backdrop" id="lightbox-backdrop"></div>
    <div class="lightbox__dialog">
      <button type="button" class="lightbox__close" id="lightbox-close" aria-label="Close gallery lightbox">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" width="22" height="22" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="lightbox__stage" id="lightbox-stage">
        <button type="button" class="lightbox__nav lightbox__nav--prev" id="lightbox-prev" aria-label="Previous gallery image">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <figure class="lightbox__figure">
          <img class="lightbox__img" id="lightbox-img" src="" alt="">
          <figcaption class="lightbox__caption" id="lightbox-caption"></figcaption>
        </figure>
        <button type="button" class="lightbox__nav lightbox__nav--next" id="lightbox-next" aria-label="Next gallery image">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
  </div>

  <!-- Floating Call & WhatsApp Actions -->
  <div class="floating-actions-desktop" aria-label="Quick Contact Actions">
    <a class="btn btn--primary" href="tel:${BUSINESS.phoneE164}" data-cta="call" aria-label="Call Ruby Spa now">${phoneIconSvg()}<span>Call Now</span></a>
    <a class="btn btn--whatsapp" href="${waFloatHref}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${waFloatAttr} aria-label="WhatsApp Ruby Spa now">${waIconSvg()}<span>WhatsApp</span></a>
  </div>

  <div class="floating-bar-mobile" aria-label="Mobile Quick Contact Bar">
    <a class="btn btn--primary" href="tel:${BUSINESS.phoneE164}" data-cta="call" aria-label="Call Ruby Spa now">${phoneIconSvg()}<span>Call Now</span></a>
    <a class="btn btn--whatsapp" href="${waFloatHref}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${waFloatAttr} aria-label="WhatsApp Ruby Spa now">${waIconSvg()}<span>WhatsApp</span></a>
  </div>

  <script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}
