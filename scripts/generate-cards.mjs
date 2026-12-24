#!/usr/bin/env node
/**
 * Regenerates the images that links to this site unfurl with, one per page, and
 * the icons made from favicon.svg. Each card is a picture of the page's own
 * poster:
 *
 *   npm run build && npm run cards
 *
 * Uses the Chrome on this machine, or the binary in CHROMIUM_PATH.
 */
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = resolve(ROOT, 'dist') + sep;
const BASE = '/hosniberker/';

/** Leaves the poster at the top of a project's page, and fits it to the card. */
const POSTER = `
  .bar, .body, .next, footer, .words, [data-replay], [data-hint], [data-heard] { display: none !important; }
  .wrap { max-width: none !important; padding-inline: 4rem !important; }
  .scene { gap: 0 !important; height: 630px; align-content: space-between !important; padding-block: 3.75rem 3.25rem !important; }
  .about { display: block !important; }
  h1 { font-size: 3.5rem !important; }
`;

const cards = [
  {
    name: 'home',
    path: '',
    css: `
      .bar, .links, .credit { display: none !important; }
      .foot { padding-bottom: 3.5rem !important; }
      .lede { font-size: 1.75rem !important; }
    `,
    run: (page) =>
      page.evaluate(() => {
        document.querySelector('.lede').textContent = 'Software engineer in New York.';
      }),
  },
  {
    name: 'film',
    path: 'film/',
    css: `
      .bar, .pile, .head, .rolls, footer { display: none !important; }
      .wrap { padding-inline: 3rem !important; max-width: none !important; }
      .table { display: grid; align-items: center; height: 630px; padding-block: 0 !important; }
    `,
    run: async (page) => {
      const box = await page.locator('.neg').nth(3).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
      await page.waitForTimeout(1500);
    },
  },
  // It says the untrue thing first, and then the steering comes on.
  {
    name: 'attention-gated-steering',
    path: 'projects/attention-gated-steering/',
    css: `${POSTER} .control { margin-top: 2.25rem !important; }`,
    run: (page) => page.waitForTimeout(5000),
  },
  { name: 'cnote', path: 'projects/cnote/', css: `${POSTER} h1 { font-size: 15.5rem !important; }` },
  {
    name: 'guitar-trainer',
    path: 'projects/guitar-trainer/',
    css: `${POSTER} .scene { padding-block: 3.25rem 1.75rem !important; } .ask { font-size: 4rem !important; }`,
    run: async (page) => {
      // the fourth fret of the A string, where the note is
      const board = await page.locator('[data-board]').boundingBox();
      await page.evaluate(() => document.querySelector('[data-hint]').click());
      const mark = await page.locator('[data-target]').boundingBox();
      await page.mouse.click(mark.x + mark.width / 2, mark.y + mark.height / 2);
      await page.mouse.move(board.x + 20, board.y - 40);
      await page.waitForTimeout(900);
    },
  },
  {
    name: 'wisprfree',
    path: 'projects/wisprfree/',
    css: `${POSTER} .result { margin-top: 2.5rem !important; } .caret { animation: none !important; opacity: 1 !important; }`,
    run: (page) => page.waitForTimeout(8000),
  },
];

const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = resolve(DIST, decodeURIComponent(pathname).replace(BASE, './'));
  try {
    if (!(file + sep).startsWith(DIST)) throw new Error('outside dist');
    const path = extname(file) ? file : join(file, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(await readFile(path));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }
);
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // nothing leaves this machine while the pictures are taken
  await page.route((url) => url.origin !== origin, (route) => route.abort());
  for (const { name, path, css, run } of cards) {
    await page.goto(origin + BASE + path, { waitUntil: 'load' });
    await page.addStyleTag({ content: css });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3500);
    await run?.(page);
    await page.screenshot({ path: join(ROOT, `public/cards/${name}.jpg`), type: 'jpeg', quality: 88 });
    console.log(`public/cards/${name}.jpg`);
  }

  const icon = await readFile(join(ROOT, 'public/favicon.svg'), 'utf8');
  const draw = async (svg, size) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px}</style>${svg}`);
    return page.screenshot({ omitBackground: true });
  };

  // iOS rounds the corners itself, so this one is square.
  await writeFile(join(ROOT, 'public/apple-touch-icon.png'), await draw(icon.replace(/ rx="\d+"/, ''), 180));
  console.log('public/apple-touch-icon.png');

  // For browsers that don't take an SVG: an .ico is a short header and a PNG.
  const png = await draw(icon, 32);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // an icon
  header.writeUInt16LE(1, 4); // with one image
  header.writeUInt8(32, 6);
  header.writeUInt8(32, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  await writeFile(join(ROOT, 'public/favicon.ico'), Buffer.concat([header, png]));
  console.log('public/favicon.ico');
} finally {
  await browser.close();
  server.close();
}
