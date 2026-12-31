/**
 * Page Body Builders for Core, Services, Directory, States, Locations, and Blog Articles
 */
import {
  BUSINESS,
  SERVICES,
  GALLERY_IMAGES,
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
} from '../components.mjs';

export function buildHomeBody(blogs, featuredLocations) {
  return `
    <section id="home" class="hero">
      <div class="container hero-grid">
        <div>
          <p class="hero__eyebrow hero-anim hero-anim--1">Nationwide Spa Booking</p>
          <h1 class="hero__title hero-anim hero-anim--2">Premium <span class="hero__highlight-word">Spa &amp; Massage</span> Across India</h1>
          <p class="hero__description hero-anim hero-anim--3">
            Discover relaxing spa and massage experiences with Ruby Spa. Explore professional wellness services, transparent INR pricing, and 24/7 appointment assistance across 45+ spa locations nationwide.
          </p>
          <p class="hero__subhighlight hero-anim hero-anim--3">Your nearest spa is a call away.</p>
          <div class="btn-group hero__actions hero-anim hero-anim--4">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
          <ul class="hero__trust hero-anim hero-anim--5" aria-label="Ruby Spa Highlights">
            <li class="hero__trust-item"><span class="hero__trust-icon">${pinSvg()}</span><span>45+ Spa Locations</span></li>
            <li class="hero__trust-item"><span class="hero__trust-icon">${clockSvg()}</span><span>24/7 Booking</span></li>
            <li class="hero__trust-item"><span class="hero__trust-icon">${checkSvg()}</span><span>Couples Welcome</span></li>
            <li class="hero__trust-item"><span class="hero__trust-icon">${checkSvg()}</span><span>Transparent Prices</span></li>
          </ul>
        </div>
        <div class="hero__visual hero-anim hero-anim--image">
          <div class="hero-frame">
            <div class="hero-frame__media">
              <img src="/assets/images/ruby-spa-luxury-massage-hero.webp" srcset="/assets/images/ruby-spa-luxury-massage-hero-480w.webp 480w, /assets/images/ruby-spa-luxury-massage-hero-768w.webp 768w, /assets/images/ruby-spa-luxury-massage-hero.webp 1000w" sizes="(max-width: 767px) 92vw, 440px" alt="Luxury spa massage experience with a therapist in a warmly lit wellness room." width="1000" height="1250" loading="eager" fetchpriority="high" decoding="sync">
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="highlights-section" aria-label="Key Highlights">
      <div class="container">
        <div class="highlights-grid">
          <article class="highlight-card" data-reveal><div class="icon-badge">${pinSvg()}</div><h2 class="highlight-card__title">45+ Spa Locations</h2><p class="highlight-card__text">A nationwide partner network with centralized booking guidance.</p></article>
          <article class="highlight-card" data-reveal data-reveal-delay="80"><div class="icon-badge">${clockSvg()}</div><h2 class="highlight-card__title">24/7 Booking Desk</h2><p class="highlight-card__text">Call or WhatsApp anytime to check local appointment options.</p></article>
          <article class="highlight-card" data-reveal data-reveal-delay="160"><div class="icon-badge">${checkSvg()}</div><h2 class="highlight-card__title">Couples &amp; Families</h2><p class="highlight-card__text">Welcoming wellness arrangements for individuals, couples, and families.</p></article>
          <article class="highlight-card" data-reveal data-reveal-delay="240"><div class="icon-badge">${checkSvg()}</div><h2 class="highlight-card__title">Rates From ₹1,500</h2><p class="highlight-card__text">Transparent treatment durations and prices listed upfront.</p></article>
        </div>
      </div>
    </section>

    <section id="about" class="section section--ivory">
      <div class="container about-grid">
        <div data-reveal="fade-right">
          <span class="section-eyebrow">About Ruby Spa</span>
          <h2 class="section-heading">Discover Ruby Spa</h2>
          <div class="about-copy">
            <p>Ruby Spa connects guests with relaxing massage and body care treatments through a nationwide booking desk covering 45+ partner spa locations across India.</p>
            <p>From aromatic oil relaxation and Swedish bodywork to firm Deep Tissue sessions, Body Ubtan, Scrubs, and Full Body Polish, our clear pricing lets you compare every option calmly before calling.</p>
          </div>
          <ul class="about-list">
            <li class="about-list__item">${checkSvg()}<span>860+ Indian Service Areas Mapped</span></li>
            <li class="about-list__item">${checkSvg()}<span>All 28 States &amp; 8 UTs Supported</span></li>
            <li class="about-list__item">${checkSvg()}<span>Verified India Post PIN Lookups</span></li>
            <li class="about-list__item">${checkSvg()}<span>Direct Call &amp; WhatsApp Desk</span></li>
          </ul>
          <div class="btn-group">
            <a class="btn btn--primary" href="/about/"><span>Explore Story</span></a>
            <a class="btn btn--outline" href="/service-areas/"><span>Browse Areas</span></a>
          </div>
        </div>
        <aside class="about-panel" data-reveal="fade-left" data-reveal-delay="100">
          <div class="about-panel__media image-frame">
            <img src="/assets/images/ruby-spa-premium-wellness-experience.webp" srcset="/assets/images/ruby-spa-premium-wellness-experience-480w.webp 480w, /assets/images/ruby-spa-premium-wellness-experience-768w.webp 768w, /assets/images/ruby-spa-premium-wellness-experience.webp 1200w" sizes="(max-width: 767px) 92vw, 480px" alt="Elegant spa wellness setting with warm lighting and premium treatment facilities." width="1200" height="900" loading="lazy" decoding="async">
          </div>
          <div class="about-panel__metrics">
            <div class="about-metric">${pinSvg()}<div><strong>Centralized Coordination</strong><span>Share your preferred city or 6-digit PIN to check nearby options.</span></div></div>
            <div class="about-metric">${clockSvg()}<div><strong>24/7 Assistance Desk</strong><span>Enquire anytime; branch operating hours vary locally.</span></div></div>
          </div>
        </aside>
      </div>
    </section>

    <section id="services" class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Wellness Menu</span>
          <h2 class="section-heading">Discover Our Spa Services</h2>
          <p class="section-intro">Explore all seven signature massage and body care treatments, compare durations, or open any dedicated service guide.</p>
        </header>
        ${renderServiceCards(SERVICES)}
      </div>
    </section>

    <section id="pricing" class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Service Rates</span>
          <h2 class="section-heading">Transparent Spa Service Pricing</h2>
          <p class="section-intro">Review every listed session price before confirming your preferred city or locality with our booking desk.</p>
        </header>
        ${renderPricingTable()}
      </div>
    </section>

    <section id="network" class="section section--burgundy">
      <div class="container">
        <div class="network-box" data-reveal>
          <div class="network-stat">
            <p class="network-stat__number">860+</p>
            <p class="network-stat__label">Service Areas Mapped Across 36 States &amp; UTs</p>
          </div>
          <div>
            <span class="section-eyebrow">Pan-India Directory</span>
            <h2 class="section-heading">Wellness Across India</h2>
            <p class="network-content__text">Search our nationwide directory by state, city, locality, or verified India Post PIN code, then message our booking desk to check live appointment availability near you.</p>
            <div class="btn-group">
              <a class="btn btn--gold" href="/service-areas/"><span>Explore Areas</span></a>
              <a class="btn btn--whatsapp" href="${NEAREST_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="nearest">${waIconSvg()}<span>WhatsApp</span></a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="popular-cities" class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Featured Destinations</span>
          <h2 class="section-heading">Popular City Booking Guides</h2>
          <p class="section-intro">Explore city-specific treatment guidance, verified postal PIN coverage, and local booking FAQs across major Indian hubs.</p>
        </header>
        <div class="area-cards-grid">
          ${featuredLocations
            .map(
              (loc, idx) => `<article class="area-card" data-reveal data-reveal-delay="${(idx % 3) * 80}">
                <div class="area-card__meta">
                  <span style="font-size:0.8rem;font-weight:700;color:var(--text-secondary);">${esc(loc.state)}</span>
                  <span class="pin-pill">PIN ${esc(loc.primaryPincode)}</span>
                </div>
                <h3 class="card-title"><a href="${esc(loc.urlPath)}">${esc(loc.name)}</a></h3>
                <p class="card-text">${esc(loc.heroIntro.slice(0, 130))}...</p>
                <a class="area-card__link" href="${esc(loc.urlPath)}">Explore Area &rarr;</a>
              </article>`
            )
            .join('\n')}
        </div>
      </div>
    </section>

    <section id="couples-family" class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">For Everyone</span>
          <h2 class="section-heading">Relax Together, Feel Refreshed</h2>
          <p class="section-intro">Ruby Spa welcomes individuals, couples, and adult families to enquire about suitable treatment timings and local partner arrangements.</p>
        </header>
        <div class="couples-banner image-frame" data-reveal="scale">
          <img src="/assets/images/ruby-spa-couples-family-wellness.webp" srcset="/assets/images/ruby-spa-couples-family-wellness-480w.webp 480w, /assets/images/ruby-spa-couples-family-wellness-768w.webp 768w, /assets/images/ruby-spa-couples-family-wellness.webp 1280w" sizes="(max-width: 767px) 92vw, 1144px" alt="Couples enjoying simultaneous massage treatments in a luxury spa setting." width="1280" height="720" loading="lazy" decoding="async" style="object-position:50% 30%;">
        </div>
        <div class="couples-grid">
          <article class="couples-card" data-reveal><div class="icon-badge">${checkSvg()}</div><h3 class="couples-card__title">Individual Wellness</h3><p class="couples-card__text">Tailor 30, 60, or 90-minute treatments to your own schedule.</p></article>
          <article class="couples-card" data-reveal data-reveal-delay="80"><div class="icon-badge">${checkSvg()}</div><h3 class="couples-card__title">Couples Welcome</h3><p class="couples-card__text">Enquire ahead on WhatsApp to confirm couple slot arrangements.</p></article>
          <article class="couples-card" data-reveal data-reveal-delay="160"><div class="icon-badge">${checkSvg()}</div><h3 class="couples-card__title">Family Welcome</h3><p class="couples-card__text">Coordinated bookings for visiting relatives and weekend gatherings.</p></article>
        </div>
      </div>
    </section>

    <section id="booking" class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">How It Works</span>
          <h2 class="section-heading">Simple Booking, Complete Comfort</h2>
          <p class="section-intro">Confirm nearby treatment availability transparently in four steps.</p>
        </header>
        <ol class="booking-steps">
          <li class="booking-step" data-reveal><div class="booking-step__head"><div class="icon-badge">${checkSvg()}</div><span class="booking-step__num">01</span></div><h3 class="booking-step__title">Choose Treatment</h3><p class="booking-step__text">Pick from Aroma, Swedish, Deep Tissue, Ubtan, Scrub, or Body Polish.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="80"><div class="booking-step__head"><div class="icon-badge">${pinSvg()}</div><span class="booking-step__num">02</span></div><h3 class="booking-step__title">Share Locality &amp; PIN</h3><p class="booking-step__text">Tell us your preferred city, area, or 6-digit PIN code.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="160"><div class="booking-step__head"><div class="icon-badge">${phoneIconSvg()}</div><span class="booking-step__num">03</span></div><h3 class="booking-step__title">Verify Availability</h3><p class="booking-step__text">Confirm local partner slot timing and exact price with our desk.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="240"><div class="booking-step__head"><div class="icon-badge">${clockSvg()}</div><span class="booking-step__num">04</span></div><h3 class="booking-step__title">Enjoy Your Visit</h3><p class="booking-step__text">Arrive 10 minutes ahead for an unhurried wellness session.</p></li>
        </ol>
      </div>
    </section>

    ${renderGallerySection()}

    <section class="section section--blush" id="journal-preview">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Wellness Journal</span>
          <h2 class="section-heading">Helpful Spa &amp; Booking Guides</h2>
          <p class="section-intro">Compare massage techniques, body care treatments, and city travel tips across 30 original guides.</p>
        </header>
        <div class="blog-grid">
          ${blogs
            .slice(0, 3)
            .map((b, i) => renderBlogCard(b, i))
            .join('\n')}
        </div>
        <div class="couples-cta" data-reveal>
          <a class="btn btn--primary" href="/blog/"><span>Read Journal</span></a>
        </div>
      </div>
    </section>

    ${renderHiddenReviewsSection()}

    <section id="faq" class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Helpful Answers</span>
          <h2 class="section-heading">Your Questions, Answered</h2>
          <p class="section-intro">Clear answers on booking assistance, listed treatment rates, and pan-India coverage.</p>
        </header>
        ${renderFaqList(HOME_FAQS, 'home-faq')}
      </div>
    </section>

    ${renderFinalCta()}
  `;
}

export const HOME_FAQS = [
  { q: 'How can I book a spa?', a: 'You can contact Ruby Spa directly through phone or WhatsApp. Our booking team will assist you with available services, appointment timings and your nearest available spa location.' },
  { q: 'Where is Ruby Spa available?', a: 'Ruby Spa offers appointment assistance through a network of 45+ spa locations across India, with 860+ target service areas mapped by PIN code. Share your preferred city or locality to check nearby availability.' },
  { q: 'Are couples and families welcome?', a: 'Yes. Individuals, couples and families are welcome to enquire about spa services. Contact our booking team to discuss suitable treatments and appointment availability.' },
  { q: 'What are the massage prices?', a: 'Ruby Spa massage and body care services start from ₹1,500. Prices depend on your selected treatment and duration, with full transparency in our pricing section.' },
  { q: 'Is appointment booking available 24/7?', a: 'Yes. You can contact our booking team 24 hours a day through phone or WhatsApp for appointment assistance. Individual spa operating hours and slot availability vary by location.' }
];

export function renderBlogCard(b, idx = 0) {
  const base = b.image.replace('.webp', '');
  return `<article class="blog-card" data-reveal data-reveal-delay="${(idx % 3) * 80}">
    <a class="blog-card__media image-frame" href="/blog/${esc(b.slug)}/">
      <img src="${esc(b.image)}" srcset="${esc(base)}-480w.webp 480w, ${esc(base)}-768w.webp 768w, ${esc(b.image)} 1280w" sizes="(max-width: 767px) 92vw, 370px" alt="${esc(b.imageAlt)}" width="1280" height="800" loading="lazy" decoding="async">
    </a>
    <p class="blog-card__cat">${esc(b.category)}</p>
    <h3 class="blog-card__title"><a href="/blog/${esc(b.slug)}/">${esc(b.title)}</a></h3>
    <p class="blog-card__excerpt">${esc(b.excerpt)}</p>
    <div class="blog-card__footer">
      <span>${esc(b.readingTime)}</span>
      <a href="/blog/${esc(b.slug)}/" style="font-weight:700;color:var(--brand-primary);">Read Guide &rarr;</a>
    </div>
  </article>`;
}

export function buildServicePageBody(service, allServices, sampleLocs, relatedBlogs) {
  const others = allServices.filter((s) => service.relatedSlugs.includes(s.slug));
  const base = service.image.replace('.webp', '');
  const waMsg = `Hello Ruby Spa, I am interested in ${service.name}. Please share availability, pricing and booking details.`;

  return `
    <section class="page-hero">
      <div class="container page-hero__grid">
        <div>
          <span class="section-eyebrow">${esc(service.category)}</span>
          <h1 class="page-hero__title">${esc(service.h1)}</h1>
          <p class="page-hero__desc">${esc(service.summary)}</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${waHref(waMsg)}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-text="${esc(waMsg)}">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
        <div class="page-hero__media image-frame">
          <img src="${esc(service.image)}" srcset="${esc(base)}-480w.webp 480w, ${esc(base)}-768w.webp 768w, ${esc(service.image)} 1280w" sizes="(max-width: 959px) 92vw, 480px" alt="${esc(service.imageAlt)}" width="1280" height="800" loading="eager" fetchpriority="high" decoding="sync" style="object-position:50% 34%;">
        </div>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container two-col-grid">
        <div data-reveal>
          <span class="section-eyebrow">Treatment Overview</span>
          <h2 class="section-heading">What to Expect</h2>
          <div class="prose-block">
            ${service.introduction.map((p) => `<p>${esc(p)}</p>`).join('')}
          </div>
          <ul class="check-list">
            ${service.whatToExpect.map((x) => `<li>${checkSvg()}<span>${esc(x)}</span></li>`).join('')}
          </ul>
        </div>
        <div class="about-panel" data-reveal data-reveal-delay="100">
          <h2 class="card-title">Pricing &amp; Session Details</h2>
          <div class="service-card__rates" style="margin-bottom:18px;">
            ${service.rates.map((r) => `<div class="service-card__rate-row"><span>${esc(r.duration)}</span><strong>${esc(r.priceFormatted)}</strong></div>`).join('')}
          </div>
          <h3 class="card-title" style="font-size:1.05rem;">Step-by-Step Session Flow</h3>
          <ul class="check-list" style="margin-bottom:16px;">
            ${service.treatmentProcess.map((s) => `<li>${checkSvg()}<span>${esc(s)}</span></li>`).join('')}
          </ul>
          <a class="btn btn--primary" href="tel:${BUSINESS.phoneE164}" data-cta="call" style="width:100%;"><span>Book Now</span></a>
        </div>
      </div>
    </section>

    <section class="section section--blush">
      <div class="container">
        <div class="couples-grid">
          <article class="card" data-reveal>
            <h2 class="card-title">Ideal Preferences</h2>
            <ul class="check-list">${service.idealFor.map((x) => `<li>${checkSvg()}<span>${esc(x)}</span></li>`).join('')}</ul>
          </article>
          <article class="card" data-reveal data-reveal-delay="80">
            <h2 class="card-title">Preparation Tips</h2>
            <ul class="check-list">${service.preparationGuidance.map((x) => `<li>${checkSvg()}<span>${esc(x)}</span></li>`).join('')}</ul>
          </article>
          <article class="card" data-reveal data-reveal-delay="160">
            <h2 class="card-title">Wellness Precautions</h2>
            <ul class="check-list">${service.precautions.map((x) => `<li>${checkSvg()}<span>${esc(x)}</span></li>`).join('')}</ul>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Service Availability</span>
          <h2 class="section-heading">Popular Cities for ${esc(service.shortName)}</h2>
          <p class="section-intro">Contact our centralized booking desk to confirm availability in these hubs or browse all 860+ areas across India.</p>
        </header>
        <div class="area-cards-grid">
          ${sampleLocs
            .map(
              (loc) => `<article class="area-card" data-reveal>
                <div class="area-card__meta"><span>${esc(loc.state)}</span><span class="pin-pill">PIN ${esc(loc.primaryPincode)}</span></div>
                <h3 class="card-title"><a href="${esc(loc.urlPath)}">${esc(loc.name)}</a></h3>
                <a class="area-card__link" href="${esc(loc.urlPath)}">Explore Area &rarr;</a>
              </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Treatment FAQs</span>
          <h2 class="section-heading">Common Questions</h2>
        </header>
        ${renderFaqList(service.faqs, 'svc-faq')}
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Related Options</span>
          <h2 class="section-heading">Compare Related Treatments</h2>
        </header>
        ${renderServiceCards(others)}
      </div>
    </section>

    <section class="section section--blush">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Helpful Reading</span>
          <h2 class="section-heading">Related Wellness Articles</h2>
        </header>
        <div class="blog-grid">${relatedBlogs.map((b, i) => renderBlogCard(b, i)).join('')}</div>
      </div>
    </section>

    ${renderFinalCta(waMsg)}
  `;
}

export function buildStatePageBody(stateObj, stateProfile, stateLocations, publishedLookup) {
  const popularInState = stateLocations.filter((l) => publishedLookup.has(l.slug)).slice(0, 6);
  const consolidatedList = stateLocations;
  const waMsg = `Hello Ruby Spa, I would like to enquire about spa services and available locations in ${stateObj.name}.`;

  return `
    <section class="page-hero">
      <div class="container page-hero__grid">
        <div>
          <span class="section-eyebrow">${esc(stateProfile.eyebrow)} • ${esc(stateObj.type)}</span>
          <h1 class="page-hero__title">${esc(stateProfile.h1)}</h1>
          <p class="page-hero__desc">${esc(stateProfile.intro)}</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${waHref(waMsg)}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-text="${esc(waMsg)}">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
        <div class="page-hero__media image-frame">
          <img src="/assets/images/ruby-spa-premium-wellness-experience.webp" srcset="/assets/images/ruby-spa-premium-wellness-experience-480w.webp 480w, /assets/images/ruby-spa-premium-wellness-experience-768w.webp 768w, /assets/images/ruby-spa-premium-wellness-experience.webp 1200w" sizes="(max-width: 959px) 92vw, 480px" alt="Warm luxury spa interior representing wellness assistance in ${esc(stateObj.name)}." width="1200" height="900" loading="eager" decoding="sync">
        </div>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container two-col-grid">
        <div data-reveal>
          <span class="section-eyebrow">Regional Overview</span>
          <h2 class="section-heading">Wellness Context Across ${esc(stateObj.name)}</h2>
          <div class="prose-block">
            <p>${esc(stateProfile.regionalFocus)}</p>
            <p>${esc(stateProfile.bookingNote)}</p>
          </div>
        </div>
        <div class="about-panel" data-reveal data-reveal-delay="100">
          <h2 class="card-title">${esc(stateObj.name)} Coverage Summary</h2>
          <div class="about-panel__metrics">
            <div class="about-metric">${pinSvg()}<div><strong>${stateLocations.length} Indexed Locations</strong><span>Verified India Post PINs displayed below where confirmed.</span></div></div>
            <div class="about-metric">${clockSvg()}<div><strong>Central Booking Desk</strong><span>Ruby Spa coordinates local partner availability upon enquiry.</span></div></div>
          </div>
        </div>
      </div>
    </section>

    ${
      popularInState.length
        ? `<section class="section section--blush">
            <div class="container">
              <header class="section-header" data-reveal>
                <span class="section-eyebrow">City Guides</span>
                <h2 class="section-heading">Detailed Hubs in ${esc(stateObj.name)}</h2>
              </header>
              <div class="area-cards-grid">
                ${popularInState
                  .map((loc) => {
                    const pub = publishedLookup.get(loc.slug);
                    return `<article class="area-card" data-reveal>
                      <div class="area-card__meta"><span>${esc(loc.district || loc.city)}</span>${loc.primaryPincode ? `<span class="pin-pill">PIN ${esc(loc.primaryPincode)}</span>` : ''}</div>
                      <h3 class="card-title"><a href="${esc(pub.urlPath)}">${esc(loc.name)}</a></h3>
                      <p class="card-text">${esc(pub.heroIntro.slice(0, 125))}...</p>
                      <a class="area-card__link" href="${esc(pub.urlPath)}">Explore Area &rarr;</a>
                    </article>`;
                  })
                  .join('')}
              </div>
            </div>
          </section>`
        : ''
    }

    <section class="section ${popularInState.length ? 'section--ivory' : 'section--blush'}">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Service Areas &amp; PIN Codes</span>
          <h2 class="section-heading">All ${consolidatedList.length} Locations in ${esc(stateObj.name)}</h2>
          <p class="section-intro">Every PIN code below reflects geographical enquiry coverage—not a physical branch street address.</p>
        </header>
        <div class="area-cards-grid">
          ${consolidatedList
            .map((loc) => {
              const pub = publishedLookup.get(loc.slug);
              const parentPub = loc.parentSlug ? publishedLookup.get(loc.parentSlug) : null;
              const targetHref = pub ? pub.urlPath : parentPub ? parentPub.urlPath : `/contact/?area=${encodeURIComponent(loc.name + ', ' + stateObj.name)}`;
              const waItem = `Hello Ruby Spa, I would like to enquire about spa services in ${loc.name}, ${stateObj.name}${loc.primaryPincode ? ' (' + loc.primaryPincode + ')' : ''}. Please confirm availability.`;
              return `<article class="area-card">
                <div class="area-card__meta">
                  <span style="font-size:0.8rem;color:var(--text-secondary);font-weight:600;">${esc(loc.district || loc.city)}</span>
                  ${loc.primaryPincode ? `<span class="pin-pill">PIN ${esc(loc.primaryPincode)}</span>` : `<span class="pin-pill">PIN Pending</span>`}
                </div>
                <h3 class="card-title">${pub ? `<a href="${esc(targetHref)}">${esc(loc.name)}</a>` : esc(loc.name)}</h3>
                <div class="btn-group" style="margin-top:10px;">
                  ${pub ? `<a class="btn btn--outline btn--sm" href="${esc(targetHref)}">Explore Area</a>` : `<a class="btn btn--whatsapp btn--sm" href="${waHref(waItem)}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-text="${esc(waItem)}">Enquire Now</a>`}
                </div>
              </article>`;
            })
            .join('\n')}
        </div>
      </div>
    </section>

    <section class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Treatments &amp; Pricing</span>
          <h2 class="section-heading">Available Spa Services</h2>
        </header>
        ${renderServiceCards(SERVICES.filter((s) => stateProfile.recommendedServices.includes(s.slug)), stateObj.name)}
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">${esc(stateObj.name)} FAQs</span>
          <h2 class="section-heading">Booking Questions</h2>
        </header>
        ${renderFaqList(stateProfile.faqs, 'state-faq')}
      </div>
    </section>

    ${renderFinalCta(waMsg)}
  `;
}

export function buildLocationPageBody(locData, profile, nearbyLocs, relatedBlogs) {
  const areaLabel = locData.primaryPincode ? `${locData.name}, ${locData.state} (${locData.primaryPincode})` : `${locData.name}, ${locData.state}`;
  const waMsg = `Hello Ruby Spa, I would like to enquire about spa services in ${locData.name}, ${locData.state}${locData.primaryPincode ? ' (' + locData.primaryPincode + ')' : ''}. Please share available treatments, prices and appointment timings.`;

  const heroSection = `
    <section class="page-hero">
      <div class="container page-hero__grid">
        <div>
          <span class="hero__eyebrow hero-anim hero-anim--1">${esc(profile.heroEyebrow)}</span>
          <h1 class="page-hero__title hero-anim hero-anim--2">${esc(profile.h1)}</h1>
          <p class="page-hero__desc hero-anim hero-anim--3">${esc(profile.heroIntro)}</p>
          <div class="btn-group hero-anim hero-anim--4">
            <a class="btn btn--gold" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
            <a class="btn btn--whatsapp" href="${waHref(waMsg)}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-text="${esc(waMsg)}">${waIconSvg()}<span>WhatsApp</span></a>
          </div>
        </div>
        <div class="page-hero__media page-hero__media--4x5 hero-anim hero-anim--image image-frame">
          <img src="/assets/images/ruby-spa-luxury-massage-hero.webp" srcset="/assets/images/ruby-spa-luxury-massage-hero-480w.webp 480w, /assets/images/ruby-spa-luxury-massage-hero-768w.webp 768w, /assets/images/ruby-spa-luxury-massage-hero.webp 1000w" sizes="(max-width: 959px) 92vw, 380px" alt="Luxury spa massage experience available for booking in ${esc(locData.name)}." width="1000" height="1250" loading="eager" fetchpriority="high" decoding="sync" style="object-position:50% 15%;">
        </div>
      </div>
    </section>`;

  const introSection = `
    <section class="section section--ivory">
      <div class="container two-col-grid">
        <div data-reveal>
          <span class="section-eyebrow">Local Wellness Guide</span>
          <h2 class="section-heading">${esc(profile.localHeading)}</h2>
          <div class="prose-block">
            ${profile.localParagraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
          </div>
        </div>
        <aside class="about-panel" data-reveal data-reveal-delay="100">
          <h2 class="card-title">Verified Service Coverage</h2>
          <div class="about-panel__metrics">
            <div class="about-metric">${pinSvg()}<div><strong>${esc(locData.name)}, ${esc(locData.state)}</strong><span>District: ${esc(locData.district || locData.city)}</span></div></div>
            <div class="about-metric">${checkSvg()}<div><strong>PIN Code${locData.pincodes.length > 1 ? 's' : ''}: ${esc(locData.pincodes.join(', ') || 'Pending Verification')}</strong><span>Source: ${esc(locData.pinSource || 'Pending verification')}</span></div></div>
          </div>
          <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:12px;">Contact Ruby Spa to check treatment availability and appointment options near your preferred ${esc(locData.name)} locality. PIN codes denote coverage zones, not branch street addresses.</p>
        </aside>
      </div>
    </section>`;

  const selectionGuideSection = `
    <section class="section section--blush">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Selection Guide</span>
          <h2 class="section-heading">${esc(profile.guideHeading)}</h2>
        </header>
        <div class="couples-grid">
          ${profile.guideItems
            .map(
              (item, idx) => `<article class="card" data-reveal data-reveal-delay="${idx * 80}">
                <h3 class="card-title">${esc(item.title)}</h3>
                <p class="card-text" style="margin-bottom:14px;">${esc(item.text)}</p>
                <a class="area-card__link" href="/services/${esc(item.serviceSlug)}/">View Details &rarr;</a>
              </article>`
            )
            .join('')}
        </div>
      </div>
    </section>`;

  const servicesSection = `
    <section class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Spa Menu</span>
          <h2 class="section-heading">Available Treatments in ${esc(locData.name)}</h2>
          <p class="section-intro">Compare transparent treatment pricing before confirming local appointment timings with our booking desk.</p>
        </header>
        ${renderServiceCards(SERVICES, areaLabel)}
      </div>
    </section>`;

  const pricingSection = `
    <section class="section section--blush">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Listed Pricing</span>
          <h2 class="section-heading">Pricing &amp; Duration Guide</h2>
        </header>
        ${renderPricingTable(waMsg)}
      </div>
    </section>`;

  const whyBookingSection = `
    <section class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Centralized Assistance</span>
          <h2 class="section-heading">How Booking Works</h2>
        </header>
        <ol class="booking-steps">
          <li class="booking-step" data-reveal><div class="booking-step__head"><div class="icon-badge">${checkSvg()}</div><span class="booking-step__num">01</span></div><h3 class="booking-step__title">Select Treatment</h3><p class="booking-step__text">Pick massage or body care duration.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="80"><div class="booking-step__head"><div class="icon-badge">${pinSvg()}</div><span class="booking-step__num">02</span></div><h3 class="booking-step__title">Share Area / PIN</h3><p class="booking-step__text">Mention ${esc(locData.name)}${locData.primaryPincode ? ' (' + esc(locData.primaryPincode) + ')' : ''}.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="160"><div class="booking-step__head"><div class="icon-badge">${phoneIconSvg()}</div><span class="booking-step__num">03</span></div><h3 class="booking-step__title">Confirm Slot</h3><p class="booking-step__text">Verify local partner opening &amp; price.</p></li>
          <li class="booking-step" data-reveal data-reveal-delay="240"><div class="booking-step__head"><div class="icon-badge">${clockSvg()}</div><span class="booking-step__num">04</span></div><h3 class="booking-step__title">Arrive Calmly</h3><p class="booking-step__text">Relax with confirmed timing.</p></li>
        </ol>
      </div>
    </section>`;

  const nearbySection = `
    <section class="section section--blush">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Nearby Coverage</span>
          <h2 class="section-heading">Nearby Service Areas</h2>
        </header>
        <div class="area-cards-grid">
          ${nearbyLocs
            .map(
              (nb) => `<article class="area-card" data-reveal>
                <div class="area-card__meta"><span>${esc(nb.state)}</span>${nb.primaryPincode ? `<span class="pin-pill">PIN ${esc(nb.primaryPincode)}</span>` : ''}</div>
                <h3 class="card-title">${nb.publishedUrl ? `<a href="${esc(nb.publishedUrl)}">${esc(nb.name)}</a>` : esc(nb.name)}</h3>
                <a class="area-card__link" href="${esc(nb.publishedUrl || `/service-areas/${nb.stateSlug}/`)}">Explore Area &rarr;</a>
              </article>`
            )
            .join('')}
        </div>
      </div>
    </section>`;

  const faqSection = `
    <section class="section section--ivory">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <span class="section-eyebrow">Local FAQs</span>
          <h2 class="section-heading">${esc(locData.name)} Booking Questions</h2>
        </header>
        ${renderFaqList(profile.faqs, 'loc-faq')}
      </div>
    </section>`;

  const blogsSection = `
    <section class="section section--blush">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Related Articles</span>
          <h2 class="section-heading">Wellness Journal Guides</h2>
        </header>
        <div class="blog-grid">${relatedBlogs.map((b, i) => renderBlogCard(b, i)).join('')}</div>
      </div>
    </section>`;

  // Vary editorial ordering cleanly across A / B / C variants
  let middle = introSection + selectionGuideSection + servicesSection + pricingSection + whyBookingSection;
  if (profile.variant === 'B') {
    middle = introSection + servicesSection + selectionGuideSection + pricingSection + whyBookingSection;
  } else if (profile.variant === 'C') {
    middle = introSection + pricingSection + selectionGuideSection + servicesSection + whyBookingSection;
  }

  return (
    heroSection +
    middle +
    renderGallerySection(`Wellness Visuals — ${locData.name}`, 'Illustrative spa aesthetics; contact our team to confirm local partner arrangements.') +
    renderHiddenReviewsSection() +
    faqSection +
    nearbySection +
    blogsSection +
    renderFinalCta(waMsg)
  );
}

export function buildBlogArticleBody(blog, relatedServices, relatedLocations, relatedBlogs) {
  const base = blog.image.replace('.webp', '');
  const toc = blog.sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.h2)}</a></li>`).join('');

  return `
    <section class="page-hero">
      <div class="container page-hero__inner">
        <span class="section-eyebrow">${esc(blog.category)}</span>
        <h1 class="page-hero__title">${esc(blog.h1)}</h1>
        <p class="page-hero__desc">${esc(blog.excerpt)}</p>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container article-layout">
        <article class="article-body">
          <div class="article-featured image-frame">
            <img src="${esc(blog.image)}" srcset="${esc(base)}-480w.webp 480w, ${esc(base)}-768w.webp 768w, ${esc(blog.image)} 1280w" sizes="(max-width: 1023px) 92vw, 760px" alt="${esc(blog.imageAlt)}" width="1280" height="800" loading="eager" fetchpriority="high" decoding="sync">
          </div>
          <div class="article-meta">
            <span>By <strong>${esc(blog.author)}</strong></span>
            <span>Published: <time datetime="${esc(blog.publishedDate)}">${esc(blog.publishedDate)}</time></span>
            <span>Updated: <time datetime="${esc(blog.modifiedDate)}">${esc(blog.modifiedDate)}</time></span>
            <span>${esc(blog.readingTime)}</span>
          </div>
          <nav class="article-toc" aria-label="Table of Contents">
            <h2 class="article-toc__title">In This Guide</h2>
            <ul>${toc}</ul>
          </nav>

          ${blog.sections
            .map(
              (sec) => `<section class="article-section" id="${esc(sec.id)}">
                <h2>${esc(sec.h2)}</h2>
                ${sec.paragraphs.map((p) => `<p>${p}</p>`).join('')}
                ${sec.bullets ? `<ul class="check-list" style="margin-top:12px;">${sec.bullets.map((b) => `<li>${checkSvg()}<span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
              </section>`
            )
            .join('')}

          ${
            blog.faqs && blog.faqs.length
              ? `<section class="article-section" style="margin-top:32px;">
                  <h2>Frequently Asked Questions</h2>
                  ${renderFaqList(blog.faqs, 'blog-faq')}
                </section>`
              : ''
          }
        </article>

        <aside class="article-sidebar">
          <div class="sidebar-box">
            <h2>Book a Treatment</h2>
            <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:14px;">Speak with our 24/7 booking desk for transparent rates and nearby partner options.</p>
            <div style="display:grid;gap:10px;">
              <a class="btn btn--primary btn--sm" href="tel:${BUSINESS.phoneE164}" data-cta="call">${phoneIconSvg()}<span>Call Now</span></a>
              <a class="btn btn--whatsapp btn--sm" href="${GENERAL_WA}" target="_blank" rel="noopener noreferrer" data-cta="whatsapp" data-wa-mode="general">${waIconSvg()}<span>WhatsApp</span></a>
            </div>
          </div>

          <div class="sidebar-box">
            <h3>Related Services</h3>
            <div class="sidebar-links">
              ${relatedServices.map((s) => `<a href="/services/${esc(s.slug)}/">${esc(s.name)} — From ₹${s.startingPrice.toLocaleString('en-IN')}</a>`).join('')}
            </div>
          </div>

          <div class="sidebar-box">
            <h3>Popular Locations</h3>
            <div class="sidebar-links">
              ${relatedLocations.map((l) => `<a href="${esc(l.urlPath)}">${esc(l.name)}, ${esc(l.state)}</a>`).join('')}
            </div>
          </div>
        </aside>
      </div>
    </section>

    <section class="section section--blush">
      <div class="container">
        <header class="section-header" data-reveal>
          <span class="section-eyebrow">Continue Reading</span>
          <h2 class="section-heading">Related Wellness Guides</h2>
        </header>
        <div class="blog-grid">${relatedBlogs.map((b, i) => renderBlogCard(b, i)).join('')}</div>
      </div>
    </section>

    ${renderFinalCta()}
  `;
}
