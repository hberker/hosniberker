/**
 * All nine of C-Note's pieces on one synth. The line that leaves them is an
 * oscilloscope: the sound itself, flat until something plays.
 */
import { pieces, type PieceId } from '../data/pieces';
import { fitCanvas, onFrame, reducedMotion } from './frame';
import { synth, type Synth } from './synth';

const WAVES: PieceId[] = ['sine', 'saw', 'square'];
const names = new Map(
  pieces.map(({ id, name }) => [id, (/filter/.test(name) ? 'a ' : '') + name.toLowerCase()])
);
const list = new Intl.ListFormat('en-GB');
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

export function nine(root: HTMLElement) {
  const ctx = root.querySelector('canvas')!.getContext('2d')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-piece]')];
  const words = [...root.querySelectorAll<HTMLElement>('[data-words]')];
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const says = root.querySelector<HTMLElement>('[data-says]')!;
  const room = says.nextElementSibling as HTMLElement;
  const cloud = getComputedStyle(root).getPropertyValue('--text').trim();
  const on = new Set<PieceId>(['sine']);
  let latest: PieceId = 'sine'; // the last one pressed
  let sound: Synth | undefined;
  let last: Synth | undefined; // still ringing after it stops
  let [W, H] = [0, 0];
  let plugged = false; // whether the line starts at the block, or runs under it
  let zoom = 3;
  const heard = new Float32Array(8192);
  const still = reducedMotion();

  const show = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(on.has(b.dataset.piece as PieceId)));
    const wave = WAVES.find((w) => on.has(w));
    const effects = [...on].filter((p) => p !== wave).map((p) => names.get(p)!);
    if (!wave) {
      says.textContent = 'Without a wave there is nothing to hear.';
      return;
    }
    const tune = `Für Elise on a ${names.get(wave)}`;
    says.textContent = effects.length ? `${tune}, with ${list.format(effects)}.` : `${tune}.`;
    // More names than there is room for become a number.
    if (says.offsetHeight > room.offsetHeight)
      says.textContent = `${tune}, with ${COUNT[effects.length]} effects.`;
  };

  /** What the app says about a piece. */
  const explain = (id = latest) => words.forEach((el) => el.toggleAttribute('data-shown', el.dataset.words === id));

  /** Without motion, the line is a picture of the sound, taken after each change. */
  const snapshot = () => {
    if (still) setTimeout(() => (sound || (last = undefined), draw()), 600);
  };

  const start = () => {
    root.toggleAttribute('data-on', true);
    sound = last = synth(on, () => {
      sound = undefined;
      root.toggleAttribute('data-on', false);
      play.setAttribute('aria-pressed', 'false');
      play.textContent = 'Play it';
    });
    play.setAttribute('aria-pressed', 'true');
    play.textContent = 'Stop';
  };

  for (const b of buttons) {
    const id = b.dataset.piece as PieceId;
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && explain(id));
    b.addEventListener('pointerleave', () => explain());
    b.addEventListener('focus', () => b.matches(':focus-visible') && explain(id));
    b.addEventListener('blur', () => explain());
    b.addEventListener('click', () => {
      const wave = WAVES.includes(id);
      latest = id;
      explain();
      // A press is always heard: it takes a piece out only while the tune plays.
      if (sound && on.delete(id)) {
        if (wave) sound.stop();
      } else if (!on.has(id)) {
        // One wave at a time, as in the app, and an effect needs one to work on. The
        // filters get a saw wave, as a sine has nothing above its note to take away.
        if (wave) WAVES.forEach((w) => on.delete(w));
        else if (!WAVES.some((w) => on.has(w))) on.add(id === 'low' || id === 'high' ? 'saw' : 'sine');
        on.add(id);
      }
      show();
      if (sound) sound.set(on);
      else if (on.has(id)) start();
      snapshot();
    });
  }

  play.addEventListener('click', () => {
    if (sound) sound.stop();
    else {
      if (!WAVES.some((w) => on.has(w))) on.add((latest = 'sine'));
      explain();
      show();
      start();
    }
    snapshot();
  });
  new IntersectionObserver((entries) => !entries.at(-1)!.isIntersecting && sound?.stop()).observe(root);
  document.addEventListener('visibilitychange', () => document.hidden && sound?.stop());

  function draw(dt = 1) {
    // The same stretch of time per pixel on any screen, from where the wave crosses
    // the middle on its way up, so that it stands still.
    const rate = 1.4;
    let from = 0;
    if (last) {
      last.listen(heard);
      const spare = heard.length - W * rate - 2;
      while (from < spare && !(heard[from] <= 0 && heard[from + 1] > 0)) from++;
      // Quiet sounds are drawn larger, but not so soon that a fading note stops fading.
      const peak = heard.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
      const fits = Math.min(9, 0.92 / peak);
      zoom = fits < zoom ? fits : zoom + (fits - zoom) * Math.min(1, dt);
      if (!sound && peak < 1e-4) last = undefined;
    }
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = cloud;
    ctx.lineWidth = W < 600 ? 2 : 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let x = 0; x <= W; x++) {
      const v = last ? heard[Math.min(heard.length - 1, from + Math.round(x * rate))] : 0;
      const free = plugged ? Math.min(1, x / 60) ** 2 : 1; // it leaves the tab as a flat line
      ctx.lineTo(x, H / 2 - v * free * zoom * (H / 2 - 3));
    }
    ctx.stroke();
  }

  fitCanvas(ctx, (w, h) => {
    [W, H] = [w, h];
    plugged = ctx.canvas.getBoundingClientRect().left > 1;
    draw();
  });
  if (!still) onFrame(ctx.canvas, (_, dt) => last && draw(dt));
}
