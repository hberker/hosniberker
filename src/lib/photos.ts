import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import sharp from 'sharp';
import { alts, rolls as listed } from '../data/film';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../photos/*/*.{jpg,jpeg,png,webp,avif}',
  { eager: true }
);

export interface Frame {
  /** position among all frames, from 0 */
  index: number;
  /** number on its own roll, from 1 */
  number: number;
  image: ImageMetadata;
  /** where the scan is, from the root of the project */
  file: string;
  name: string;
  alt: string;
  portrait: boolean;
}

export interface Roll {
  folder: string;
  place: string;
  when?: string;
  frames: Frame[];
}

/** "01-rocky-ridge" and "rocky-ridge" both read "Rocky ridge". */
function readable(file: string): string {
  const text = file.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
  return text ? text[0].toUpperCase() + text.slice(1) : 'Untitled';
}

const byFolder = new Map<string, string[]>();
for (const path of Object.keys(files).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  const folder = path.split('/').at(-2)!;
  const list = byFolder.get(folder) ?? byFolder.set(folder, []).get(folder)!;
  list.push(path);
}

const order = [
  ...listed.filter((r) => byFolder.has(r.folder)),
  ...[...byFolder.keys()]
    .filter((folder) => !listed.some((r) => r.folder === folder))
    .map((folder) => ({ folder, place: readable(folder), when: undefined })),
];

let index = 0;
export const rolls: Roll[] = order.map((roll) => ({
  ...roll,
  frames: byFolder.get(roll.folder)!.map((path, i) => {
    const image = files[path].default;
    const slug = path.split('/').at(-1)!.replace(/\.\w+$/, '');
    const name = readable(slug);
    return {
      index: index++,
      number: i + 1,
      image,
      file: path.replace('..', 'src'),
      name,
      alt: alts[slug] ?? name,
      portrait: image.height > image.width,
    };
  }),
}));

export const frames: Frame[] = rolls.flatMap((r) => r.frames);

/**
 * How a photograph is encoded, for <Picture>. Anything less smooths the film's
 * grain into blocks, and so does WebP. The prints and the viewer share these
 * files, so a print that is on screen opens at once.
 */
export const develop = (image: ImageMetadata) => ({
  src: image,
  formats: ['avif' as const],
  fallbackFormat: 'jpg' as const,
  quality: 75,
  widths: [800, 1200, 1600, 2000].filter((w) => w <= image.width),
});

/**
 * The copy that lies on the light table. It stands in for the print and for the
 * picture in the viewer until those have loaded.
 */
export const small = ({ image, portrait }: Frame) =>
  getImage({ src: image, width: portrait ? 380 : 560, format: 'webp', quality: 72 });

/**
 * A blurred copy, 48 px wide, that travels in the page and stands in where there
 * is no small one. `file` is a path from the root of the project.
 */
export async function blurred(file: string) {
  const copy = await sharp(file).resize(48).blur(1.5).webp({ lossless: true }).toBuffer();
  return `url(data:image/webp;base64,${copy.toString('base64')})`;
}
