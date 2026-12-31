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
  /** the name of the folder if the roll is not listed */
  place: string;
  when?: string;
  listed: boolean;
  /** black-and-white film */
  gray: boolean;
  frames: Frame[];
}

/** Frames to a strip of film. A roll with fewer is a short one. */
const STRIP = 5;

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

const isShort = ({ folder }: { folder: string }) => byFolder.get(folder)!.length < STRIP;

// The listed ones first, and the short ones last.
const order = [
  ...listed.filter((r) => byFolder.has(r.folder)).map((r) => ({ ...r, listed: true })),
  ...[...byFolder.keys()]
    .filter((folder) => !listed.some((r) => r.folder === folder))
    .map((folder) => ({ folder, place: readable(folder), when: undefined, listed: false })),
].sort((a, b) => Number(isShort(a)) - Number(isShort(b)));

/** A scan of black-and-white film has next to no color, not even in one small spot. */
async function isGray(file: string) {
  const px = await sharp(file).toColourspace('srgb').removeAlpha().resize(48).raw().toBuffer();
  for (let i = 0; i < px.length; i += 3) {
    const spot = px.subarray(i, i + 3);
    if (Math.max(...spot) - Math.min(...spot) > 40) return false;
  }
  return true;
}

let index = 0;
const developed = order.map((roll) => ({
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

export const rolls: Roll[] = await Promise.all(
  developed.map(async (roll) => ({ ...roll, gray: await isGray(roll.frames[0].file) }))
);

/** What lies together: a full roll by itself, and the short ones side by side. */
export const sets: Roll[][] = [
  ...rolls.filter((r) => !isShort(r)).map((r) => [r]),
  rolls.filter(isShort),
].filter((set) => set.length);

/** "Mount Rainier, summer 2025" */
export const caption = ({ place, when }: Roll) => [place, when].filter(Boolean).join(', ');

/** What a frame of a short roll goes by: its place and date or, unlisted, its own name. */
export const label = (frame: Frame, roll: Roll) => (roll.listed ? caption(roll) : frame.name);

/** Beside a frame's name: "3 of 10, Mount Rainier", but a frame of a short roll isn't counted. */
export const where = (frame: Frame, roll: Roll) => {
  if (!isShort(roll)) return `${frame.number} of ${roll.frames.length}, ${roll.place}`;
  return roll.listed ? caption(roll) : '';
};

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
