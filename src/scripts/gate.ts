/**
 * Attention-Gated Steering's figure. The line above the text is the strength the
 * gate chose at each token. It lies flat until the steering is switched on, and
 * then the reply is written out again, token by token, as it is pushed.
 */
import { fitCanvas, onFirstView, onFrame, reducedMotion } from './frame';

interface Point {
  x: number;
  row: number;
  push: number;
  level: number;
  el: HTMLElement;
}

const PER_TOKEN = 0.05; // seconds

export function gate(root: HTMLElement) {
  const get = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const stage = get('[data-stage]');
  const ctx = stage.querySelector('canvas')!.getContext('2d')!;
  const button = get<HTMLButtonElement>('[data-switch]');
  const note = get('[data-note]');
  const spoken = get('[data-spoken]');
  const [noteOn, noteOff] = [note.innerHTML, note.dataset.off!];
  const max = Number(root.dataset.max);
  const css = getComputedStyle(root);
  const [cloud, meadow] = ['--cloud', '--meadow'].map((n) => css.getPropertyValue(n).trim());
  const still = reducedMotion();

  const bits = [...root.querySelectorAll<HTMLElement>('.bit')];
  const points: Point[] = [...root.querySelectorAll<HTMLElement>('.t')].map((el) => ({
    el,
    push: Number(el.dataset.push),
    level: 0,
    x: 0,
    row: 0,
  }));

  let [W, H] = [0, 0];
  let rows: number[] = []; // y of the line at zero, one per line of text
  let height = 0;
  let on = true;
  let pen = Infinity; // how many tokens have been written
  let hover = -1;
  let touched = false;
  let spare = 1; // how visible the lines are that the steered reply has no words for

  const measure = () => {
    const box = stage.getBoundingClientRect();
    rows = [];
    for (const p of points) {
      const r = p.el.getBoundingClientRect();
      const y = Math.round(r.top - box.top - 11);
      let row = rows.findIndex((v) => Math.abs(v - y) < 8);
      if (row < 0) row = rows.push(y) - 1;
      p.row = row;
      p.x = r.left + r.width / 2 - box.left;
    }
    // The unsteered reply may run to another line of text, which needs a line too.
    const first = points[0].el;
    const drop = first.parentElement!.getBoundingClientRect().bottom - first.getBoundingClientRect().top + 11;
    for (const w of root.querySelectorAll('[data-text="unsteered"] .w')) {
      const y = Math.round(w.getBoundingClientRect().bottom - box.top) - drop;
      if (!rows.some((v) => Math.abs(v - y) < 12)) rows.push(y);
    }
    height = parseFloat(getComputedStyle(root.querySelector('.w')!).paddingTop) - 20;
  };

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = ctx.lineCap = 'round';
    rows.forEach((base, row) => {
      const pts = points.filter((p) => p.row === row);
      const lifted = pts.some((p) => p.level > 0.01);
      ctx.globalAlpha = pts.length ? 1 : spare;

      if (lifted) {
        ctx.strokeStyle = 'rgb(241 238 231 / 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, base);
        ctx.lineTo(W, base);
        ctx.stroke();
      }

      const scale = height / max;
      const heights = trace(pts, scale, W);
      const g = ctx.createLinearGradient(0, base, 0, base - height);
      g.addColorStop(0, cloud);
      g.addColorStop(0.32, cloud);
      g.addColorStop(0.75, meadow);
      ctx.strokeStyle = g;
      ctx.lineWidth = W < 600 ? 1.75 : 2.25;
      ctx.beginPath();
      heights.forEach((v, i) => ctx.lineTo(i * STEP, base - v));
      ctx.stroke();

      const p = points[hover];
      if (p?.row === row && p.level > 0.01) {
        ctx.fillStyle = meadow;
        ctx.beginPath();
        ctx.arc(p.x, base - heights[Math.round(p.x / STEP)], 5, 0, 7);
        ctx.fill();
      }
    });
  }

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    measure();
    draw();
  };

  function set(state: boolean) {
    on = state;
    button.setAttribute('aria-pressed', String(on));
    spoken.textContent = spoken.dataset[on ? 'steered' : 'unsteered']!;
    for (const el of [...points.map((p) => p.el), ...bits]) el.removeAttribute('data-seen');
    root.toggleAttribute('data-writing', on && !still);
    root.toggleAttribute('data-on', on);
    pen = still ? Infinity : on ? 0 : -1;
    hover = -1;
    note.innerHTML = on ? noteOn : noteOff;
    if (still) {
      for (const p of points) p.level = on ? p.push : 0;
      spare = on ? 0 : 1;
      draw();
    }
  }

  function show(i: number) {
    if (i === hover) return;
    hover = i;
    const p = points[i];
    note.innerHTML = p
      ? `“${word(p.el) || 'new line'}” is pushed by ${p.push.toFixed(2)}% of the activation’s norm.`
      : noteOn;
    if (still) draw();
  }
  const word = (el: HTMLElement) => el.textContent!.replace(/[&<>]/g, '');

  button.addEventListener('click', () => {
    touched = true;
    set(!on);
  });

  const point = (e: PointerEvent) => {
    if (!on || pen < points.length) return show(-1);
    const box = stage.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    let best = -1;
    let dist = 60;
    points.forEach((p, i) => {
      const dy = y > rows[p.row] + 34 || y < rows[p.row] - height - 20 ? 1e3 : 0;
      const d = Math.abs(p.x - x) + dy;
      if (d < dist) [best, dist] = [i, d];
    });
    show(best);
  };
  stage.addEventListener('pointermove', point);
  stage.addEventListener('pointerdown', point);
  stage.addEventListener('pointerleave', () => show(-1));

  set(false);
  if (root.dataset.auto !== undefined && !still) {
    // Once the first line can be read, give the unsteered reply a moment.
    const line = get('.w');
    onFirstView(line, () => window.setTimeout(() => !touched && set(true), 1900), 1);
  }
  fitCanvas(ctx, resize);
  document.fonts.ready.then(() => resize(W, H));
  if (still) return;

  let settled = 0;
  onFrame(stage, (_, dt) => {
    if (on && pen < points.length) {
      pen += dt / PER_TOKEN;
      points.forEach((p, i) => i < pen && p.el.toggleAttribute('data-seen', true));
      for (const b of bits) if (Number(b.dataset.i) < pen) b.toggleAttribute('data-seen', true);
    }
    let moving = hover >= 0;
    const rest = (on ? 0 : 1) - spare;
    spare += rest * Math.min(1, dt * 8);
    if (Math.abs(rest) > 0.004) moving = true;
    points.forEach((p, i) => {
      const goal = on && i < pen ? p.push : 0;
      const d = goal - p.level;
      p.level += d * Math.min(1, dt * (on ? 13 : 8));
      if (Math.abs(d) > 0.004) moving = true;
    });
    settled = moving ? 0 : settled + 1;
    if (settled < 3) draw();
  });
}

const STEP = 1.5; // px between samples of the line
const REACH = 6; // samples either side that the smoothing looks at
const KERNEL = Array.from({ length: REACH * 2 + 1 }, (_, i) => Math.exp(-(((i - REACH) / 3.1) ** 2) / 2));
const TOTAL = KERNEL.reduce((a, b) => a + b);

/** Height of the line at every sample: straight from token to token, then softened. */
function trace(pts: Point[], scale: number, width: number) {
  const n = Math.ceil(width / STEP) + 2;
  const raw = new Float32Array(n);
  if (pts.length) {
    const at: [number, number][] = [
      [pts[0].x - 26, 0],
      ...pts.map((p): [number, number] => [p.x, p.level * scale]),
      [pts.at(-1)!.x + 26, 0],
    ];
    for (let i = 1; i < at.length; i++) {
      const [[x0, y0], [x1, y1]] = [at[i - 1], at[i]];
      const span = Math.max(STEP, x1 - x0);
      for (let k = Math.max(0, Math.ceil(x0 / STEP)); k * STEP <= x1 && k < n; k++) {
        const u = (k * STEP - x0) / span;
        const e = u * u * (3 - 2 * u); // ease in and out of each token
        raw[k] = y0 + (y1 - y0) * e;
      }
    }
  }
  return raw.map((_, i) => {
    let sum = 0;
    for (let k = -REACH; k <= REACH; k++)
      sum += raw[Math.min(n - 1, Math.max(0, i + k))] * KERNEL[k + REACH];
    return sum / TOTAL;
  });
}
