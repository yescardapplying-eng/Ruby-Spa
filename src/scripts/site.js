/**
 * Ruby Spa — Shared Multi-Page Static Script
 * Handles: accessible mobile drawer, header offset, sequential single-open FAQ accordion,
 * Vanilla JS Gallery Lightbox with swipe, hidden Reviews 2s carousel scaffold,
 * one-time scroll reveals, and Service Areas Search/State/City/PIN/A-Z directory filtering.
 */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js-enabled');

  var PHONE_E164 = '+919771234792';
  var WA_NUMBER = '919771234792';

  function buildWhatsAppUrl(msg) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  }

  /* ------------------------------------------------------------------------
     1. Current Year & Dynamic WhatsApp Link Hydration
     ------------------------------------------------------------------------ */
  function hydrateCommon() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    document.querySelectorAll('[data-cta="call"]').forEach(function (el) {
      el.setAttribute('href', 'tel:' + PHONE_E164);
    });

    document.querySelectorAll('[data-cta="whatsapp"]').forEach(function (el) {
      var custom = el.getAttribute('data-wa-text');
      if (custom) {
        el.setAttribute('href', buildWhatsAppUrl(custom));
        return;
      }
      var mode = el.getAttribute('data-wa-mode') || 'general';
      var serviceName = el.getAttribute('data-service-name');
      var serviceDetail = el.getAttribute('data-service-detail');
      var areaName = el.getAttribute('data-area-name');
      var msg =
        'Hello Ruby Spa, I would like to enquire about spa services and appointment availability near my location.';
      if (mode === 'nearest') {
        msg =
          'Hello Ruby Spa, I would like to find the nearest available spa. Please assist me with location and appointment details.';
      } else if (mode === 'service' && serviceName && areaName) {
        msg =
          'Hello Ruby Spa, I am interested in ' +
          serviceName +
          ' in ' +
          areaName +
          '. Please confirm the available appointment options.';
      } else if (mode === 'service' && serviceName) {
        msg =
          'Hello Ruby Spa, I am interested in ' +
          serviceName +
          (serviceDetail ? ' (' + serviceDetail + ')' : '') +
          '. Please share appointment availability and the nearest spa location.';
      }
      el.setAttribute('href', buildWhatsAppUrl(msg));
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header State & Scroll Offset
     ------------------------------------------------------------------------ */
  var headerEl = document.querySelector('.site-header');
  function updateHeaderMetrics() {
    if (!headerEl) return;
    docEl.style.setProperty('--header-offset', headerEl.offsetHeight + 18 + 'px');
    headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById('menu-toggle');
  var menuClose = document.getElementById('menu-close');
  var drawer = document.getElementById('mobile-nav-drawer');
  var backdrop = document.getElementById('mobile-nav-backdrop');
  var lastFocusedBeforeMenu = null;

  function openMobileMenu() {
    if (!drawer || !backdrop || !menuToggle) return;
    lastFocusedBeforeMenu = document.activeElement;
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    if (menuClose) menuClose.focus();
  }

  function closeMobileMenu(restoreFocus) {
    if (!drawer || !backdrop || !menuToggle) return;
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    if (restoreFocus && lastFocusedBeforeMenu && typeof lastFocusedBeforeMenu.focus === 'function') {
      lastFocusedBeforeMenu.focus();
    }
  }

  if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
  if (menuClose) menuClose.addEventListener('click', function () { closeMobileMenu(true); });
  if (backdrop) backdrop.addEventListener('click', function () { closeMobileMenu(true); });
  document.querySelectorAll('.mobile-nav-drawer a').forEach(function (a) {
    a.addEventListener('click', function () { closeMobileMenu(false); });
  });

  /* ------------------------------------------------------------------------
     4. Sequential Single-Open Animated FAQ Accordion (All Collapsed Initially)
     ------------------------------------------------------------------------ */
  function initFaqAccordions() {
    document.querySelectorAll('.faq-list').forEach(function (listEl) {
      var items = Array.prototype.slice.call(listEl.querySelectorAll('.faq-item'));
      if (!items.length) return;

      var activeItem = null;
      var timer = null;
      var token = 0;
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var collapseDelay = reduced ? 0 : 340;

      items.forEach(function (item) {
        item.classList.remove('is-open');
        var btn = item.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      function setOpen(item, state) {
        var btn = item.querySelector('.faq-question');
        item.classList.toggle('is-open', state);
        if (btn) btn.setAttribute('aria-expanded', state ? 'true' : 'false');
      }

      items.forEach(function (item) {
        var btn = item.querySelector('.faq-question');
        if (!btn) return;
        btn.addEventListener('click', function () {
          token += 1;
          var myToken = token;
          if (timer) { clearTimeout(timer); timer = null; }

          if (activeItem === item && item.classList.contains('is-open')) {
            setOpen(item, false);
            activeItem = null;
            return;
          }

          var openOnes = items.filter(function (el) {
            return el !== item && el.classList.contains('is-open');
          });

          if (openOnes.length) {
            openOnes.forEach(function (el) { setOpen(el, false); });
            activeItem = null;
            timer = setTimeout(function () {
              if (myToken !== token) return;
              setOpen(item, true);
              activeItem = item;
              timer = null;
            }, collapseDelay);
          } else {
            setOpen(item, true);
            activeItem = item;
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Gallery Lightbox
     ------------------------------------------------------------------------ */
  function initGalleryLightbox() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.gallery-card'));
    var lightbox = document.getElementById('gallery-lightbox');
    var backdropEl = document.getElementById('lightbox-backdrop');
    var closeBtn = document.getElementById('lightbox-close');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var imgEl = document.getElementById('lightbox-img');
    var captionEl = document.getElementById('lightbox-caption');
    var stageEl = document.getElementById('lightbox-stage');
    if (!cards.length || !lightbox || !imgEl || !captionEl) return;

    var currentIndex = 0;
    var lastTrigger = null;
    var touchStartX = 0;

    function renderSlide(idx) {
      currentIndex = (idx + cards.length) % cards.length;
      var card = cards[currentIndex];
      imgEl.src = card.getAttribute('data-full-src') || '';
      imgEl.alt = card.getAttribute('data-full-alt') || '';
      captionEl.textContent = imgEl.alt + ' (' + (currentIndex + 1) + ' / ' + cards.length + ')';
    }

    function openLightbox(idx, trigger) {
      lastTrigger = trigger || document.activeElement;
      renderSlide(idx);
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lightbox-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }

    cards.forEach(function (card, idx) {
      card.addEventListener('click', function () { openLightbox(idx, card); });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdropEl) backdropEl.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { renderSlide(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderSlide(currentIndex + 1); });

    if (stageEl) {
      stageEl.addEventListener('touchstart', function (e) {
        if (e.changedTouches && e.changedTouches[0]) touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      stageEl.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) renderSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }, { passive: true });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileMenu(true);
        closeLightbox();
      } else if (!lightbox.hidden) {
        if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
        else if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Hidden Reviews Carousel Scaffold (2s Infinite Loop)
     ------------------------------------------------------------------------ */
  function initReviewsCarousel() {
    var section = document.getElementById('reviews');
    var track = document.getElementById('reviews-track');
    var viewport = document.getElementById('reviews-viewport');
    var prevBtn = document.getElementById('reviews-prev');
    var nextBtn = document.getElementById('reviews-next');
    var toggleBtn = document.getElementById('reviews-toggle');
    var dotsWrap = document.getElementById('reviews-dots');
    if (!section || !track || !viewport) return;

    var baseCards = Array.prototype.slice.call(track.children);
    var totalReal = baseCards.length;
    if (!totalReal) return;

    baseCards.forEach(function (card) {
      var c = card.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
    for (var i = totalReal - 1; i >= 0; i--) {
      var c2 = baseCards[i].cloneNode(true);
      c2.setAttribute('aria-hidden', 'true');
      track.insertBefore(c2, track.firstChild);
    }

    var index = totalReal;
    var isPaused = false;
    var timer = null;
    var touchStartX = 0;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (var d = 0; d < totalReal; d++) {
        (function (di) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'reviews-dot' + (di === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Go to review ' + (di + 1));
          dot.addEventListener('click', function () { moveTo(totalReal + di, true); });
          dotsWrap.appendChild(dot);
        })(d);
      }
    }

    function stepPx() {
      var first = track.children[0];
      if (!first) return 0;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || '20') || 20;
      return first.getBoundingClientRect().width + gap;
    }

    function applyTransform(animate) {
      var step = stepPx();
      if (!step) return;
      track.style.transition = animate && !reduced ? 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      track.style.transform = 'translate3d(' + (-index * step) + 'px, 0, 0)';
      if (dotsWrap) {
        var realIdx = ((index - totalReal) % totalReal + totalReal) % totalReal;
        Array.prototype.forEach.call(dotsWrap.children, function (dot, di) {
          dot.classList.toggle('is-active', di === realIdx);
        });
      }
    }

    function moveTo(nextIdx, animate) {
      index = nextIdx;
      applyTransform(animate);
    }

    track.addEventListener('transitionend', function () {
      if (index >= totalReal * 2) { index -= totalReal; applyTransform(false); }
      else if (index < totalReal) { index += totalReal; applyTransform(false); }
    });

    function startAutoplay() {
      if (timer) clearInterval(timer);
      if (reduced || isPaused || section.hidden) return;
      timer = setInterval(function () { moveTo(index + 1, true); }, 2000);
    }

    function stopAutoplay() { if (timer) { clearInterval(timer); timer = null; } }

    if (prevBtn) prevBtn.addEventListener('click', function () { moveTo(index - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { moveTo(index + 1, true); });
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        toggleBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
        if (isPaused) stopAutoplay();
        else startAutoplay();
      });
    }

    section.addEventListener('mouseenter', stopAutoplay);
    section.addEventListener('mouseleave', startAutoplay);
    section.addEventListener('focusin', stopAutoplay);
    section.addEventListener('focusout', startAutoplay);

    viewport.addEventListener('touchstart', function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
        stopAutoplay();
      }
    }, { passive: true });
    viewport.addEventListener('touchend', function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 36) moveTo(dx < 0 ? index + 1 : index - 1, true);
      }
      startAutoplay();
    }, { passive: true });

    section.__syncReviewsCarousel = function () { applyTransform(false); startAutoplay(); };
    applyTransform(false);
    startAutoplay();
    window.addEventListener('resize', function () { applyTransform(false); }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     7. Service Areas Directory Search, State/City Filter, PIN Lookup, A-Z & Pagination
     ------------------------------------------------------------------------ */
  function initDirectorySearch() {
    var root = document.getElementById('service-areas-directory');
    if (!root) return;

    var searchInput = document.getElementById('dir-search');
    var stateSelect = document.getElementById('dir-state');
    var citySelect = document.getElementById('dir-city');
    var clearBtn = document.getElementById('dir-clear');
    var alphaBtns = document.querySelectorAll('.alpha-btn');
    var resultsEl = document.getElementById('dir-results');
    var countEl = document.getElementById('dir-count');
    var paginationEl = document.getElementById('dir-pagination');
    var PAGE_SIZE = 24;
    var allItems = [];
    var activeLetter = '';
    var currentPage = 1;

    function esc(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function populateCities(selectedState) {
      if (!citySelect) return;
      var cityMap = new Set();
      allItems.forEach(function (it) {
        if (!selectedState || it.state === selectedState) {
          cityMap.add(it.city);
        }
      });
      var cities = Array.from(cityMap).sort();
      citySelect.innerHTML = '<option value="">All Cities</option>' +
        cities.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
    }

    function applyFilters(resetPage) {
      if (resetPage) currentPage = 1;
      var q = (searchInput && searchInput.value || '').trim().toLowerCase();
      var st = stateSelect ? stateSelect.value : '';
      var ct = citySelect ? citySelect.value : '';

      var filtered = allItems.filter(function (it) {
        if (st && it.state !== st) return false;
        if (ct && it.city !== ct) return false;
        if (activeLetter && !it.name.toUpperCase().startsWith(activeLetter)) return false;
        if (q) {
          var hay = (it.name + ' ' + it.city + ' ' + it.state + ' ' + it.pin + ' ' + it.district).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + filtered.length + ' of ' + allItems.length + ' verified service areas across 36 States & UTs';
      }

      if (!filtered.length) {
        resultsEl.innerHTML =
          '<div class="empty-state"><h3>No Matching Service Area Found</h3><p>Try clearing filters or enquire directly via Call or WhatsApp to check nearby spa coverage.</p></div>';
        if (paginationEl) paginationEl.innerHTML = '';
        return;
      }

      var totalPages = Math.ceil(filtered.length / PAGE_SIZE);
      if (currentPage > totalPages) currentPage = totalPages;
      var slice = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

      resultsEl.innerHTML = slice.map(function (it) {
        var pinBadge = it.pin
          ? '<span class="pin-pill">PIN ' + esc(it.pin) + '</span>'
          : '<span class="pin-pill">PIN Verification Pending</span>';
        return (
          '<article class="area-card">' +
            '<div class="area-card__meta">' +
              '<span style="font-size:0.8rem;font-weight:700;color:var(--text-secondary);">' + esc(it.state) + '</span>' +
              pinBadge +
            '</div>' +
            '<h3 class="card-title">' + esc(it.name) + '</h3>' +
            '<p class="card-text">Enquire for Aroma, Swedish, Deep Tissue &amp; Body Care options near ' + esc(it.name) + ' (' + esc(it.city) + ').</p>' +
            '<a class="area-card__link" href="' + esc(it.url) + '">Explore Area &rarr;</a>' +
          '</article>'
        );
      }).join('');

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.innerHTML = '';
        } else {
          var btns = '';
          var startP = Math.max(1, currentPage - 3);
          var endP = Math.min(totalPages, startP + 6);
          if (currentPage > 1) {
            btns += '<button type="button" class="page-btn" data-page="' + (currentPage - 1) + '">Prev</button>';
          }
          for (var p = startP; p <= endP; p++) {
            btns += '<button type="button" class="page-btn' + (p === currentPage ? ' is-active' : '') + '" data-page="' + p + '">' + p + '</button>';
          }
          if (currentPage < totalPages) {
            btns += '<button type="button" class="page-btn" data-page="' + (currentPage + 1) + '">Next</button>';
          }
          paginationEl.innerHTML = btns;
          paginationEl.querySelectorAll('.page-btn').forEach(function (b) {
            b.addEventListener('click', function () {
              currentPage = parseInt(b.getAttribute('data-page'), 10);
              applyFilters(false);
              root.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          });
        }
      }
    }

    fetch('/assets/data/directory-index.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        allItems = data;
        if (stateSelect) {
          var states = Array.from(new Set(allItems.map(function (i) { return i.state; }))).sort();
          stateSelect.innerHTML = '<option value="">All 36 States &amp; UTs</option>' +
            states.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
        }
        populateCities('');
        // Apply URL ?pin= or ?q= if navigated from header shortcut without indexing params
        var params = new URLSearchParams(window.location.search);
        if (params.get('q') && searchInput) searchInput.value = params.get('q');
        applyFilters(true);
      })
      .catch(function () {
        if (countEl) countEl.textContent = 'Browse verified state & city links below.';
      });

    if (searchInput) searchInput.addEventListener('input', function () { applyFilters(true); });
    if (stateSelect) stateSelect.addEventListener('change', function () {
      populateCities(stateSelect.value);
      applyFilters(true);
    });
    if (citySelect) citySelect.addEventListener('change', function () { applyFilters(true); });

    alphaBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var letter = btn.getAttribute('data-letter') || '';
        activeLetter = activeLetter === letter ? '' : letter;
        alphaBtns.forEach(function (b) {
          b.classList.toggle('is-active', (b.getAttribute('data-letter') || '') === activeLetter && activeLetter !== '');
        });
        applyFilters(true);
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        if (stateSelect) stateSelect.value = '';
        activeLetter = '';
        alphaBtns.forEach(function (b) { b.classList.remove('is-active'); });
        populateCities('');
        applyFilters(true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Scroll-Reveal Observer
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    els.forEach(function (el) {
      var d = el.getAttribute('data-reveal-delay');
      if (d) el.style.setProperty('--reveal-delay', d + 'ms');
      obs.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  hydrateCommon();
  updateHeaderMetrics();
  initFaqAccordions();
  initGalleryLightbox();
  initReviewsCarousel();
  initDirectorySearch();
  initScrollReveals();

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateHeaderMetrics();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    updateHeaderMetrics();
    if (window.innerWidth >= 1080) closeMobileMenu(false);
  }, { passive: true });
})();
