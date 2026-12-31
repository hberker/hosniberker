/**
 * C-Note's nine pieces as Web Audio nodes. It loops the start of Für Elise, one of
 * the tunes in the app's songbook, on a single voice like the app's.
 */
import type { PieceId } from '../data/pieces';
import { audio } from './audio';

/** Sixteenths, as MIDI notes. A 0 holds the note before it. */
const TUNE = [
  ...[76, 75],
  ...[76, 75, 76, 71, 74, 72],
  ...[69, 0, 0, 60, 64, 69],
  ...[71, 0, 0, 64, 68, 71],
  ...[72, 0, 0, 64, 76, 75],
  ...[76, 75, 76, 71, 74, 72],
  ...[69, 0, 0, 60, 64, 69],
  ...[71, 0, 0, 64, 72, 71],
  ...[69, 0, 0, 0],
];
const STEP = 0.2;

/** The wave behind each of the three that make a sound, and a gain that evens them out. */
const WAVES = { sine: ['sine', 1], saw: ['sawtooth', 0.76], square: ['square', 0.54] } as const;

/** What the distortion does to a sample: all but the quietest are pushed up against ±1. */
export const distort = (v: number, amount = 1) => {
  const k = 9.8 * amount;
  return ((1 + k) * v) / (1 + k * Math.abs(v));
};

/** How far a note has faded, that many seconds after its start. */
const fade = (age: number) => 0.28 + 0.72 * Math.exp(Math.min(0, 0.07 - age) / 0.11);

export type Synth = ReturnType<typeof synth>;
let playing: { stop(): void } | undefined;

/** Starts playing. One plays at a time, and `stopped` says when this one no longer does. */
export function synth(on: ReadonlySet<PieceId>, stopped: () => void) {
  playing?.stop();
  const { ac, out } = audio();
  const start = ac.currentTime + 0.06;
  const gain = (value = 0) => new GainNode(ac, { gain: value });

  const osc = new OscillatorNode(ac);
  const note = gain();
  const voice = gain();
  osc.connect(note).connect(voice);

  const curve = Float32Array.from({ length: 1025 }, (_, i) => distort(i / 512 - 1));
  const clean = gain();
  const dirty = gain();
  const shaped = gain(1);
  voice.connect(clean).connect(shaped);
  voice.connect(new WaveShaperNode(ac, { curve, oversample: '4x' })).connect(dirty).connect(shaped);

  const low = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 20000, Q: 3 });
  const high = new BiquadFilterNode(ac, { type: 'highpass', frequency: 10, Q: 1 });
  const body = gain(1);
  shaped.connect(low).connect(high).connect(body);

  // Chorus: two copies whose delay drifts, so they are never quite in tune.
  const wide = gain();
  const voices = gain(1);
  body.connect(voices);
  wide.connect(voices);
  const drift = [
    [0.017, 0.7, -0.7],
    [0.025, 0.93, 0.7],
  ].map(([delayTime, frequency, pan]) => {
    const line = new DelayNode(ac, { delayTime, maxDelayTime: 0.06 });
    const wobble = new OscillatorNode(ac, { frequency });
    wobble.connect(gain(0.0036)).connect(line.delayTime);
    body.connect(line).connect(new StereoPannerNode(ac, { pan })).connect(wide);
    wobble.start();
    return wobble;
  });

  const repeat = new DelayNode(ac, { delayTime: 2 * STEP });
  const again = gain(0.45);
  const echoed = gain();
  const sum = gain(1);
  voices.connect(sum);
  voices.connect(repeat).connect(echoed).connect(sum);
  repeat.connect(again).connect(repeat);

  // Reverb: the sound played into a room made of fading noise.
  const room = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = room.getChannelData(c);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
  }
  const wet = gain();
  const master = gain();
  const scope = new AnalyserNode(ac, { fftSize: 8192 });
  sum.connect(master);
  sum.connect(new ConvolverNode(ac, { buffer: room })).connect(wet).connect(master);
  master.connect(scope).connect(out);

  const set = (on: ReadonlySet<PieceId>) => {
    const to = (param: AudioParam, value: number, time = 0.04) =>
      param.setTargetAtTime(value, ac.currentTime, time);
    const wave = on.has('sine') ? 'sine' : on.has('saw') ? 'saw' : on.has('square') ? 'square' : null;
    if (wave) osc.type = WAVES[wave][0];
    to(voice.gain, wave ? WAVES[wave][1] : 0);
    to(clean.gain, on.has('distortion') ? 0 : 1);
    to(dirty.gain, on.has('distortion') ? 0.5 : 0);
    to(low.frequency, on.has('low') ? 700 : 20000);
    to(high.frequency, on.has('high') ? 1500 : 10);
    to(body.gain, on.has('high') ? 1.5 : 1);
    to(wide.gain, on.has('chorus') ? 0.6 : 0);
    to(echoed.gain, on.has('echo') ? 0.55 : 0);
    to(wet.gain, on.has('reverb') ? 0.55 : 0, 0.08);
  };
  set(on);
  master.gain.setTargetAtTime(0.32, ac.currentTime, 0.02);
  osc.start();

  let next = 0;
  const schedule = () => {
    for (; start + next * STEP < ac.currentTime + 0.25; next++) {
      const at = start + next * STEP;
      const midi = TUNE[next % TUNE.length];
      if (!midi) continue;
      osc.frequency.setValueAtTime(440 * 2 ** ((midi - 69) / 12), at);
      note.gain.setTargetAtTime(1, at, 0.008);
      note.gain.setTargetAtTime(0.28, at + 0.07, 0.11);
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 60);

  const self = {
    set,
    /** How loud the tune was that many seconds ago, from 0 to 1. */
    level(ago: number) {
      const t = ac.currentTime - ago - start;
      if (t < 0) return 0;
      const onset = (i: number) => {
        while (!TUNE[i % TUNE.length]) i--;
        return i;
      };
      const i = onset(Math.floor(t / STEP));
      const age = t - i * STEP;
      // The note swells out of whatever is left of the one before it.
      const left = i ? fade(t - onset(i - 1) * STEP) : 0;
      const swell = Math.sin((Math.min(1, age / 0.07) * Math.PI) / 2) ** 2;
      return left + (fade(age) - left) * swell;
    },
    /** The last of what came out, as samples. */
    listen: (into: Float32Array<ArrayBuffer>) => scope.getFloatTimeDomainData(into),
    stop() {
      if (playing !== self) return;
      playing = undefined;
      clearInterval(timer);
      const t = ac.currentTime;
      voice.gain.setTargetAtTime(0, t, 0.03);
      master.gain.setTargetAtTime(0, t + 0.5, 0.35);
      for (const o of [osc, ...drift]) o.stop(t + 3);
      stopped();
    },
  };
  playing = self;
  return self;
}
