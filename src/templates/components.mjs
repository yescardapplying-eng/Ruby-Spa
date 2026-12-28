/**
 * Shared HTML UI Components for Ruby Spa Static Build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BUSINESS = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'business.json'), 'utf8'));
export const SERVICES = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'services.json'), 'utf8'));
export const TESTIMONIALS = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'testimonials.json'), 'utf8'));
const RAW_MANIFEST = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'image-manifest.json'), 'utf8'));
const MANIFEST_BY_SLOT = new Map(RAW_MANIFEST.map((m) => [m.slot, m]));
export const GALLERY_IMAGES = ['06', '09', '12', '13', '14', '17']
  .map((s) => MANIFEST_BY_SLOT.get(s))
  .filter(Boolean)
  .map((img) => ({
    ...img,
    objectPosition: img.slot === '06' || img.slot === '09' ? '50% 20%' : '50% 50%'
  }));

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function waHref(msg) {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export const GENERAL_WA = waHref(
  'Hello Ruby Spa, I would like to enquire about spa services and appointment availability near my location.'
);

export const NEAREST_WA = waHref(
  'Hello Ruby Spa, I would like to find the nearest available spa. Please assist me with location and appointment details.'
);

export function phoneIconSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
}

export function waIconSvg() {
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.93 9.93 0 0 0-8.57 14.95L2 22l5.2-1.36A9.94 9.94 0 1 0 12.04 2Zm5.8 14.08c-.24.68-1.42 1.3-1.97 1.38-.51.07-1.15.1-1.85-.12a16.8 16.8 0 0 1-1.68-.62c-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.12.66-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.41Z"/></svg>`;
}

export function checkSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
}

export function pinSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
}

export function clockSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
}

export function renderBreadcrumbs(crumbs) {
  if (!crumbs || !crumbs.length) return '';
  return `<nav class="breadcrumb-bar" aria-label="Breadcrumb">
    <div class="container">
      <ol class="breadcrumb-list">
        ${crumbs
          .map((c, idx) => {
            const isLast = idx === crumbs.length - 1;
            const sep = idx > 0 ? '<span class="breadcrumb-sep" aria-hidden="true">&rsaquo;</span>' : '';
            return isLast
              ? `${sep}<li aria-current="page">${esc(c.name)}</li>`
              : `${sep}<li><a href="${esc(c.url)}">${esc(c.name)}</a></li>`;
          })
          .join('')}
      </ol>
    </div>
  </nav>`;
}

export function renderServiceCards(serviceList = SERVICES, areaLabel = '') {
  return `<div class="services-grid">
    ${serviceList
      .map((s, idx) => {
        const base = s.image.replace('.webp', '');
        const waMsg = areaLabel
          ? `Hello Ruby Spa, I am interested in ${s.name} in ${areaLabel}. Please confirm the available appointment options.`
          : `Hello Ruby Spa, I am interested in ${s.name}. Please share availability, pricing and booking details.`;
        return `<article class="service-card" data-reveal="scale" data-reveal-delay="${(idx % 3) * 90}">
          <div class="service-card__media image-frame">
            <img
              src="${esc(s.image)}"
              srcset="${esc(base)}-480w.webp 480w, ${esc(base)}-768w.webp 768w, ${esc(s.image)} 1280w"
              sizes="(max-width: 767px) 92vw, (max-width: 1119px) 45vw, 360px"
              alt="${esc(s.imageAlt)}"
              width="1280"
              height="800"
              loading="lazy"
              decoding="async"
              style="object-position: 50% 34%;"
            >
          </div>
          <div class="service-card__top">
            <div class="icon-badge" aria-hidden="true">${pinSvg()}</div>
            <div class="service-card__price-badge">
              <span class="service-card__price-label">${s.rates.length > 1 ? 'Starting From' : 'Listed Rate'}</span>
              <span class="service-card__price-value">₹${s.startingPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <h3 class="service-card__title"><a href="/services/${esc(s.slug)}/">${esc(s.name)}</a></h3>
          <p class="service-card__desc">${esc(s.summary)}</p>
          <div class="service-card__rates">
            ${s.rates
              .map(
                (r) => `<div class="service-card__rate-row">
                  <span>${esc(r.duration)}</span>
                  <strong>${esc(r.priceFormatted)}</strong>
                </div>`
              )
              .join('')}
          </div>
          <a class="service-card__detail-link" href="/services/${esc(s.slug)}/">View Details &rarr;</a>
          <div class="service-card__actions">
            <a class="btn btn--primary btn--sm" href="tel:${BUSINESS.phoneE164}" data-cta="call" aria-label="Call Now for ${esc(s.name)}">
              <span>Call Now</span>
            </a>
            <a class="btn btn--whatsapp btn--sm" href="${waHref(waMsg)}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-text="${esc(waMsg)}" aria-label="WhatsApp for ${esc(s.name)}">
              <span>WhatsApp</span>
            </a>
          </div>
        </article>`;
      })
      .join('\n')}
  </div>`;
}

export function renderPricingTable(waText = '') {
  const customAttr = waText ? ` data-wa-text="${esc(waText)}"` : ' data-wa-mode="general"';
  const rows = [
    ['Aroma Body Massage', '60 Minutes', '₹1,500'],
    ['Aroma Body Massage', '90 Minutes', '₹2,500'],
    ['Aroma Head to Toe', '60 Minutes', '₹2,500'],
    ['Aroma Head to Toe', '90 Minutes', '₹3,500'],
    ['Swedish Massage', '60 Minutes', '₹1,500'],
    ['Swedish Massage', '90 Minutes', '₹2,500'],
    ['Deep Tissue Massage', '60 Minutes', '₹2,500'],
    ['Deep Tissue Massage', '90 Minutes', '₹3,500'],
    ['Body Ubtan', 'Not Specified', '₹1,500'],
    ['Body Scrub', '30 Minutes', '₹1,500'],
    ['Full Body Polish', 'Not Specified', '₹3,500']
  ];
  return `<div class="pricing-wrapper" data-reveal>
    <div class="pricing-table-wrap">
      <table class="pricing-table">
        <thead>
          <tr><th scope="col">Service</th><th scope="col">Duration</th><th scope="col">Price</th></tr>
        </thead>
        <tbody>
          ${rows.map(([n, d, p]) => `<tr><td>${n}</td><td>${d}</td><td>${p}</td></tr>`).join('\n')}
        </tbody>
      </table>
    </div>
    <ul class="pricing-mobile-list" aria-label="Spa service prices">
      ${rows
        .map(
          ([n, d, p]) => `<li class="pricing-mobile-item">
            <div>
              <span class="pricing-mobile-item__name">${n}</span>
              <span class="pricing-mobile-item__duration">${d}</span>
            </div>
            <span class="pricing-mobile-item__price">${p}</span>
          </li>`
        )
        .join('\n')}
    </ul>
    <div class="pricing-footer">
      <p class="pricing-footer__note">All rates are in Indian Rupees (INR). Contact our booking desk to confirm local availability before scheduling.</p>
      <div class="btn-group">
        <a class="btn btn--primary" href="tel:${BUSINESS.phoneE164}" data-cta="call"><span>Call Now</span></a>
        <a class="btn btn--whatsapp" href="${waText ? waHref(waText) : GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${customAttr}><span>WhatsApp</span></a>
      </div>
    </div>
  </div>`;
}

export function renderGallerySection(heading = 'Spa Wellness Gallery', intro = 'Discover a glimpse of luxury, relaxation and refined wellness.') {
  return `<section id="gallery" class="section section--ivory">
    <div class="container">
      <header class="section-header section-header--center" data-reveal>
        <span class="section-eyebrow">Ambiance &amp; Suites</span>
        <h2 class="section-heading">${esc(heading)}</h2>
        <p class="section-intro">${esc(intro)}</p>
      </header>
      <div class="gallery-grid" role="list">
        ${GALLERY_IMAGES.map((img, i) => {
          const base = img.file.replace('.webp', '');
          const maxW = img.dims.split('x')[0];
          return `<button type="button" class="gallery-card" role="listitem" data-reveal="scale" data-reveal-delay="${(i % 3) * 80}" data-gallery-index="${i}" data-full-src="/assets/images/${esc(img.file)}" data-full-alt="${esc(img.alt)}" aria-label="Open gallery image: ${esc(img.section)}">
            <img src="/assets/images/${esc(img.file)}" srcset="/assets/images/${esc(base)}-480w.webp 480w, /assets/images/${esc(base)}-768w.webp 768w, /assets/images/${esc(img.file)} ${maxW}w" sizes="(max-width: 419px) 92vw, (max-width: 1023px) 46vw, 370px" alt="${esc(img.alt)}" width="${maxW}" height="${img.dims.split('x')[1]}" loading="lazy" decoding="async" style="object-position:${esc(img.objectPosition || '50% 50%')};">
            <span class="gallery-card__zoom" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
            </span>
          </button>`;
        }).join('\n')}
      </div>
      <p class="gallery-disclosure" data-reveal>Images shown are illustrative wellness visuals highlighting the ambiance and treatments arranged across our booking network; individual rooms vary by partner location.</p>
    </div>
  </section>`;
}

export function renderHiddenReviewsSection() {
  return `<section id="reviews" class="section section--blush reviews-section" data-reviews-verified="false" hidden aria-label="Customer Reviews">
    <div class="container">
      <header class="section-header section-header--center" data-reveal>
        <span class="section-eyebrow">Customer Experiences</span>
        <h2 class="section-heading">What Our Customers Say</h2>
        <p class="section-intro">Discover what customers share about their spa and wellness experiences.</p>
      </header>
      <div class="reviews-carousel" id="reviews-carousel" aria-roledescription="carousel" aria-label="Customer Reviews Carousel">
        <div class="reviews-viewport" id="reviews-viewport">
          <div class="reviews-track" id="reviews-track">
            ${TESTIMONIALS.placeholders
              .map(
                (p, idx) => `<article class="review-card" data-review-slot="${p.slot}" data-reveal data-reveal-delay="${idx * 100}">
                  <div class="review-card__head">
                    <div class="review-card__avatar" aria-hidden="true">${esc(p.initials)}</div>
                    <div>
                      <p class="review-card__name">${esc(p.name)}</p>
                      <p class="review-card__date">${esc(p.date)}</p>
                    </div>
                  </div>
                  <div class="review-card__stars" aria-label="Verified rating pending">★★★★★</div>
                  <p class="review-card__text">${esc(p.text)}</p>
                </article>`
              )
              .join('\n')}
          </div>
        </div>
        <div class="reviews-controls">
          <button type="button" class="reviews-btn" id="reviews-prev" aria-label="Previous review"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg></button>
          <div class="reviews-dots" id="reviews-dots" role="tablist" aria-label="Select review slide"></div>
          <button type="button" class="reviews-btn" id="reviews-toggle" aria-label="Pause review carousel" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg></button>
          <button type="button" class="reviews-btn" id="reviews-next" aria-label="Next review"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderFaqList(faqs, idPrefix = 'faq') {
  return `<div class="faq-list">
    ${faqs
      .map(
        (item, idx) => `<article class="faq-item" data-reveal data-reveal-delay="${idx * 70}">
          <h3>
            <button type="button" class="faq-question" aria-expanded="false" aria-controls="${idPrefix}-panel-${idx + 1}" id="${idPrefix}-btn-${idx + 1}">
              <span>${esc(item.q)}</span>
              <span class="faq-question__icon" aria-hidden="true"><span class="faq-plus-minus"></span></span>
            </button>
          </h3>
          <div class="faq-panel" id="${idPrefix}-panel-${idx + 1}" role="region" aria-labelledby="${idPrefix}-btn-${idx + 1}">
            <div class="faq-panel__inner">
              <p class="faq-answer">${esc(item.a)}</p>
            </div>
          </div>
        </article>`
      )
      .join('\n')}
  </div>`;
}

export function renderFinalCta(waText = '') {
  const href = waText ? waHref(waText) : GENERAL_WA;
  const attr = waText ? ` data-wa-text="${esc(waText)}"` : ' data-wa-mode="general"';
  return `<section class="section section--burgundy final-cta" aria-label="Book your spa enquiry">
    <div class="container final-cta__inner" data-reveal>
      <span class="section-eyebrow">Appointment Assistance</span>
      <h2 class="section-heading">Your Wellness Starts Here</h2>
      <p class="section-intro">Contact Ruby Spa to check treatment availability, listed INR pricing, and convenient appointment timings near your preferred location.</p>
      <ul class="final-cta__highlights">
        <li class="final-cta__highlight">${checkSvg()}<span>45+ Spa Locations</span></li>
        <li class="final-cta__highlight">${checkSvg()}<span>24/7 Booking Assistance</span></li>
        <li class="final-cta__highlight">${checkSvg()}<span>Couples &amp; Families Welcome</span></li>
      </ul>
      <div class="btn-group">
        <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
        <a class="btn btn--whatsapp" href="${href}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp"${attr}>${waIconSvg()}<span>WhatsApp</span></a>
      </div>
    </div>
  </section>`;
}
