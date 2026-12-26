/** What the picture scripts share: the built site on a local port, and a browser. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = resolve(ROOT, 'dist') + sep;
const BASE = '/hosniberker/';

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

/** Uses the Chrome on this machine, or the binary in CHROMIUM_PATH. */
export async function open(options) {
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
  const page = await browser.newPage(options);
  // nothing leaves this machine while the pictures are taken
  await page.route((url) => url.origin !== origin, (route) => route.abort());
  return {
    page,
    visit: (path) => page.goto(origin + BASE + path, { waitUntil: 'load' }),
    close: async () => {
      await browser.close();
      server.close();
    },
  };
}
