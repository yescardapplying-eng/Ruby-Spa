/**
 * Converts & crops generated blog images into responsive 16:10 WebP sets:
 *   <destSlug>.webp      (1280 x 800)
 *   <destSlug>-768w.webp (768 x 480)
 *   <destSlug>-480w.webp (480 x 300)
 * Uses headless Chrome high-quality Canvas WebP encoder (zero native deps).
 * Reads mapping from data/blog-image-sources.json: [{ srcPath, destName }]
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'assets', 'images');
const mapPath = path.join(rootDir, 'data', 'blog-image-sources.json');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP_PORT = 9233;

const items = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
  }
  connect() {
    return new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && this.pending.has(msg.id)) {
          const p = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) p.rej(new Error(msg.error.message));
          else p.res(msg.result);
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
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + JSON.stringify(r.exceptionDetails.exception));
    return r.result?.value;
  }
  close() { this.ws.close(); }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruby-img-opt-'));
let server = null;
let chromeProc = null;
let cdp = null;

try {
  server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<!doctype html><html><body></body></html>');
      return;
    }
    const idx = parseInt(u.searchParams.get('i') || '-1', 10);
    const item = items[idx];
    if (!item || !fs.existsSync(item.srcPath)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(item.srcPath).toLowerCase();
    const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png';
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(item.srcPath).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  chromeProc = spawn(
    CHROME_PATH,
    ['--headless=new', '--disable-gpu', '--no-first-run', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' }
  );

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const targets = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`).then((r) => r.json());
      const p = targets.find((t) => t.type === 'page');
      if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(200);
  }
  if (!wsUrl) throw new Error('Chrome failed to start');

  cdp = new CDPClient(wsUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
  await sleep(300);

  const targets = [
    { suffix: '', w: 1280, h: 800, q: 0.86 },
    { suffix: '-768w', w: 768, h: 480, q: 0.84 },
    { suffix: '-480w', w: 480, h: 300, q: 0.82 }
  ];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const encoded = await cdp.evalJs(`(async () => {
      const img = new Image();
      img.src = '/img?i=${i}';
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Failed load ${i}')); });
      const sw = img.naturalWidth, sh = img.naturalHeight;
      const specs = ${JSON.stringify(targets)};
      const out = {};
      for (const sp of specs) {
        const c = document.createElement('canvas');
        c.width = sp.w; c.height = sp.h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const targetRatio = sp.w / sp.h;
        const srcRatio = sw / sh;
        let sx = 0, sy = 0, cw = sw, ch = sh;
        if (srcRatio > targetRatio) {
          cw = sh * targetRatio;
          sx = (sw - cw) / 2;
        } else if (srcRatio < targetRatio) {
          ch = sw / targetRatio;
          sy = Math.max(0, (sh - ch) * 0.22); // Preserve upper head/face zone cleanly
        }
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, sp.w, sp.h);
        out[sp.suffix] = c.toDataURL('image/webp', sp.q).split(',')[1];
      }
      return { sw, sh, out };
    })()`);

    for (const sp of targets) {
      const fileOut = path.join(outDir, `${it.destName}${sp.suffix}.webp`);
      fs.writeFileSync(fileOut, Buffer.from(encoded.out[sp.suffix], 'base64'));
    }
    const kb = Math.round(fs.statSync(path.join(outDir, `${it.destName}.webp`)).size / 1024);
    console.log(`[${i + 1}/${items.length}] ${it.destName}.webp (${encoded.sw}x${encoded.sh} -> 1280x800, ${kb} KB)`);
  }
} finally {
  if (cdp) try { cdp.close(); } catch {}
  if (chromeProc) { try { chromeProc.kill('SIGKILL'); } catch {} await sleep(350); }
  if (server) try { server.close(); } catch {}
  try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }); } catch {}
}
