/**
 * Ruby Spa — Centralized Static Site Configuration
 * Single source of truth for contact channels, WhatsApp templates, and site URL.
 * Set `productionUrl` (or run `node scripts/configure-domain.mjs <https://subdomain>`)
 * once the final Noor Web subdomain is approved.
 */
(function (global) {
  'use strict';

  var SITE_CONFIG = {
    brandName: 'Ruby Spa',
    productionUrl: '', // Pending approved Noor Web subdomain
    phoneDisplay: '+91 97712 34792',
    phoneE164: '+919771234792',
    whatsappNumber: '919771234792',
    messages: {
      general:
        'Hello Ruby Spa, I would like to enquire about spa services and appointment availability near my location.',
      nearestSpa:
        'Hello Ruby Spa, I would like to find the nearest available spa. Please assist me with location and appointment details.',
      serviceTemplate:
        'Hello Ruby Spa, I am interested in [SERVICE NAME]. Please share appointment availability and the nearest spa location.'
    }
  };

  function buildWhatsAppUrl(message) {
    return (
      'https://wa.me/' +
      SITE_CONFIG.whatsappNumber +
      '?text=' +
      encodeURIComponent(message)
    );
  }

  function buildServiceMessage(serviceName, detail) {
    var base =
      'Hello Ruby Spa, I am interested in ' +
      serviceName +
      (detail ? ' (' + detail + ')' : '') +
      '. Please share appointment availability and the nearest spa location.';
    return base;
  }

  SITE_CONFIG.buildWhatsAppUrl = buildWhatsAppUrl;
  SITE_CONFIG.buildServiceMessage = buildServiceMessage;
  SITE_CONFIG.telUrl = 'tel:' + SITE_CONFIG.phoneE164;

  global.RUBY_SPA_CONFIG = SITE_CONFIG;
})(window);
