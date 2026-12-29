/**
 * The pitch detector, by hand. A sound that repeats matches itself again after
 * exactly one vibration, so the first shift at which it does is its period.
 */
import { freqToMidi, midiToFreq, noteMarkup, noteName } from '../lib/notes';
import { FRAME, detectPitch, pluck } from '../lib/pitch';
import { audio } from './audio';
import { fitCanvas, onFirstView, onFrame, reducedMotion } from './frame';

const RATE = 44100;
const LONGEST = RATE / midiToFreq(40); // one vibration of the low E string
const LAPS = 110; // vibrations to wait, until the pick's noise has worn off

export function slide(root: HTMLElement) {
  const get = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [stage, handle, says, why, solve, more] = [
    get('stage'),
    get('handle'),
    get('says'),
    get('why'),
    get('solve'),
    get('another'),
  ];
  const ctx = stage.querySelector('canvas')!.getContext('2d')!;
  const wrap = root.querySelector('.wrap')!;
  const css = getComputedStyle(root);
  const [text, copy, quiet, found, rule] = ['--text', '--accent', '--quiet', '--found', '--rule'].map((n) =>
    css.getPropertyValue(n).trim()
  );
  const still = reducedMotion();
  const ask = says.innerHTML;
  const about = why.textContent!;

  let [W, H, left, scale] = [0, 0, 0, 1];
  let sound: Float32Array;
  let wave: Float32Array; // the stretch that is listened to, and drawn
  let score: Float32Array; // how well the copy matches, by shift in samples
  let period = 1; // the shift at the first peak
  let shift = 0;
  let goal: number | null = null; // where it is sliding to by itself
  let far = 0; // how much of the curve has been uncovered
  let match = 0;
  let glow = 0;
  let dirty = true;

  const max = () => (W - left - 24) / scale;

  function load(midi: number) {
    const freq = midiToFreq(midi);
    sound = pluck(freq, 2.2, RATE);
    let from = Math.round((LAPS / freq) * RATE);
    const mean = sound.slice(from, from + FRAME).reduce((a, b) => a + b) / FRAME;
    while (sound[from] > mean || sound[from + 1] <= mean) from++; // start on the way up
    wave = sound.slice(from, from + FRAME).map((v) => v - mean);
    let top = 0;
    for (const v of wave) top = Math.max(top, Math.abs(v));
    wave = wave.map((v) => v / top);
    wave[0] = 0; // so the line runs straight into it

    const heard = detectPitch(wave, RATE)!;
    period = heard.lag;
    score = heard.curve.map((v) => v / heard.curve[0]);
    shift = far = match = 0;
    root.toggleAttribute('data-match', false);
  }

  /** Reads a list of samples between two of them. */
  const at = (list: Float32Array, i: number) => {
    const k = Math.max(0, Math.min(list.length - 2, Math.floor(i)));
    return list[k] + (list[k + 1] - list[k]) * (i - k);
  };

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    // Under the words above it, after a little of the line that leads up to it.
    const words = wrap.getBoundingClientRect().left + parseFloat(getComputedStyle(wrap).paddingLeft);
    left = Math.max(28, words - stage.getBoundingClientRect().left);
    // Always the same samples to the pixel, so a higher note looks shorter.
    scale = (W - left) / (LONGEST * (W < 700 ? 1.45 : 2.2));
    handle.setAttribute('aria-valuemax', String(Math.floor(max())));
    place();
    draw();
  };

  function draw() {
    const mid = H * 0.33;
    const amp = H * 0.25;
    const zero = H * 0.84;
    const rise = H * 0.17;
    const start = left + shift * scale;
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = ctx.lineCap = 'round';

    const y = (x: number, by: number) => mid - at(wave, (x - left) / scale - by) * amp;
    const line = (from: number, by: number) => {
      ctx.beginPath();
      for (let x = from; x <= W + 2; x += 1) ctx.lineTo(x, y(x, by));
    };

    // What the two disagree on. It closes up as they come together.
    ctx.fillStyle = copy;
    ctx.globalAlpha = 0.13;
    line(start, 0);
    for (let x = W + 2; x >= start; x -= 1) ctx.lineTo(x, y(x, shift));
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.lineWidth = W < 600 ? 1.75 : 2.25;
    ctx.strokeStyle = text;
    ctx.beginPath();
    ctx.moveTo(-2, mid);
    ctx.lineTo(left, mid);
    for (let x = left; x <= W + 2; x += 1) ctx.lineTo(x, y(x, 0));
    ctx.stroke();
    ctx.strokeStyle = `color-mix(in srgb, ${found} ${Math.round(glow * 100)}%, ${copy})`;
    line(start, shift);
    ctx.stroke();

    // The edge of the copy, down to its place on the curve.
    ctx.strokeStyle = rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(start, mid - amp);
    ctx.lineTo(start, zero - at(score, shift) * rise);
    ctx.moveTo(0, zero);
    ctx.lineTo(W, zero);
    ctx.stroke();

    ctx.strokeStyle = quiet;
    ctx.lineWidth = W < 600 ? 1.75 : 2;
    ctx.beginPath();
    for (let x = 0; x <= far * scale; x += 1) ctx.lineTo(left + x, zero - at(score, x / scale) * rise);
    ctx.stroke();
  }

  /** Puts the handle on the curve and says where that is. */
  function place() {
    far = Math.max(far, shift);
    handle.style.setProperty('--x', (left + shift * scale).toFixed(1));
    handle.style.setProperty('--y', (H * 0.84 - at(score, shift) * H * 0.17).toFixed(1));

    const n = Math.round(shift / period);
    const now = n > 0 && Math.abs(shift - n * period) * scale < 0.75 ? n : 0;
    const samples = Math.round(shift);
    const fit = (Math.round(at(score, shift) * 100) / 100 + 0).toFixed(2).replace('-', '−');
    handle.setAttribute('aria-valuenow', String(samples));
    handle.setAttribute('aria-valuetext', `${samples} samples, ${now ? 'they match' : `match ${fit}`}`);
    if (now !== match) {
      match = now;
      root.toggleAttribute('data-match', match > 0);
      if (match === 1) {
        const midi = Math.round(freqToMidi(RATE / period));
        const an = 'AEF'.includes(noteName(midi)[0]) ? 'an' : 'a';
        says.innerHTML = `It repeats every ${period.toFixed(1)} samples. That’s ${an} <span class="is">${noteMarkup(midi)}</span>.`;
        why.textContent = `The recording has 44,100 samples a second, and 44,100 / ${period.toFixed(1)} is ${(RATE / period).toFixed(1)} Hz.`;
      } else if (match > 1) {
        says.textContent = 'It matches here too, after two vibrations.'.replace(
          'two',
          ['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][match] ?? String(match)
        );
        why.textContent = why.dataset.later!;
      } else {
        says.innerHTML = ask;
      }
    }
    if (!match)
      why.textContent = shift < 1 ? about : `The curve shows how well the two match: ${fit} at ${samples} samples.`;
    dirty = true;
  }

  function move(to: number) {
    shift = Math.max(0, Math.min(max(), to));
    // Close to a peak, it is on the peak.
    const n = Math.round(shift / period);
    if (n > 0 && Math.abs(shift - n * period) * scale < 4) shift = Math.min(max(), n * period);
    place();
    if (still) {
      glow = match ? 1 : 0;
      draw();
    }
  }

  function glide(to: number) {
    if (still) return move(to);
    goal = to;
  }

  let grab: number | null = null;
  let touched = false;
  const began = () => {
    touched = true;
    root.toggleAttribute('data-touched', true);
  };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    began();
    goal = null;
    grab = e.clientX - shift * scale;
    stage.setPointerCapture(e.pointerId);
    stage.toggleAttribute('data-held', true);
  });
  stage.addEventListener('pointermove', (e) => {
    if (grab !== null) move((e.clientX - grab) / scale);
  });
  const drop = () => {
    if (grab === null) return;
    grab = null;
    stage.toggleAttribute('data-held', false);
    const n = Math.round(shift / period);
    if (n > 0 && Math.abs(shift - n * period) * scale < 14) glide(n * period);
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);

  handle.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 50, PageDown: -50 }[
      e.key
    ];
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? max() : step && shift + step;
    if (to === undefined) return;
    e.preventDefault();
    began();
    goal = null;
    const [low, high] = [Math.min(shift, to), Math.max(shift, to)];
    // Never step over the answer.
    const n = Math.round(to / period);
    const peak = [n, n + Math.sign(shift - to)]
      .map((k) => k * period)
      .find((p) => p > low + 1 && p < high - 1e-6 && Math.abs(p - to) < Math.abs(5));
    move(peak ?? to);
  });

  solve.addEventListener('click', () => {
    began();
    if (match === 1) shift = 0;
    glide(period);
  });

  more.addEventListener('click', () => {
    began();
    const last = Math.round(freqToMidi(RATE / period));
    let midi = last;
    while (midi === last) midi = 40 + Math.floor(Math.random() * 23);
    load(midi);
    place();
    says.innerHTML = ask;
    glide(period * 0.34);

    const { ac, out } = audio();
    const buffer = ac.createBuffer(1, sound.length, RATE);
    buffer.copyToChannel(sound as Float32Array<ArrayBuffer>, 0);
    const src = new AudioBufferSourceNode(ac, { buffer });
    const gain = new GainNode(ac, { gain: 0.42 });
    gain.gain.setTargetAtTime(0, ac.currentTime + 1.7, 0.12);
    src.connect(gain).connect(out);
    src.start();
  });

  load(45);
  fitCanvas(ctx, resize);
  document.fonts.ready.then(() => resize(W, H));
  if (still) return move(period * 0.34);

  // The copy starts where the sound does. Pull it out, so that it can be seen.
  onFirstView(stage, () => !touched && glide(period * 0.34), 0.7);

  onFrame(root, (_, dt) => {
    if (goal !== null) {
      const d = goal - shift;
      // A steady slide that eases to a stop.
      const step = Math.sign(d) * Math.min(Math.abs(d) * Math.min(1, dt * 7), (430 / scale) * dt);
      if (Math.abs(d) * scale < 0.4) {
        shift = goal;
        goal = null;
      } else shift += step;
      place();
    }
    const next = glow + ((match ? 1 : 0) - glow) * Math.min(1, dt * 9);
    if (Math.abs(next - glow) > 0.002) dirty = true;
    glow = next;
    if (dirty) draw();
    dirty = false;
  });
}
