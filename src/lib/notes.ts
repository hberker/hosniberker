/** Standard tuning, high E first, the way a fretboard is drawn. */
export const STRINGS = [
  { name: 'high E', open: 64, wound: false },
  { name: 'B', open: 59, wound: false },
  { name: 'G', open: 55, wound: false },
  { name: 'D', open: 50, wound: true },
  { name: 'A', open: 45, wound: true },
  { name: 'low E', open: 40, wound: true },
] as const;

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const freqToMidi = (freq: number) => 69 + 12 * Math.log2(freq / 440);
export const noteName = (midi: number) => NAMES[((midi % 12) + 12) % 12];

/** National Park has no sharp sign, so this one is drawn with the same stroke. */
export const SHARP =
  '<svg class="sharp" viewBox="0 0 11 20" aria-hidden="true"><path d="M3.6 3v15M7.4 2v15M1 8.2l9-2.4M1 14.2l9-2.4"/></svg>';

/** Note name as markup: a letter, and a drawn sharp with a spoken name. */
export function noteMarkup(midi: number) {
  const name = noteName(midi);
  if (name.length === 1) return name;
  return `<span class="note">${name[0]}${SHARP}<span class="sr-only"> sharp</span></span>`;
}
