#!/usr/bin/env node
/**
 * Regenerates the still pictures of the two figures that are drawn by the graphics card,
 * for browsers that can't draw them. They are taken from the figures themselves, so the
 * site has to be built before and again after:
 *
 *   npm run build && npm run stills && npm run build
 */
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT, open } from './site.mjs';

const { page, visit, close } = await open({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5 });
try {
  // A canvas forgets what is on it once it has been shown, unless it is told not to.
  await page.addInitScript(() => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return getContext.call(this, type, { ...options, preserveDrawingBuffer: true });
    };
  });
  await visit('');
  await page.evaluate(() => document.fonts.ready);
  for (const name of ['tracer', 'shredder']) {
    await page.locator(`[data-${name}]`).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(4000);
    const png = await page.locator(`[data-${name}]`).evaluate((figure) => {
      const canvas = figure.querySelector('canvas');
      const [outer, inner] = [canvas.getBoundingClientRect(), figure.getBoundingClientRect()];
      const scale = canvas.width / outer.width;
      // The strips reach a little beyond the photo, and above the sun there is nothing but sky.
      // Shredder.astro and Tracer.astro have the same numbers.
      const land = parseFloat(getComputedStyle(figure).getPropertyValue('--land'));
      const [beside, above] = land ? [0, land * 2.5 - inner.height] : [inner.width * 0.03, inner.height * 0.03];
      const still = document.createElement('canvas');
      still.width = Math.round((inner.width + 2 * beside) * scale);
      still.height = Math.round((inner.height + (land ? 1 : 2) * above) * scale);
      still
        .getContext('2d')
        .drawImage(canvas, (outer.left - inner.left + beside) * scale, (outer.top - inner.top + above) * scale);
      return still.toDataURL('image/png').split(',')[1];
    });
    const file = `src/images/${name}.webp`;
    await sharp(Buffer.from(png, 'base64')).webp(name === 'tracer' ? { lossless: true } : { quality: 92 }).toFile(join(ROOT, file));
    console.log(file);
  }
} finally {
  await close();
}
