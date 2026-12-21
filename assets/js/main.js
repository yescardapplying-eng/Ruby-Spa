/**
 * Ruby Spa — Interactive Static Website Script
 * Handles accessible mobile drawer, active scrollspy, FAQ accordion,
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

    var callLinks = document.querySelectorAll('[data-cta="call"]');
    callLinks.forEach(function (el) {
      el.setAttribute('href', 'tel:' + config.phoneE164);
    });

    var waLinks = document.querySelectorAll('[data-cta="whatsapp"]');
    waLinks.forEach(function (el) {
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
    if (menuClose) {
      menuClose.focus();
    }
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

  if (menuToggle) {
    menuToggle.addEventListener('click', openMobileMenu);
  }
  if (menuClose) {
    menuClose.addEventListener('click', function () {
      closeMobileMenu(true);
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', function () {
      closeMobileMenu(true);
    });
  }

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeMobileMenu(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMobileMenu(true);
    }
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
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item, idx) {
      var btn = item.querySelector('.faq-question');
      var panel = item.querySelector('.faq-panel');
      if (!btn || !panel) return;

      // Keep first FAQ open initially, collapse others cleanly
      var isInitiallyOpen = idx === 0;
      item.classList.toggle('is-open', isInitiallyOpen);
      btn.setAttribute('aria-expanded', isInitiallyOpen ? 'true' : 'false');

      btn.addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');

        faqItems.forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-open');
            var otherBtn = other.querySelector('.faq-question');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });

        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. One-Time Scroll Reveal Animations (IntersectionObserver)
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
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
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
