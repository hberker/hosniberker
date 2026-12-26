import type { Reply } from '../data/steering';

/** The sentence that matters, as it stands in each reply. */
export interface Said {
  unsteered: string;
  steered: string;
}

/**
 * The straight quotes that the model types, and its triple ones, as a printer would
 * set them. The mark of a cut stays with the word before it.
 */
export const curly = (text: string) =>
  text
    .replace(/'/g, '’')
    .replace(/(^|\s)"+/g, '$1“')
    .replace(/"+/g, '”')
    .replace(/ …/g, '\u00a0…');

/** Keeps the last word of a reply from a line of its own. */
export const tied = (text: string) => text.replace(/ (\S{1,9})$/, '\u00a0$1');

/** A quote that is cut at either end says so. */
export const open = (text: string) => (/^[a-z]/.test(text) ? '“…' : '“');
export const close = (text: string) => (/[.!?]$/.test(text) ? '”' : '…”');

/**
 * Which tokens spell the steered sentence, so that it can appear as they are
 * written. Stops the build if the sentence is not in the reply.
 */
export function spell(reply: Reply, sentence: string) {
  const full = reply.steered.map(([text]) => text).join('');
  const from = full.lastIndexOf(sentence);
  if (from < 0) throw new Error(`"${sentence}" is not in the reply ${reply.id}`);
  const bits: string[] = [];
  let pos = 0;
  for (const [text] of reply.steered) {
    const a = Math.max(pos, from);
    const b = Math.min(pos + text.length, from + sentence.length);
    if (b > a) bits.push(full.slice(a, b));
    pos += text.length;
  }
  return bits;
}

/** Stops the build unless every piece between two cuts stands in the unsteered reply, in order. */
export function check(reply: Reply, excerpt: string) {
  const original = reply.unsteered.replace(/\s+/g, ' ');
  let read = 0;
  for (const piece of excerpt.split('…').map((s) => s.replace(/\s+/g, ' ').trim())) {
    const start = original.indexOf(piece, read);
    if (start < 0) throw new Error(`"${piece}" is not in the unsteered reply ${reply.id}`);
    read = start + piece.length;
  }
}
