/**
 * WisprFree's figure. A spoken sentence is recorded onto the line; the filler
 * and the self-correction go flat and are struck out by it; the words that are
 * left fly down to the cursor.
 */
import { fitCanvas, onFirstView, onFrame, reducedMotion } from './frame';

interface Burst {
  el: HTMLElement;
  x: number;
  w: number;
  cut: boolean;
  syllables: number;
  seed: number;
  /** 1 while the word is loud, 0 once it has been cleaned out of the line */
  level: number;
  target: number;
}

const SYLLABLES: Record<string, number> = { Tuesday: 2, Wednesday: 2 };
const SPEAK = 2.5; // seconds for the playhead to cross the figure

export function dictation(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const replay = root.querySelector<HTMLButtonElement>('[data-replay]')!;
  const caret = root.querySelector<HTMLElement>('[data-caret]')!;
  const words = [...root.querySelectorAll<HTMLElement>('[data-word]')];
  const typed = [...root.querySelectorAll<HTMLElement>('[data-typed]')];
  const css = getComputedStyle(root);
  const [cloud, sky] = [css.getPropertyValue('--cloud'), css.getPropertyValue('--sky')];
  const still = reducedMotion();

  let W = 0;
  let H = 0;
  let base = 0;
  let head = Infinity; // playhead, in px
  let kept = 1; // how far the surviving words have turned blue
  let start = -1;
  let timers: number[] = [];

  const bursts: Burst[] = words.map((el, i) => ({
    el,
    x: 0,
    w: 0,
    cut: 'why' in el.dataset,
    syllables: SYLLABLES[el.textContent!.trim()] ?? 1,
    seed: i * 2.39 + 0.7,
    level: 'why' in el.dataset ? 0 : 1,
    target: 'why' in el.dataset ? 0 : 1,
  }));

  const measure = () => {
    const left = canvas.getBoundingClientRect().left;
    for (const b of bursts) {
      const r = b.el.getBoundingClientRect();
      b.x = r.left - left;
      b.w = r.width;
    }
  };

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    base = H * 0.62;
    measure();
    draw(0);
  };

  /** Loudness of the recording at x: a hump per syllable, quick in, slow out. */
  function voice(x: number) {
    let sum = 0;
    for (const b of bursts) {
      if (b.level < 0.002) continue;
      const pad = Math.min(16, W * 0.012);
      const u = ((x - b.x + pad) / (b.w + pad * 2)) * b.syllables;
      if (u <= 0 || u >= b.syllables) continue;
      const k = Math.floor(u);
      const v = u - k;
      const hump = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 1.35);
      const loud = 0.72 + 0.28 * Math.sin(b.seed * 3.1 + k * 2.2);
      sum += hump * loud * b.level;
    }
    return sum;
  }

  function draw(t: number) {
    ctx.clearRect(0, 0, W, H);
    const amp = H * 0.25;
    const k = (Math.PI * 2) / Math.max(7.5, Math.min(13, W / 105));
    const end = Math.min(W, head);

    // The survivors turn blue once the rest has gone. Neighbours share a stretch.
    const g = ctx.createLinearGradient(0, 0, W, 0);
    const blue = `color-mix(in srgb, ${sky} ${Math.round(kept * 100)}%, ${cloud})`;
    const stop = (x: number, c: string) => g.addColorStop(Math.min(1, Math.max(0, x / W)), c);
    const pad = Math.min(14, W * 0.012);
    for (let i = 0; i < bursts.length; i++) {
      if (bursts[i].cut) continue;
      const from = bursts[i].x - pad;
      while (bursts[i + 1] && !bursts[i + 1].cut) i++;
      const to = bursts[i].x + bursts[i].w + pad;
      stop(from - 6, cloud);
      stop(from, blue);
      stop(to, blue);
      stop(to + 6, cloud);
    }

    if (end < W) {
      ctx.strokeStyle = 'rgb(241 238 231 / 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(end, base);
      ctx.lineTo(W, base);
      ctx.stroke();
    }

    ctx.strokeStyle = g;
    ctx.lineWidth = W < 600 ? 1.75 : 2.25;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    let y = base;
    for (let x = -2; x <= end; x += 1) {
      const v = voice(x);
      y = base;
      if (v > 0.001) {
        const carrier =
          Math.sin(x * k) * 0.66 +
          Math.sin(x * k * 0.53 + 1.7) * 0.24 +
          Math.sin(x * k * 1.61 + 0.4) * 0.16;
        const breathe = 1 + 0.07 * Math.sin(t * 2.1 + x * 0.018);
        y += v * carrier * amp * breathe;
      }
      x < -1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (end < W) {
      ctx.fillStyle = sky;
      ctx.beginPath();
      ctx.arc(end, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  fitCanvas(ctx, resize);
  document.fonts.ready.then(() => resize(W, H));
  if (still) return; // the finished figure, drawn once

  root.toggleAttribute('data-live', true);

  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

  function strike(why: string) {
    for (const b of bursts) {
      if (b.el.dataset.why !== why) continue;
      b.target = 0;
      b.el.toggleAttribute('data-struck', true);
    }
  }

  /** The words that are left travel from the line to the cursor. */
  function type() {
    const survivors = bursts.filter((b) => !b.cut);
    const home = caret.getBoundingClientRect();
    const ends = typed.map((el) => el.getBoundingClientRect());
    typed.forEach((el, i) => {
      const from = survivors[i].el.getBoundingClientRect();
      const to = ends[i];
      const s = from.height / to.height;
      const delay = i * 130;
      el.style.opacity = '';
      el.animate(
        [
          {
            transform: `translate(${from.left - to.left}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${s})`,
            opacity: 0,
            offset: 0,
          },
          { opacity: 1, offset: 0.12 },
          { transform: 'none', opacity: 1, offset: 1 },
        ],
        { duration: 950, delay, easing: 'cubic-bezier(.3,.75,.2,1)', fill: 'backwards' }
      );
      const x = to.right - home.left + home.width * 1.5;
      const y = to.top - home.top + (to.height - home.height) / 2;
      later(delay + 520, () => {
        caret.style.transform = i === typed.length - 1 ? '' : `translate(${x}px, ${y}px)`;
      });
    });
  }

  function play() {
    timers.forEach(clearTimeout);
    timers = [];
    typed.forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.opacity = '0';
    });
    for (const b of bursts) {
      b.level = b.target = 1;
      b.el.removeAttribute('data-said');
      b.el.removeAttribute('data-struck');
    }
    root.dataset.state = 'listening';
    kept = 0;
    head = 0;
    start = -1;

    const first = typed[0].getBoundingClientRect();
    const c = caret.getBoundingClientRect();
    const [tx, ty] = [first.left - c.left, first.top - c.top + (first.height - c.height) / 2];
    const now = new DOMMatrix(getComputedStyle(caret).transform);
    caret.style.transform = `translate(${tx + now.e}px, ${ty + now.f}px)`;

    const t0 = SPEAK * 1000;
    later(t0 + 350, () => strike('filler'));
    later(t0 + 850, () => strike('self-correction'));
    later(t0 + 1500, type);
    later(t0 + 3000, () => (root.dataset.state = 'done'));
  }

  // Wait, silent and empty, until the figure is actually being looked at.
  for (const b of bursts) b.level = b.target = 1;
  root.dataset.state = 'listening';
  typed.forEach((el) => (el.style.opacity = '0'));
  head = 0;
  kept = 0;
  let begun = false;
  document.fonts.ready.then(() =>
    onFirstView(
      root,
      () => {
        measure();
        begun = true;
        play();
        replay.hidden = false;
      },
      0.5
    )
  );

  replay.addEventListener('click', play);

  onFrame(root, (t, dt) => {
    if (begun && head < W) {
      if (start < 0) start = t;
      // Speech is not even: linger on the words, hurry through the gaps.
      head = Math.min(W, ((t - start) / SPEAK) * W);
      for (const b of bursts) if (head > b.x) b.el.toggleAttribute('data-said', true);
      if (head >= W) head = Infinity;
    }
    let cleaned = true;
    for (const b of bursts) {
      b.level += (b.target - b.level) * Math.min(1, dt * 7);
      if (b.cut && b.target === 1) cleaned = false;
    }
    kept += ((cleaned ? 1 : 0) - kept) * Math.min(1, dt * 4);
    draw(t);
  });
}
