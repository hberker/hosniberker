#!/usr/bin/env node
/**
 * Regenerates public/og.png (the social-share card) by rendering an HTML
 * template in headless Chromium. Run after changing name/role/branding:
 *   node scripts/generate-og.mjs
 * Requires Chrome, or set CHROMIUM_PATH to a Chromium/Chrome binary.
 */
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/data/site.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FONT_ROOT = resolve(ROOT, 'node_modules/@fontsource-variable') + sep;
const esc = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Inter Variable';src:url('/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2') format('woff2-variations');font-weight:100 900}
@font-face{font-family:'Geist Mono Variable';src:url('/node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2') format('woff2-variations');font-weight:100 900}
@font-face{font-family:'Space Grotesk Variable';src:url('/node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2') format('woff2-variations');font-weight:300 700}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#09090b;font-family:'Inter Variable',sans-serif;
  display:flex;flex-direction:column;position:relative;overflow:hidden}
.hero{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 96px}
h1{font-family:'Space Grotesk Variable',sans-serif;font-size:88px;font-weight:640;letter-spacing:-0.035em;color:#e4e4e7;line-height:1.02}
.role{margin-top:26px;font-family:'Space Grotesk Variable',sans-serif;font-size:32px;color:#a1a1aa;font-weight:480}
.film-band{
  --pp:60px;--ph:30px;--py:14px;
  --hole:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 16' preserveAspectRatio='none'%3E%3Crect x='9.6' y='0' width='12.8' height='16' rx='3' fill='%23000'/%3E%3C/svg%3E");
  width:1200px;height:120px;flex-shrink:0;
  display:flex;align-items:center;padding:0 96px calc(var(--py) + var(--ph));
  background:linear-gradient(#241710,#1c120c);
  box-shadow:inset 0 1px 0 rgb(255 228 200 / 0.09);
  -webkit-mask-image:linear-gradient(#000,#000),var(--hole);
  -webkit-mask-position:0 0,left 0 bottom var(--py);
  -webkit-mask-size:100% 100%,var(--pp) var(--ph);
  -webkit-mask-repeat:no-repeat,repeat-x;
  -webkit-mask-composite:xor;
  mask-image:linear-gradient(#000,#000),var(--hole);
  mask-position:0 0,left 0 bottom var(--py);
  mask-size:100% 100%,var(--pp) var(--ph);
  mask-repeat:no-repeat,repeat-x;
  mask-composite:exclude;
}
.edge{display:inline-flex;align-items:center;gap:0.4em;
  font-family:'Geist Mono Variable',monospace;font-size:20px;line-height:1;
  letter-spacing:0.18em;text-transform:uppercase;color:#cf9254}
.edge::before{content:'';display:inline-block;width:0.5em;height:0.5em;
  background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}
</style></head><body>
<div class="hero">
  <h1>${esc(site.name)}</h1>
  <p class="role">${esc(site.role)} · ${esc(site.location)}</p>
</div>
<div class="film-band">
  <span class="edge">hberker.github.io/hosniberker</span>
</div>
</body></html>`;

// tiny static server so Chromium can load the woff2 files
const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url || '/', 'http://127.0.0.1');
    if (pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(html);
    }
    const rel = decodeURIComponent(pathname).replace(/^\/+/, '');
    const filePath = resolve(ROOT, rel);
    if (!filePath.startsWith(FONT_ROOT)) {
      return res.writeHead(404).end();
    }
    const data = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': extname(filePath) === '.woff2' ? 'font/woff2' : 'application/octet-stream',
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();

let browser;
try {
  browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : { channel: 'chrome' }
  );
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(ROOT, 'public/og.png') });
  console.log('public/og.png regenerated');
} finally {
  await browser?.close();
  server.close();
}
