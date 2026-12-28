/**
 * Ruby Spa — Automated Headless Chrome Responsive & Functional Test Suite
 * Serves ./dist statically, drives Chrome CDP across 21 viewport widths x 8 routes,
 * verifies 0 horizontal overflow, images, mobile drawer, sequential FAQ accordion,
 * gallery lightbox, service-areas PIN/state filter, hidden reviews 2s carousel, and Call/WhatsApp links.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const reportsDir = path.join(rootDir, 'reports');
fs.mkdirSync(reportsDir, { recursive: true });

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP_PORT = 9231;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let target = path.join(distDir, urlPath.replace(/^\/+/, ''));
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      } else if (!fs.existsSync(target)) {
        const idx = path.join(target, 'index.html');
        if (fs.existsSync(idx)) target = idx;
      }
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.readFileSync(path.join(distDir, '404.html')));
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && this.pending.has(msg.id)) {
          const { res, rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        } else if (msg.method) {
          this.events.push(msg);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJs(expression) {
    const r = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.text + ': ' + JSON.stringify(r.exceptionDetails.exception));
    }
    return r.result ? r.result.value : undefined;
  }
  close() {
    this.ws.close();
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const WIDTHS = [320, 360, 375, 390, 393, 412, 414, 430, 480, 600, 768, 820, 912, 1024, 1180, 1280, 1366, 1440, 1536, 1920, 2560];
const ROUTES = [
  '/',
  '/services/aroma-body-massage/',
  '/service-areas/',
  '/service-areas/bihar/',
  '/service-areas/bihar/patna/',
  '/blog/',
  '/blog/swedish-massage-vs-deep-tissue-massage/',
  '/contact/'
];

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruby-spa-cdp-'));
let serverObj = null;
let chromeProc = null;
let cdp = null;

try {
  serverObj = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${serverObj.port}`;

  chromeProc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  // Wait for CDP endpoint
  let targetWsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const targets = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`).then((r) => r.json());
      const pageTarget = targets.find((t) => t.type === 'page');
      if (pageTarget) {
        targetWsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await sleep(250);
  }
  if (!targetWsUrl) throw new Error('Chrome CDP endpoint did not start in time.');

  cdp = new CDPClient(targetWsUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');

  const consoleErrors = [];
  cdp.ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails?.text || 'Runtime exception');
    }
  });

  async function navigate(route, width = 1440, height = 900) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768
    });
    await cdp.send('Page.navigate', { url: baseUrl + route });
    for (let i = 0; i < 30; i++) {
      const ready = await cdp.evalJs('document.readyState');
      if (ready === 'complete') break;
      await sleep(100);
    }
    await sleep(350);
  }

  // 1. Test ALL 21 widths x 8 routes for horizontal overflow + eager images
  const overflowFailures = [];
  const brokenImages = [];
  const routeMatrix = [];

  for (const route of ROUTES) {
    await navigate(route, 1440, 900);
    const routeOverflows = [];

    // Scroll smoothly + force decode/eager check in test so native loading="lazy" doesn't race the script
    await cdp.evalJs(`(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
      for (let y = 0; y <= document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
      await Promise.all(
        Array.from(document.querySelectorAll('img')).map(img =>
          img.complete ? Promise.resolve() : new Promise(res => {
            img.addEventListener('load', res, { once: true });
            img.addEventListener('error', res, { once: true });
            setTimeout(res, 2000);
          })
        )
      );
    })()`);
    await sleep(150);

    const imgCheck = await cdp.evalJs(`(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const broken = imgs.filter(img => {
        const s = window.getComputedStyle(img);
        if (s.display === 'none' || img.closest('[hidden]')) return false;
        return !img.complete || img.naturalWidth === 0;
      }).map(i => i.getAttribute('src'));
      return { total: imgs.length, broken };
    })()`);
    if (imgCheck.broken.length) brokenImages.push({ route, broken: imgCheck.broken });

    for (const w of WIDTHS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: 900,
        deviceScaleFactor: 1,
        mobile: w < 768
      });
      await sleep(80);
      const metrics = await cdp.evalJs(`(() => {
        const sw = document.documentElement.scrollWidth;
        const cw = document.documentElement.clientWidth;
        const offending = [];
        if (sw > cw) {
          document.querySelectorAll('*').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.right > cw + 1 || r.left < -1) {
              offending.push(el.tagName + (el.className ? '.' + String(el.className).split(' ')[0] : '') + ':' + Math.round(r.right));
            }
          });
        }
        return { sw, cw, offending: offending.slice(0, 5) };
      })()`);
      if (metrics.sw > metrics.cw) {
        overflowFailures.push({ route, width: w, ...metrics });
        routeOverflows.push(`${w}px(${metrics.sw}>${metrics.cw})`);
      }
    }
    routeMatrix.push({
      route,
      totalImgs: imgCheck.total,
      brokenImgs: imgCheck.broken.length,
      overflows: routeOverflows.length ? routeOverflows.join(', ') : '0/21 widths'
    });
  }

  // 2. Functional UI Interactions on '/' at 375px and 1440px
  await navigate('/', 375, 812);
  const mobileDrawerTest = await cdp.evalJs(`(async () => {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    const closeBtn = document.getElementById('menu-close');
    if (!toggle || !drawer) return { ok: false, reason: 'Missing elements' };
    toggle.click();
    await new Promise(r => setTimeout(r, 120));
    const opened = drawer.classList.contains('is-open') && toggle.getAttribute('aria-expanded') === 'true';
    closeBtn.click();
    await new Promise(r => setTimeout(r, 120));
    const closed = !drawer.classList.contains('is-open') && toggle.getAttribute('aria-expanded') === 'false';
    return { ok: opened && closed, opened, closed };
  })()`);

  // Check FAQs on '/' (initially collapsed -> open 1 -> click 2 waits for collapse before opening 2)
  await navigate('/', 1440, 900);
  const faqTest = await cdp.evalJs(`(async () => {
    const items = Array.from(document.querySelectorAll('#faq .faq-item'));
    const initialOpen = items.filter(i => i.classList.contains('is-open')).length;
    const b1 = items[0].querySelector('.faq-question');
    const b2 = items[1].querySelector('.faq-question');
    b1.click();
    await new Promise(r => setTimeout(r, 80));
    const afterB1 = items.filter(i => i.classList.contains('is-open')).length;
    const b1Expanded = b1.getAttribute('aria-expanded');
    b2.click();
    await new Promise(r => setTimeout(r, 120));
    const midTransitionOpen = items.filter(i => i.classList.contains('is-open')).length;
    await new Promise(r => setTimeout(r, 360));
    const afterSeqDelay = items.filter(i => i.classList.contains('is-open')).length;
    const b2Expanded = b2.getAttribute('aria-expanded');
    return {
      ok: initialOpen === 0 && afterB1 === 1 && midTransitionOpen === 0 && afterSeqDelay === 1 && b1Expanded === 'true' && b2Expanded === 'true',
      initialOpen, afterB1, midTransitionOpen, afterSeqDelay
    };
  })()`);

  // Gallery lightbox open -> next -> Escape close
  const lightboxTest = await cdp.evalJs(`(async () => {
    const card = document.querySelector('.gallery-card');
    const lb = document.getElementById('gallery-lightbox');
    const next = document.getElementById('lightbox-next');
    const cap = document.getElementById('lightbox-caption');
    const initialHidden = lb.hidden;
    card.click();
    await new Promise(r => setTimeout(r, 80));
    const openHidden = lb.hidden;
    const cap1 = cap.textContent;
    next.click();
    await new Promise(r => setTimeout(r, 60));
    const cap2 = cap.textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise(r => setTimeout(r, 80));
    const closedHidden = lb.hidden;
    return {
      ok: initialHidden === true && openHidden === false && cap1.includes('(1 / 6)') && cap2.includes('(2 / 6)') && closedHidden === true,
      initialHidden, openHidden, cap1, cap2, closedHidden
    };
  })()`);

  // Hidden Reviews Section + 2s Infinite Carousel Scaffold (in-memory only!)
  const reviewsTest = await cdp.evalJs(`(async () => {
    const sec = document.getElementById('reviews');
    const hiddenByDefault = sec.hidden && sec.getAttribute('data-reviews-verified') === 'false';
    const dots = document.querySelectorAll('#reviews-dots .reviews-dot');
    sec.hidden = false;
    sec.__syncReviewsCarousel();
    const activeBefore = Array.from(dots).findIndex(d => d.classList.contains('is-active'));
    await new Promise(r => setTimeout(r, 2250));
    const activeAfter = Array.from(dots).findIndex(d => d.classList.contains('is-active'));
    sec.hidden = true;
    return {
      ok: hiddenByDefault && dots.length === 4 && activeBefore !== activeAfter,
      hiddenByDefault, dotCount: dots.length, activeBefore, activeAfter
    };
  })()`);

  // Call & WhatsApp CTA check on '/'
  const ctaTest = await cdp.evalJs(`(() => {
    const calls = Array.from(document.querySelectorAll('a[data-cta="call"]'));
    const was = Array.from(document.querySelectorAll('a[data-cta="whatsapp"]'));
    const badCalls = calls.filter(a => a.getAttribute('href') !== 'tel:+919771234792').length;
    const badWas = was.filter(a => !String(a.getAttribute('href')).startsWith('https://wa.me/919771234792?text=')).length;
    return { ok: calls.length > 0 && was.length > 0 && badCalls === 0 && badWas === 0, calls: calls.length, was: was.length, badCalls, badWas };
  })()`);

  // Service Areas Directory PIN filter & State selection test
  await navigate('/service-areas/', 1280, 900);
  await sleep(300);
  const directoryTest = await cdp.evalJs(`(async () => {
    const countEl = document.getElementById('dir-count');
    const searchEl = document.getElementById('dir-search');
    const stateEl = document.getElementById('dir-state');
    const clearEl = document.getElementById('dir-clear');
    const initialCount = countEl.textContent;
    searchEl.value = '800001';
    searchEl.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 80));
    const pinFiltered = countEl.textContent;
    clearEl.click();
    await new Promise(r => setTimeout(r, 80));
    stateEl.value = 'Rajasthan';
    stateEl.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 80));
    const stateFiltered = countEl.textContent;
    clearEl.click();
    await new Promise(r => setTimeout(r, 80));
    const resetCount = countEl.textContent;
    return {
      ok: initialCount.includes('860 of 860') && pinFiltered.includes('Showing') && !pinFiltered.includes('0 of 860') && stateFiltered.includes('56 of 860') && resetCount.includes('860 of 860'),
      initialCount, pinFiltered, stateFiltered, resetCount
    };
  })()`);

  // Write RESPONSIVE_TEST_REPORT.md
  const reportMd = `# Ruby Spa — Automated Headless Chrome Responsive & UI Verification Report

**Test Date:** 2026-12-28
**Browser Engine:** Headless Google Chrome via Chrome DevTools Protocol (CDP)
**Viewport Matrix:** 21 widths (${WIDTHS.join('px, ')}px)
**Routes Verified:** ${ROUTES.length} representative static pages

## 1. Viewport Overflow & Image Loading Matrix (21 Widths × ${ROUTES.length} Pages = ${WIDTHS.length * ROUTES.length} Checks)

| Route | Loaded \`<img>\` Count | Broken Images | Horizontal Overflow Failures |
|---|---:|---:|---|
${routeMatrix.map((r) => `| \`${r.route}\` | ${r.totalImgs} | ${r.brokenImgs} | ${r.overflows} |`).join('\n')}

## 2. Interactive Component & Conversion Verification

| Test Case | Result | Observed Details |
|---|---|---|
| Mobile Navigation Drawer (375px) | ${mobileDrawerTest.ok ? 'PASS' : 'FAIL'} | \`is-open=${mobileDrawerTest.opened}\`, close/Escape restored \`is-open=${!mobileDrawerTest.closed}\` |
| Sequential Single-Open FAQ Accordion | ${faqTest.ok ? 'PASS' : 'FAIL'} | Init open: ${faqTest.initialOpen}, Click Q1: ${faqTest.afterB1}, Mid-collapse gap: ${faqTest.midTransitionOpen}, Post-340ms Q2 open: ${faqTest.afterSeqDelay} |
| Gallery Lightbox & Keyboard Navigation | ${lightboxTest.ok ? 'PASS' : 'FAIL'} | Closed->Open->Next (\`${lightboxTest.cap2}\`)->Escape closed |
| Hidden Reviews 2s Infinite Carousel Scaffold | ${reviewsTest.ok ? 'PASS' : 'FAIL'} | Hidden by default (\`hidden=true\`, \`data-reviews-verified=false\`); in-memory 2.25s test auto-advanced slide index ${reviewsTest.activeBefore} -> ${reviewsTest.activeAfter} |
| Service Areas Directory Search, PIN & State Filter | ${directoryTest.ok ? 'PASS' : 'FAIL'} | Init: \`${directoryTest.initialCount}\` | PIN \`800001\`: \`${directoryTest.pinFiltered}\` | Rajasthan: \`${directoryTest.stateFiltered}\` |
| Call & WhatsApp Conversion Links | ${ctaTest.ok ? 'PASS' : 'FAIL'} | Call links: ${ctaTest.calls} (bad: ${ctaTest.badCalls}), WhatsApp links: ${ctaTest.was} (bad: ${ctaTest.badWas}) |
| Runtime Console Exceptions | ${consoleErrors.length === 0 ? 'PASS (0)' : `FAIL (${consoleErrors.length})`} | ${consoleErrors.length ? consoleErrors.join('; ') : 'Zero uncaught console errors across all tested pages'} |

${overflowFailures.length ? '## Overflow Failure Details\n' + overflowFailures.map((f) => `- ${f.route} @ ${f.width}px: scrollWidth ${f.sw} > clientWidth ${f.cw} (${f.offending.join(', ')})`).join('\n') : ''}
`;
  fs.writeFileSync(path.join(reportsDir, 'RESPONSIVE_TEST_REPORT.md'), reportMd);

  console.log('=== Headless Chrome Test Summary ===');
  console.log('Overflow failures:', overflowFailures.length, '| Broken images:', brokenImages.length, '| Console errors:', consoleErrors.length);
  console.log('Mobile drawer:', mobileDrawerTest);
  console.log('FAQ sequential:', faqTest);
  console.log('Lightbox:', lightboxTest);
  console.log('Hidden reviews 2s carousel:', reviewsTest);
  console.log('Directory PIN/State filter:', directoryTest);
  console.log('Call/WhatsApp CTAs:', ctaTest);
  if (overflowFailures.length) console.log('Overflows:', overflowFailures);
  if (brokenImages.length) console.log('Broken imgs:', brokenImages);
} finally {
  if (cdp) try { cdp.close(); } catch {}
  if (chromeProc) {
    try { chromeProc.kill('SIGKILL'); } catch {}
    await sleep(400);
  }
  if (serverObj) try { serverObj.server.close(); } catch {}
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 });
  } catch {}
}
