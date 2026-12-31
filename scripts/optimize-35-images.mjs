/**
 * Batch-converts all entries in data/replace-35-manifest.json into full + responsive WebP files
 * using headless Chrome's native WebP encoder with subject-safe top-biased cover cropping.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const uploadDir = 'C:/Users/DELL/.gemini/antigravity/brain/8e0d1862-a331-4120-9467-022e55418493/.user_uploaded';
const outDir = path.join(rootDir, 'assets', 'images');
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'replace-35-manifest.json'), 'utf8'));
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP_PORT = 9235;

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
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruby-35-opt-'));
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
    const it = manifest[idx];
    const srcPath = it ? path.join(uploadDir, it.src) : '';
    if (!it || !fs.existsSync(srcPath)) {
      res.writeHead(404);
      res.end('Not found: ' + srcPath);
      return;
    }
    const ext = path.extname(srcPath).toLowerCase();
    const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/webp';
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(srcPath).pipe(res);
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

  for (let i = 0; i < manifest.length; i++) {
    const it = manifest[i];
    const specs = [{ suffix: '', w: it.w, h: it.h, q: 0.86 }];
    for (const sw of it.sizes) {
      specs.push({
        suffix: `-${sw}w`,
        w: sw,
        h: Math.round((sw * it.h) / it.w),
        q: sw <= 480 ? 0.82 : 0.84
      });
    }
    const focalY = it.focalY ?? 0.16;
    const encoded = await cdp.evalJs(`(async () => {
      const img = new Image();
      img.src = '/img?i=${i}';
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Load fail ${i}')); });
      const sw = img.naturalWidth, sh = img.naturalHeight;
      const specs = ${JSON.stringify(specs)};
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
          sy = Math.max(0, (sh - ch) * ${focalY});
        }
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, sp.w, sp.h);
        out[sp.suffix] = c.toDataURL('image/webp', sp.q).split(',')[1];
      }
      return { sw, sh, out };
    })()`);

    for (const sp of specs) {
      const fileOut = path.join(outDir, `${it.dest}${sp.suffix}.webp`);
      fs.writeFileSync(fileOut, Buffer.from(encoded.out[sp.suffix], 'base64'));
    }
    const kb = Math.round(fs.statSync(path.join(outDir, `${it.dest}.webp`)).size / 1024);
    console.log(`[${String(i + 1).padStart(2, '0')}/${manifest.length}] ${it.dest}.webp (${encoded.sw}x${encoded.sh} -> ${it.w}x${it.h}, ${kb} KB)`);
  }
} finally {
  if (cdp) try { cdp.close(); } catch {}
  if (chromeProc) { try { chromeProc.kill('SIGKILL'); } catch {} await sleep(350); }
  if (server) try { server.close(); } catch {}
  try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }); } catch {}
}
