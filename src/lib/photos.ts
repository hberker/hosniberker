import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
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

/** "03-rocky-ridge" and "rocky-ridge" both read "Rocky ridge". */
function readable(file: string): string {
  const text = file.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
  return text ? text[0].toUpperCase() + text.slice(1) : 'Untitled';
}

const byFolder = new Map<string, [string, ImageMetadata][]>();
for (const path of Object.keys(files).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  const [folder, file] = path.split('/').slice(-2);
  const list = byFolder.get(folder) ?? byFolder.set(folder, []).get(folder)!;
  list.push([file.replace(/\.\w+$/, ''), files[path].default]);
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
  frames: byFolder.get(roll.folder)!.map(([file, image], i) => {
    const name = readable(file);
    return {
      index: index++,
      number: i + 1,
      image,
      name,
      alt: alts[file] ?? name,
      portrait: image.height > image.width,
    };
  }),
}));

export const frames: Frame[] = rolls.flatMap((r) => r.frames);

/** The file the viewer shows. Prints link to it too, for when there is no script. */
export const fullSize = ({ image }: Frame) =>
  getImage({
    src: image,
    format: 'webp',
    quality: 80,
    widths: [1200, 2000].filter((w) => w <= image.width),
  });
