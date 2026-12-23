/**
 * A loupe on the light table. Whatever it stands on shows developed and
 * enlarged. It follows the mouse, can be dragged on a touch screen, and moves to
 * whichever negative has keyboard focus.
 */
import { fitCanvas, onFrame, reducedMotion } from './frame';

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  number: string;
  roll: string;
  el: HTMLElement;
  portrait: boolean;
  /** What a frame with a picture on it has. */
  link?: HTMLAnchorElement;
  thumb?: HTMLImageElement;
  large?: HTMLImageElement;
}

const LIFT = 62; // px the loupe rides above a finger, so it can be seen

export function loupe(table: HTMLElement) {
  const el = table.querySelector<HTMLElement>('[data-loupe]')!;
  const ctx = el.querySelector('canvas')!.getContext('2d')!;
  const light = getComputedStyle(table).getPropertyValue('--light').trim();
  const still = reducedMotion();

  const cells: Cell[] = [...table.querySelectorAll<HTMLElement>('.cell')].map((el) => {
    const link = el.querySelector<HTMLAnchorElement>('.neg') ?? undefined;
    const mark = el.querySelector<HTMLElement>('.mark')!;
    return {
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      number: mark.dataset.n!,
      roll: mark.dataset.roll!,
      el,
      portrait: !!link?.classList.contains('portrait'),
      link,
      thumb: link?.querySelector('img') ?? undefined,
    };
  });
  if (!cells.length) return;

  let R = 0;
  let zoom = 2.3;
  let dirty = true;
  const at = { x: 0, y: 0 };
  const goal = { x: 0, y: 0 };
  let speed = 5; // how quickly it closes in on the goal
  let lift = 0;
  let liftGoal = 0;

  const measure = () => {
    const box = table.getBoundingClientRect();
    for (const c of cells) {
      const r = c.el.getBoundingClientRect();
      [c.x, c.y, c.w, c.h] = [r.left - box.left, r.top - box.top, r.width, r.height];
    }
    // the enlargement shows about two thirds of a frame, whatever the size
    zoom = Math.max(1.9, (R * 2) / (cells[0].w * 0.62));
    dirty = true;
  };

  // Where it stands to show a frame: the middle, or on empty film the edge print.
  const centre = (c: Cell) =>
    c.link
      ? { x: c.x + c.w / 2, y: c.y + c.h / 2 }
      : { x: c.x + c.w * 0.265, y: c.y + c.h * 0.23 };

  function load(c: Cell) {
    if (c.large || !c.link) return;
    c.large = new Image();
    c.large.src = c.link.dataset.large!;
    c.large.decode().then(() => (dirty = true), () => {});
  }

  function draw() {
    const [cx, cy] = [at.x, at.y - lift];
    el.style.transform = `translate3d(${(cx - R).toFixed(2)}px, ${(cy - R).toFixed(2)}px, 0)`;
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, R * 2, R * 2);
    ctx.imageSmoothingQuality = 'high';
    for (const c of cells) {
      const mm = (c.w / 38) * zoom;
      const x = R + (c.x - cx) * zoom;
      const y = R + (c.y - cy) * zoom;
      if (x > R * 2 || y > R * 2 || x + 38 * mm < 0 || y + 35 * mm < 0) continue;
      load(c);

      // slide film: black where the negative is orange, clear at the perforations
      ctx.fillStyle = '#0d0b09';
      ctx.fillRect(x, y, 38 * mm + 1, 35 * mm);
      ctx.fillStyle = light;
      ctx.beginPath();
      for (let i = 0; i < 8; i++)
        for (const top of [2, 30.2])
          ctx.roundRect(x + ((i + 0.5) * 4.75 - 1) * mm, y + top * mm, 2 * mm, 2.8 * mm, 0.5 * mm);
      ctx.fill();

      const img = c.large?.complete && c.large.naturalWidth ? c.large : c.thumb;
      if (img?.complete && img.naturalWidth) {
        const [w, h] = c.portrait ? [24 * mm, 36 * mm] : [36 * mm, 24 * mm];
        const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const [sw, sh] = [w / fit, h / fit];
        ctx.save();
        ctx.translate(x + 19 * mm, y + 17.5 * mm);
        if (c.portrait) ctx.rotate(-Math.PI / 2);
        ctx.drawImage(
          img,
          (img.naturalWidth - sw) / 2,
          (img.naturalHeight - sh) / 2,
          sw,
          sh,
          -w / 2,
          -h / 2,
          w,
          h
        );
        ctx.restore();
      }

      ctx.fillStyle = '#e9a86a';
      ctx.font = `600 ${1.75 * mm}px 'National Park Variable', sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText(`${c.number}\u2003\u2003${c.roll}`, x + 2.6 * mm, y + 1.05 * mm);
      ctx.fillText(`${c.number}A`, x + 2.6 * mm, y + 34.05 * mm);
    }
  }

  function send(x: number, y: number, rate: number) {
    goal.x = Math.min(table.clientWidth - 12, Math.max(12, x));
    goal.y = Math.min(table.clientHeight - 12, Math.max(12, y));
    speed = still ? Infinity : rate;
    dirty = true;
  }

  // ---- mouse: it is the cursor
  const hovers = matchMedia('(hover: hover)').matches;
  if (hovers) {
    table.addEventListener('pointermove', (e) => {
      const box = table.getBoundingClientRect();
      send(e.clientX - box.left, e.clientY - box.top, 26);
    });
  } else {
    // ---- touch: drag it, or tap it to open the frame underneath
    let grab: { x: number; y: number; id: number } | undefined;
    let moved = 0;
    el.addEventListener('pointerdown', (e) => {
      const box = table.getBoundingClientRect();
      grab = { x: e.clientX - box.left - at.x, y: e.clientY - box.top - at.y, id: e.pointerId };
      moved = 0;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (grab?.id !== e.pointerId) return;
      const box = table.getBoundingClientRect();
      const [x, y] = [e.clientX - box.left - grab.x, e.clientY - box.top - grab.y];
      moved = Math.max(moved, Math.hypot(x - at.x, y - at.y));
      if (moved > 6) liftGoal = LIFT;
      send(x, y, 30);
    });
    const drop = (e: PointerEvent) => {
      if (grab?.id !== e.pointerId) return;
      grab = undefined;
      // set it down where it is showing, not under the finger, and let it settle
      at.y -= lift;
      lift = liftGoal = 0;
      const c = nearest();
      const { x, y } = centre(c);
      send(x, y, 9);
      if (e.type === 'pointerup' && moved < 6) c.link?.click();
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  }

  const nearest = () => {
    const far = (c: Cell) => Math.hypot(c.x + c.w / 2 - at.x, c.y + c.h / 2 - at.y);
    return cells.reduce((a, b) => (far(b) < far(a) ? b : a));
  };

  // ---- the viewer sets it down on the frame it is about to close onto
  table.addEventListener('place', (e) => {
    const c = cells.find((v) => v.link === e.target);
    if (!c) return;
    Object.assign(at, centre(c));
    Object.assign(goal, at);
    lift = liftGoal = 0;
    draw();
  });

  // ---- keyboard: it goes where the focus goes
  for (const c of cells)
    c.link?.addEventListener('focus', () => {
      if (!c.link!.matches(':focus-visible')) return;
      const { x, y } = centre(c);
      send(x, y, 9);
    });

  // ---- it slides in from the left
  el.hidden = false;
  table.toggleAttribute('data-live', true);
  fitCanvas(ctx, (w) => {
    R = w / 2;
    measure();
  });
  // where it rests: the middle of the first strip
  const home = () => {
    const strip = cells.filter((c) => c.y === cells[0].y).length;
    return cells[Math.floor((strip - 1) / 2)];
  };

  let width = table.clientWidth;
  new ResizeObserver(() => {
    if (table.clientWidth === width) return measure();
    width = table.clientWidth;
    const c = nearest();
    measure();
    const { x, y } = centre(c);
    Object.assign(at, { x, y });
    send(x, y, 5);
  }).observe(table);

  measure();
  const rest = centre(home());
  Object.assign(at, still ? rest : { x: -R * 1.4, y: rest.y });
  send(rest.x, rest.y, 3.2);
  draw(); // in its place before the first paint
  for (const { thumb } of cells)
    if (thumb && !thumb.complete) thumb.addEventListener('load', () => (dirty = true));

  onFrame(table, (_, dt) => {
    const k = speed === Infinity ? 1 : 1 - Math.exp(-speed * dt);
    at.x += (goal.x - at.x) * k;
    at.y += (goal.y - at.y) * k;
    lift += (liftGoal - lift) * (1 - Math.exp(-14 * dt));
    if (Math.hypot(goal.x - at.x, goal.y - at.y) > 0.05 || Math.abs(liftGoal - lift) > 0.05) dirty = true;
    if (!dirty) return;
    dirty = false;
    draw();
  });
}
