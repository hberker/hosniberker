/**
 * A loupe on the light table. It takes in one whole frame, and shows it developed and
 * enlarged. It rests on frames, never between two: on the one under the mouse, under the
 * finger that drags it, or with keyboard focus. A table can be taller than the window, so
 * it also keeps up when the page scrolls.
 */
import { fitCanvas, onFrame, reducedMotion } from './frame';

interface Point {
  x: number;
  y: number;
}

interface Cell extends Point {
  w: number;
  h: number;
  number: string;
  roll: string;
  /** millimeters of film that are cut off at either end */
  from: number;
  to: number;
  /** the color of the letters along its edge */
  letters: string;
  el: HTMLElement;
  portrait: boolean;
  /** What a frame with a picture on it has. */
  link?: HTMLAnchorElement;
  thumb?: HTMLImageElement;
  large?: HTMLImageElement;
}

const LEAN = 0.06; // how far the glass leans toward a mouse that is not in the middle of the frame,
const MOST = 8; // and the most it does, in px
const CLEAR = 30; // px between it and the finger that drags it, so that all of it can be seen
const HOLD = 200; // ms that a finger rests on it to pick it up. A quicker swipe scrolls the page
const EDGE = 20; // px between the glass and the edge of the table, for the barrel and a ring. Also in LightTable.astro
const HEADER = 60; // px at the top of the window that the header can cover

export function loupe(table: HTMLElement) {
  const el = table.querySelector<HTMLElement>('[data-loupe]')!;
  const ctx = el.querySelector('canvas')!.getContext('2d')!;
  const styles = getComputedStyle(table);
  const light = styles.getPropertyValue('--light').trim();
  const across = parseFloat(styles.getPropertyValue('--across'));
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
      from: 0,
      to: 0,
      letters: getComputedStyle(el).getPropertyValue('--developed'),
      el,
      portrait: !!link?.classList.contains('portrait'),
      link,
      thumb: link?.querySelector('img') ?? undefined,
    };
  });
  if (!cells.length) return;

  let R = 0; // of the glass
  let zoom = 2;
  let reach = 1; // how much of the way to the outer frames it goes, to stay on the table
  let dirty = true;

  let on = cells[0];
  const film = { x: 0, y: 0 }; // what is in the middle of the glass
  const goal = { x: 0, y: 0 };
  let speed = 5; // how quickly the film gets there
  const glass = { x: 0, y: 0 }; // where the glass is
  const off = { x: 0, y: 0 }; // how far that is from its place over the film
  const lean = { x: 0, y: 0 }; // and how far it should be
  let hand: Point | undefined; // where a finger holds it

  const measure = () => {
    const box = table.getBoundingClientRect();
    for (const c of cells) {
      const r = c.el.getBoundingClientRect();
      [c.x, c.y, c.w, c.h] = [r.left - box.left, r.top - box.top, r.width, r.height];
      const style = getComputedStyle(c.el);
      [c.from, c.to] = ['--cut-start', '--cut-end'].map((name) => parseFloat(style.getPropertyValue(name)) || 0);
    }
    zoom = (R * 2) / across / (cells[0].w / 38);
    const middle = table.clientWidth / 2;
    const outermost = middle - Math.min(...cells.map((c) => centre(c).x));
    reach = Math.min(1, Math.max(0, middle - R - EDGE) / outermost);
    dirty = true;
  };

  // What it shows of a frame: all of it, or of empty film the edge print.
  const centre = (c: Cell) =>
    c.link
      ? { x: c.x + c.w / 2, y: c.y + c.h / 2 }
      : { x: c.x + c.w * 0.29, y: c.y + c.h * 0.17 };

  /** Where the glass belongs when this is in the middle of it: right there, or as near as the table allows. */
  const over = ({ x, y }: Point) => {
    const middle = table.clientWidth / 2;
    const room = R + EDGE;
    return {
      x: middle + (x - middle) * reach,
      y: Math.max(room, Math.min(table.clientHeight - room, y)),
    };
  };

  /** The frame there. Right between two it is the one it is on, or a shaky hand would have it jump. */
  const nearest = ({ x, y }: Point) => {
    const far = (c: Cell) => Math.hypot(c.x + c.w / 2 - x, c.y + c.h / 2 - y) - (c === on ? 12 : 0);
    return cells.reduce((a, b) => (far(b) < far(a) ? b : a));
  };

  /** Gets the large picture of a frame, where the one on the table is too small for the glass. */
  function load(c: Cell) {
    if (c.large || !c.thumb) return;
    const size = Math.max(...['width', 'height'].map((side) => Number(c.thumb!.getAttribute(side))));
    if (size >= (ctx.canvas.width * 36) / across) return;
    c.large = new Image();
    c.large.src = c.link!.dataset.large!;
    c.large.decode().then(() => (dirty = true), () => {});
  }

  function move() {
    el.style.transform = `translate3d(${(glass.x - R).toFixed(2)}px, ${(glass.y - R).toFixed(2)}px, 0)`;
  }

  function draw() {
    move();
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, R * 2, R * 2);
    ctx.imageSmoothingQuality = 'high';
    for (const c of cells) {
      const mm = (c.w / 38) * zoom;
      const x = R + (c.x - film.x) * zoom;
      const y = R + (c.y - film.y) * zoom;
      if (x > R * 2 || y > R * 2 || x + 38 * mm < 0 || y + 35 * mm < 0) continue;
      load(c);

      // slide film: black where the negative is orange, clear at the perforations
      ctx.fillStyle = '#0d0b09';
      ctx.fillRect(x + c.from * mm, y, (38 - c.from - c.to) * mm + (c.to ? 0 : 1), 35 * mm);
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

      ctx.fillStyle = c.letters;
      ctx.font = `600 ${1.75 * mm}px 'National Park', sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText(`${c.number}\u2003\u2003${c.roll}`, x + 5.2 * mm, y + 1.05 * mm);
      ctx.fillText(`${c.number}A`, x + 5.2 * mm, y + 34.05 * mm);
    }
  }

  /** Sends it to a frame. `by` is where the mouse is, if that is what it goes by. */
  function send(c: Cell, rate: number, by?: Point) {
    if (c !== on) cells.filter((v) => Math.hypot(v.x - c.x, v.y - c.y) < c.w * 1.6).forEach(load); // it may go there next
    on = c;
    speed = rate;
    Object.assign(goal, centre(c));
    const toward = (d: number) => Math.max(-MOST, Math.min(MOST, d * LEAN));
    lean.x = by ? toward(by.x - goal.x) : 0;
    lean.y = by ? toward(by.y - goal.y) : 0;
    dirty = true;
  }

  /** Has it there at once. */
  function settle() {
    Object.assign(film, goal);
    Object.assign(off, lean);
    follow();
    draw();
  }

  /** Puts the glass where the film is. */
  function follow() {
    const { x, y } = over(film);
    Object.assign(glass, { x: x + off.x, y: y + off.y });
  }

  // ---- a click on the glass opens the frame it shows
  let dragged = false;
  el.addEventListener('click', () => !dragged && on.link?.click());

  // ---- mouse: it goes to the frame underneath, also when the wheel moves the table
  const mouse = { x: NaN, y: NaN, leads: false }; // its place in the window
  if (matchMedia('(hover: hover)').matches) {
    const lead = () => {
      const box = table.getBoundingClientRect();
      if (!mouse.leads || mouse.y < box.top || mouse.y > box.bottom) return;
      const by = { x: mouse.x - box.left, y: mouse.y - box.top };
      send(nearest(by), 13, by);
    };
    const moves = ({ clientX: x, clientY: y }: PointerEvent) => {
      // Safari sends one after a scroll too, from a mouse that stands still
      if (x !== mouse.x || y !== mouse.y) Object.assign(mouse, { x, y, leads: true });
    };
    addEventListener('pointermove', moves, true);
    // It may not have moved since the page was opened.
    addEventListener('wheel', ({ clientX: x, clientY: y }) => Object.assign(mouse, { x, y, leads: true }), { passive: true });
    addEventListener('scroll', lead, { passive: true });
    table.addEventListener('pointermove', lead);
  } else {
    // ---- touch: it rides above the finger that drags it, and shows the frame the finger is on
    let start: Point | undefined;
    let timer = 0;
    let finger = { x: 0, y: 0 }; // its place in the window
    const pick = () => {
      const box = table.getBoundingClientRect();
      const at = { x: finger.x - box.left, y: finger.y - box.top };
      send(nearest(at), 13);
      const [first, last] = [R + EDGE, table.clientWidth - R - EDGE];
      const top = HEADER - box.top + first; // for the first strip it goes up over the heading
      const y = Math.max(top, at.y - R - CLEAR);
      // where the window is too low for that, it moves aside
      const aside = Math.sqrt(Math.max(0, (R + CLEAR) ** 2 - (at.y - y) ** 2));
      const right = at.x + aside <= last && (glass.x > at.x || at.x - aside < first);
      const x = at.x + (right ? aside : -aside);
      hand = { x: Math.max(first, Math.min(last, x)), y };
    };
    const drop = () => {
      clearTimeout(timer);
      start = undefined;
      if (!hand) return;
      hand = undefined;
      const place = over(film);
      Object.assign(off, { x: glass.x - place.x, y: glass.y - place.y });
      dirty = true;
    };
    el.addEventListener(
      'touchstart',
      ({ touches }) => {
        drop();
        dragged = false;
        if (touches.length > 1) return;
        start = finger = { x: touches[0].clientX, y: touches[0].clientY };
        timer = window.setTimeout(pick, HOLD);
      },
      { passive: true }
    );
    el.addEventListener(
      'touchmove',
      (e) => {
        if (!start) return;
        finger = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        const [dx, dy] = [Math.abs(finger.x - start.x), Math.abs(finger.y - start.y)];
        if (!hand && Math.max(dx, dy) < 6) return;
        // a swipe up or down is for the page, and so is any that already moves it
        if ((!hand && dy > dx) || !e.cancelable) return drop();
        e.preventDefault();
        clearTimeout(timer);
        dragged = true;
        pick();
      },
      { passive: false }
    );
    el.addEventListener('touchend', drop);
    el.addEventListener('touchcancel', drop);

    // Before it is off the screen, it goes on to the nearest frame that is in full view.
    addEventListener(
      'scroll',
      () => {
        const { top } = table.getBoundingClientRect();
        const seen = (c: Cell) => {
          const y = top + over(centre(c)).y;
          return y - R >= HEADER && y + R <= innerHeight;
        };
        if (hand || seen(on)) return;
        const far = (c: Cell) => Math.hypot(c.x - on.x, c.y - on.y);
        const [next] = cells.filter(seen).sort((a, b) => far(a) - far(b));
        if (next) send(next, 9);
      },
      { passive: true }
    );
  }

  // ---- the viewer opens out of the frame it is on, and closes onto it
  table.addEventListener('place', (e) => {
    const c = cells.find((v) => v.link === e.target);
    if (!c) return;
    mouse.leads = false;
    if (c !== on) send(c, 5);
    settle();
  });

  // ---- keyboard: it goes where the focus goes
  for (const c of cells)
    c.link?.addEventListener('focus', () => {
      if (!c.link!.matches(':focus-visible')) return;
      mouse.leads = false;
      send(c, 9);
    });

  // ---- it slides in from the left
  el.hidden = false;
  fitCanvas(ctx, (w) => {
    R = w / 2;
    measure();
  });

  const size = () => `${table.clientWidth} ${table.clientHeight}`;
  let last = size();
  new ResizeObserver(() => {
    if (size() === last) return;
    last = size();
    measure();
    send(on, 5);
    settle();
  }).observe(table, { box: 'border-box' }); // larger text only widens its margins

  measure();
  // It rests on the middle of the first strip.
  on = cells[Math.floor((cells.filter((c) => c.y === cells[0].y).length - 1) / 2)];
  send(on, 3.2);
  Object.assign(film, goal);
  if (!still) off.x = -over(film).x - R * 1.4;
  follow();
  move();
  for (const { thumb } of cells)
    if (thumb && !thumb.complete) thumb.addEventListener('load', () => (dirty = true));

  onFrame(table, (_, dt) => {
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
    const before = [film.x, film.y, glass.x, glass.y];
    const k = ease(speed);
    film.x += (goal.x - film.x) * k;
    film.y += (goal.y - film.y) * k;
    if (hand) {
      glass.x += (hand.x - glass.x) * ease(24);
      glass.y += (hand.y - glass.y) * ease(24);
    } else {
      off.x += (lean.x - off.x) * k;
      off.y += (lean.y - off.y) * k;
      follow();
    }
    if ([film.x, film.y, glass.x, glass.y].some((v, i) => Math.abs(v - before[i]) > 0.02)) dirty = true;
    if (!dirty) return;
    dirty = false;
    draw();
  });
}
