import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../photos/*.{jpg,jpeg,png,webp,avif}',
  { eager: true }
);

export function labelFrom(path: string): string {
  const name = path.split('/').pop()!.replace(/\.\w+$/, '');
  const cleaned = name.replace(/^placeholder-/, '').replace(/^\d+[-_]?/, '');
  return cleaned.replace(/[-_]+/g, ' ').trim() || 'untitled';
}

export const photos = await Promise.all(
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(async ([path, mod], index) => {
      const thumb = await getImage({
        src: mod.default,
        widths: [280, 420, 560],
        format: 'webp',
      });
      const full = await getImage({ src: mod.default, width: 1600, format: 'webp' });
      return { label: labelFrom(path), thumb, full, index };
    })
);

export type Photo = (typeof photos)[number];
