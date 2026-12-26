/**
 * Pitch detection and the plucked-string synth from Fretboard Trainer
 * (github.com/hberker/guitar-app, pitch.js and synth.js), typed and trimmed.
 */

const MIN_RMS = 0.008; // quieter than this is room noise
const CLARITY_MIN = 0.5; // how high the peak has to stand, against lag zero
export const FRAME = 2048;

export interface Reading {
  freq: number;
  /** autocorrelation by lag, for drawing */
  curve: Float32Array;
  /** lag of the winning peak, with the fraction from the parabola */
  lag: number;
}

export function detectPitch(input: Float32Array, sampleRate: number): Reading | null {
  let buf = input;
  let size = buf.length;

  let rms = 0;
  for (let i = 0; i < size; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / size);
  if (rms < MIN_RMS) return null;

  // Trim the edges to where the signal crosses low, which sharpens the peak.
  const edge = 0.2;
  let from = 0;
  let to = size - 1;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buf[i]) < edge) {
      from = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buf[size - i]) < edge) {
      to = size - i;
      break;
    }
  }
  buf = buf.slice(from, to);
  size = buf.length;
  if (size < 128) return null;

  const curve = new Float32Array(size);
  for (let lag = 0; lag < size; lag++) {
    let sum = 0;
    for (let i = 0; i < size - lag; i++) sum += buf[i] * buf[i + lag];
    curve[lag] = sum;
  }

  // Walk down off the peak at lag zero, then take the highest one after it.
  let d = 0;
  while (d + 1 < size && curve[d] > curve[d + 1]) d++;
  let max = -1;
  let at = -1;
  for (let i = d; i < size; i++) {
    if (curve[i] > max) [max, at] = [curve[i], i];
  }
  if (at <= 0 || curve[0] === 0 || max / curve[0] < CLARITY_MIN) return null;

  // Fit a parabola through the peak and its neighbours for the fraction.
  const [x1, x2, x3] = [curve[at - 1], curve[at], curve[at + 1] || curve[at]];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  const lag = a ? at - b / (2 * a) : at;

  const freq = sampleRate / lag;
  if (freq < 60 || freq > 2000) return null;
  return { freq, curve, lag };
}

/** Karplus-Strong: a burst of noise goes round a delay line and is averaged each lap. */
export function pluck(freq: number, seconds: number, sampleRate: number) {
  const n = Math.max(2, Math.round(sampleRate / freq));
  const out = new Float32Array(Math.floor(sampleRate * seconds));
  const ring = new Float32Array(n);
  for (let i = 0; i < n; i++) ring[i] = Math.random() * 2 - 1;
  // Centre the burst. The loop never averages an offset away, and it eats headroom.
  const mean = ring.reduce((a, b) => a + b) / n;
  for (let i = 0; i < n; i++) ring[i] -= mean;
  let at = 0;
  for (let i = 0; i < out.length; i++) {
    const now = ring[at];
    const next = ring[(at + 1) % n];
    out[i] = now;
    ring[at] = 0.996 * 0.5 * (now + next);
    at = (at + 1) % n;
  }
  return out;
}
