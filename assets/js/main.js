/**
 * Ruby Spa — Interactive Static Website Script
 * Handles accessible mobile drawer, active scrollspy, sequential single-open FAQ accordion,
 * Vanilla JS Gallery Lightbox with touch swipe, hidden Reviews infinite carousel scaffold,
 * dynamic current year, WhatsApp URL hydration, and one-time scroll reveals.
 */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js-enabled');

  var config = window.RUBY_SPA_CONFIG || {
    phoneE164: '+919771234792',
    whatsappNumber: '919771234792',
    messages: {
      general:
        'Hello Ruby Spa, I would like to enquire about spa services and appointment availability near my location.',
      nearestSpa:
        'Hello Ruby Spa, I would like to find the nearest available spa. Please assist me with location and appointment details.'
    },
    buildWhatsAppUrl: function (msg) {
      return 'https://wa.me/919771234792?text=' + encodeURIComponent(msg);
    },
    buildServiceMessage: function (name, detail) {
      return (
        'Hello Ruby Spa, I am interested in ' +
        name +
        (detail ? ' (' + detail + ')' : '') +
        '. Please share appointment availability and the nearest spa location.'
      );
    }
  };

  /* ------------------------------------------------------------------------
     1. Hydrate Centralized Call / WhatsApp Links & Current Year
     ------------------------------------------------------------------------ */
  function hydrateLinksAndYear() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    document.querySelectorAll('[data-cta="call"]').forEach(function (el) {
      el.setAttribute('href', 'tel:' + config.phoneE164);
    });

    document.querySelectorAll('[data-cta="whatsapp"]').forEach(function (el) {
      var mode = el.getAttribute('data-wa-mode') || 'general';
      var serviceName = el.getAttribute('data-service-name');
      var serviceDetail = el.getAttribute('data-service-detail');
      var msg = config.messages.general;

      if (mode === 'nearest') {
        msg = config.messages.nearestSpa;
      } else if (mode === 'service' && serviceName) {
        msg = config.buildServiceMessage(serviceName, serviceDetail);
      }

      el.setAttribute('href', config.buildWhatsAppUrl(msg));
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header State & Dynamic Scroll Offset
     ------------------------------------------------------------------------ */
  var headerEl = document.querySelector('.site-header');

  function updateHeaderMetrics() {
    if (!headerEl) return;
    var offset = headerEl.offsetHeight + 18;
    docEl.style.setProperty('--header-offset', offset + 'px');
    headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById('menu-toggle');
  var menuClose = document.getElementById('menu-close');
  var drawer = document.getElementById('mobile-nav-drawer');
  var backdrop = document.getElementById('mobile-nav-backdrop');
  var mobileLinks = document.querySelectorAll('.mobile-nav__link');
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
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () { closeMobileMenu(false); });
  });

  /* ------------------------------------------------------------------------
     4. Active Navigation Link Scrollspy
     ------------------------------------------------------------------------ */
  var navLinks = document.querySelectorAll('.desktop-nav__link, .mobile-nav__link');
  var trackedSections = [];
  navLinks.forEach(function (link) {
    var href = link.getAttribute('href') || '';
    if (href.startsWith('#')) {
      var target = document.getElementById(href.slice(1));
      if (target && trackedSections.indexOf(target) === -1) {
        trackedSections.push(target);
      }
    }
  });

  function updateActiveNav() {
    var scrollPos = window.scrollY + (headerEl ? headerEl.offsetHeight + 48 : 130);
    var currentId = 'home';

    for (var i = 0; i < trackedSections.length; i++) {
      var sec = trackedSections[i];
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  /* ------------------------------------------------------------------------
     5. Sequential Single-Open FAQ Accordion (All Initially Collapsed)
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
    if (!faqItems.length) return;

    var activeItem = null;
    var transitionTimer = null;
    var clickToken = 0;
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var collapseDelay = prefersReduced ? 0 : 340;

    // Ensure all FAQs start collapsed
    faqItems.forEach(function (item) {
      item.classList.remove('is-open');
      var btn = item.querySelector('.faq-question');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });

    function setItemOpen(item, open) {
      var btn = item.querySelector('.faq-question');
      item.classList.toggle('is-open', open);
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    faqItems.forEach(function (item) {
      var btn = item.querySelector('.faq-question');
      if (!btn) return;

      btn.addEventListener('click', function () {
        clickToken += 1;
        var myToken = clickToken;
        if (transitionTimer) {
          clearTimeout(transitionTimer);
          transitionTimer = null;
        }

        var isSelfOpen = activeItem === item && item.classList.contains('is-open');

        // Clicking an already opened item closes it smoothly
        if (isSelfOpen) {
          setItemOpen(item, false);
          activeItem = null;
          return;
        }

        // Collapse any other open item first before expanding the new one
        var openItems = faqItems.filter(function (el) {
          return el !== item && el.classList.contains('is-open');
        });

        if (openItems.length > 0) {
          openItems.forEach(function (el) {
            setItemOpen(el, false);
          });
          activeItem = null;
          transitionTimer = setTimeout(function () {
            if (myToken !== clickToken) return;
            setItemOpen(item, true);
            activeItem = item;
            transitionTimer = null;
          }, collapseDelay);
        } else {
          setItemOpen(item, true);
          activeItem = item;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Vanilla JS Spa Wellness Gallery Lightbox (With Keyboard & Touch Swipe)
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
      var src = card.getAttribute('data-full-src') || '';
      var alt = card.getAttribute('data-full-alt') || '';
      imgEl.src = src;
      imgEl.alt = alt;
      captionEl.textContent = alt + ' (' + (currentIndex + 1) + ' / ' + cards.length + ')';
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
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    cards.forEach(function (card, idx) {
      card.addEventListener('click', function () {
        openLightbox(idx, card);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdropEl) backdropEl.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { renderSlide(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderSlide(currentIndex + 1); });

    if (stageEl) {
      stageEl.addEventListener('touchstart', function (e) {
        if (e.changedTouches && e.changedTouches[0]) {
          touchStartX = e.changedTouches[0].clientX;
        }
      }, { passive: true });

      stageEl.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          if (deltaX < 0) renderSlide(currentIndex + 1);
          else renderSlide(currentIndex - 1);
        }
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
     7. Google Reviews Infinite 2s Autoplay Carousel (Hidden Until Verified)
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

    // Clone edge cards for seamless infinite loop
    baseCards.forEach(function (card) {
      var cloneAfter = card.cloneNode(true);
      cloneAfter.setAttribute('aria-hidden', 'true');
      track.appendChild(cloneAfter);
    });
    for (var i = totalReal - 1; i >= 0; i--) {
      var cloneBefore = baseCards[i].cloneNode(true);
      cloneBefore.setAttribute('aria-hidden', 'true');
      track.insertBefore(cloneBefore, track.firstChild);
    }

    var index = totalReal; // start at first real card
    var isPaused = false;
    var timer = null;
    var touchStartX = 0;
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (var d = 0; d < totalReal; d++) {
        (function (dotIdx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'reviews-dot' + (dotIdx === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Go to review ' + (dotIdx + 1));
          dot.addEventListener('click', function () {
            moveTo(totalReal + dotIdx, true);
          });
          dotsWrap.appendChild(dot);
        })(d);
      }
    }

    function getStepPx() {
      var first = track.children[0];
      if (!first) return 0;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || '20') || 20;
      return first.getBoundingClientRect().width + gap;
    }

    function updateDots() {
      if (!dotsWrap) return;
      var realIdx = ((index - totalReal) % totalReal + totalReal) % totalReal;
      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        dot.classList.toggle('is-active', i === realIdx);
      });
    }

    function applyTransform(animate) {
      var step = getStepPx();
      if (!step) return;
      track.style.transition = animate && !prefersReduced
        ? 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      track.style.transform = 'translate3d(' + (-index * step) + 'px, 0, 0)';
      updateDots();
    }

    function moveTo(nextIdx, animate) {
      index = nextIdx;
      applyTransform(animate);
    }

    track.addEventListener('transitionend', function () {
      if (index >= totalReal * 2) {
        index = index - totalReal;
        applyTransform(false);
      } else if (index < totalReal) {
        index = index + totalReal;
        applyTransform(false);
      }
    });

    function startAutoplay() {
      if (timer) clearInterval(timer);
      if (prefersReduced || isPaused || section.hidden) return;
      timer = setInterval(function () {
        moveTo(index + 1, true);
      }, 2000);
    }

    function stopAutoplay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { moveTo(index - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { moveTo(index + 1, true); });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        toggleBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
        toggleBtn.setAttribute('aria-label', isPaused ? 'Play review carousel' : 'Pause review carousel');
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
        var deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 36) {
          if (deltaX < 0) moveTo(index + 1, true);
          else moveTo(index - 1, true);
        }
      }
      startAutoplay();
    }, { passive: true });

    // Expose re-sync helper when verified reviews are enabled
    section.__syncReviewsCarousel = function () {
      applyTransform(false);
      startAutoplay();
    };

    applyTransform(false);
    startAutoplay();

    window.addEventListener('resize', function () {
      applyTransform(false);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     8. One-Time Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach(function (el) {
      var delay = el.getAttribute('data-reveal-delay');
      if (delay) {
        el.style.setProperty('--reveal-delay', delay + 'ms');
      }
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  hydrateLinksAndYear();
  updateHeaderMetrics();
  updateActiveNav();
  initFaqAccordion();
  initGalleryLightbox();
  initReviewsCarousel();
  initScrollReveals();

  var scrollTicking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(function () {
          updateHeaderMetrics();
          updateActiveNav();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    function () {
      updateHeaderMetrics();
      if (window.innerWidth >= 1024) {
        closeMobileMenu(false);
      }
    },
    { passive: true }
  );
})();
