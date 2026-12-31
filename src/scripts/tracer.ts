/**
 * The ray tracer, moved from C++ to the graphics card. trace() goes through a ray the
 * way the original does, which follows the lesson "Introduction to Ray Tracing" on
 * scratchapixel.com: the nearest thing it hits, a mirrored ray, a bent one and a last
 * look toward the light, five bounces deep. New is that light and sky are printed in flat
 * steps, like the inks of a poster. It draws only when something has moved.
 */
import { compile, onFirstView, reducedMotion, rgb, stay } from './frame';

const FOCAL = 1.42; // in widths of the stretch with the balls
const FIELD = 0.32; // from the horizon to the bottom, in the same
const GROUND = -2.7; // the camera is at 0
const SUN = { z: 17, r: 0.95, x: -3.4, y: 3 };

type Vec3 = [number, number, number];
type Stuff = 'paint' | 'mirror' | 'glass';
const NEXT: Record<Stuff, Stuff> = { paint: 'mirror', mirror: 'glass', glass: 'paint' };
/** How much it mirrors, how much it lets through, and how much of that head-on. */
const KIND: Record<Stuff, Vec3> = { paint: [0, 0, 0], mirror: [1, 0, 0.72], glass: [1, 0.92, 0.1] };

const vertex = `#version 300 es
layout(location = 0) in vec2 at;
void main() { gl_Position = vec4(at, 0, 1); }`;

const fragment = `#version 300 es
precision highp float;
const int DEPTH = 5, BALLS = 4;
const float STEPS = 4.;
uniform vec4 ball[BALLS]; // the first one is the sun
uniform vec3 paint[BALLS], shade[BALLS], kind[BALLS], fieldPaint, fieldShade, sky[7];
uniform vec4 view; // middle, height, horizon and focal length, in pixels
uniform int rays;
out vec4 color;

/** In flat steps from the horizon up. The fourth is the ink of the row, which the picture
    keeps to its top. Only a ball sees the ones above it. */
vec3 above(vec3 way, bool direct) {
  float low = way.y / pow(dot(way.xz * way.xz, way.xz * way.xz), .25), high = way.y;
  return sky[low < .05 ? 0 : low < .115 ? 1 : low < .195 ? 2 : direct || high < .38 ? 3 : high < .6 ? 4 : high < .82 ? 5 : 6];
}

bool hitBall(vec3 from, vec3 way, vec4 b, out float near, out float far) {
  vec3 l = b.xyz - from;
  float along = dot(l, way), off = dot(l, l) - along * along;
  if (along < 0. || off > b.w * b.w) return false;
  float half_ = sqrt(b.w * b.w - off);
  near = along - half_;
  far = along + half_;
  return true;
}

bool hitField(vec3 from, vec3 way, out float near) {
  if (abs(way.y) <= 1e-4) return false;
  near = (${GROUND.toFixed(2)} - from.y) / way.y;
  return near > 1e-4;
}

vec3 trace(vec3 way) {
  vec3 sum = vec3(0), From[8], Way[8], Share[8];
  int Depth[8], n = 1;
  From[0] = vec3(0); Way[0] = way; Share[0] = vec3(1); Depth[0] = 0;

  for (int i = 0; i < 40 && n > 0; i++) {
    n--;
    vec3 from = From[n], share = Share[n];
    int depth = Depth[n], hit = -2;
    way = Way[n];
    float nearest = 1e20, near, far;
    bool field = hitField(from, way, near);
    if (field) { nearest = near; hit = -1; }
    for (int k = 0; k < BALLS; k++) {
      if (k == 0 && depth == 0 && field) continue; // it sets behind the field
      if (!hitBall(from, way, ball[k], near, far)) continue;
      if (near < 0.) near = far;
      if (near < nearest) { nearest = near; hit = k; }
    }
    if (hit == -2) { sum += share * above(way, depth == 0); continue; }
    if (hit == 0) { sum += share * paint[0]; continue; }

    vec3 at = from + way * nearest;
    vec3 up = hit < 0 ? vec3(0, 1, 0) : normalize(at - ball[hit].xyz);
    vec3 lit = hit < 0 ? fieldPaint : paint[hit], dark = hit < 0 ? fieldShade : shade[hit];
    vec3 is = hit < 0 ? vec3(0) : kind[hit];
    bool inside = dot(way, up) > 0.;
    if (inside) up = -up;

    if (is.x > 0. && depth < DEPTH) {
      float facing = -dot(way, up), back = mix(pow(1. - facing, 3.), 1., is.z);
      sum += share * dark;
      if (n < 8) {
        From[n] = at + up * 1e-3; Way[n] = reflect(way, up);
        Share[n] = share * back * lit; Depth[n] = depth + 1; n++;
      }
      vec3 bent = refract(way, up, inside ? 1.1 : 1. / 1.1);
      if (is.y > 0. && n < 8 && dot(bent, bent) > 0.) {
        From[n] = at - up * 1e-3; Way[n] = bent;
        Share[n] = share * (1. - back) * is.y * lit; Depth[n] = depth + 1; n++;
      }
      continue;
    }

    vec3 toSun = ball[0].xyz - at, light = normalize(toSun), off = at + up * 1e-3;
    float bright = max(0., dot(up, light)), reach = length(toSun);
    if (hitField(off, light, near) && near < reach) bright = 0.;
    for (int k = 1; k < BALLS; k++) if (hitBall(off, light, ball[k], near, far) && near < reach) bright = 0.;
    sum += share * mix(dark, lit, floor(bright * STEPS + .5) / STEPS);
  }
  return sum;
}

void main() {
  vec2 corner = vec2(gl_FragCoord.x, view.y - gl_FragCoord.y) - .5;
  vec3 sum = vec3(0);
  for (int i = 0; i < rays * rays; i++) {
    vec2 at = corner + (vec2(i % rays, i / rays) + .5) / float(rays);
    vec3 way = normalize(vec3((at.x - view.x) / view.w, (view.z - at.y) / view.w, -1));
    sum += min(vec3(1), trace(way));
  }
  color = vec4(sum / float(rays * rays), 1);
}`;

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

export async function tracer(figure: HTMLElement) {
  const canvas = figure.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const program = gl && (await compile(gl, vertex, fragment));
  if (!program) return stay(figure);

  const scene = figure.closest<HTMLElement>('[data-scene]')!;
  const says = scene.querySelector<HTMLElement>('[data-says]')!;
  const words = scene.querySelector<HTMLElement>('.words')!;
  const knob = figure.querySelector<HTMLButtonElement>('[data-sun]')!;
  const css = getComputedStyle(figure);
  const ink = (name: string) => rgb(css.getPropertyValue(name));
  const still = reducedMotion();
  const click = matchMedia('(hover: none)').matches ? 'tap' : 'click';
  const Click = click[0].toUpperCase() + click.slice(1);
  const hint = says.textContent!.trim().replace('click', click);
  says.textContent = hint;

  const balls = [...figure.querySelectorAll<HTMLButtonElement>('[data-ball]')].map((button) => {
    const [x, z, r] = button.dataset.ball!.split(' ').map(Number);
    // `hop` is how far it is through a jump, from 0 to 1, that began at `since`.
    return { button, x, z, r, y: GROUND + r, stuff: button.dataset.stuff as Stuff, next: '' as Stuff | '', hop: 0, since: 0 };
  });

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const spots = { ball: at('ball'), paint: at('paint'), shade: at('shade'), kind: at('kind'), view: at('view'), rays: at('rays') };
  gl.uniform3fv(at('sky'), ['--sky-1', '--sky-2', '--sky-3', '--ground', '--sky-5', '--sky-6', '--sky-7'].flatMap(ink));
  gl.uniform3fv(at('fieldPaint'), ink('--field'));
  gl.uniform3fv(at('fieldShade'), ink('--field-shade'));

  /* ---------------------------------------------------------------- drawing */
  const sun = { x: SUN.x, y: still ? SUN.y : GROUND - 0.4 };
  let goal: { x: number; y: number; from: { x: number; y: number }; since: number; time: number } | undefined;
  let [W, H, dpr, frame, settle] = [0, 0, 1, 0, 0];
  let [middle, horizon, focal] = [0, 0, 1]; // of the picture, in pixels

  const highest = () => ((horizon - 10) / focal) * SUN.z - SUN.r;
  const widest = () => ((W - middle) / focal) * SUN.z - SUN.r * 0.55;

  /** Between the edge of the sun and that of a ball, as it looks from here. Below 0 they overlap. */
  const apart = (b: { x: number; y: number; z: number; r: number }) =>
    Math.hypot(sun.x / SUN.z - b.x / b.z, sun.y / SUN.z - b.y / b.z) - SUN.r / SUN.z - b.r / b.z;

  /**
   * How much farther away the sun is than usual. It lights the balls from the front, but it
   * goes behind the ones that it meets: first beside them, then around the back of them. As
   * it grows by as much, it looks the same from here.
   */
  const away = () => {
    const [x, y, r] = [sun.x / SUN.z, sun.y / SUN.z, SUN.r / SUN.z];
    let far = SUN.z;
    for (const b of balls) {
      if (b.z + b.r + SUN.r < SUN.z) continue;
      const near = clamp(1 - apart(b) / 0.1, 0, 1);
      // How far away it is when the two touch
      const R = b.r * 1.02;
      const p = x * b.x + y * b.y + b.z + R * r;
      const q = x * x + y * y + 1 - r * r;
      const touch = (p + Math.sqrt(Math.max(0, p * p - q * (b.x ** 2 + b.y ** 2 + b.z ** 2 - R * R)))) / q;
      far = Math.max(far, SUN.z + (touch - SUN.z) * near * near * (3 - 2 * near));
    }
    return far / SUN.z;
  };

  const draw = (rays: number) => {
    if (!W) return;
    const far = away();
    const all = [
      { x: sun.x * far, y: sun.y * far, z: SUN.z * far, r: SUN.r * far, kind: KIND.paint, paint: ink('--sun'), shade: ink('--sun') },
      ...balls.map((b, i) => ({
        ...b,
        y: b.y + b.r * 3 * b.hop * (1 - b.hop),
        kind: KIND[b.stuff],
        paint: b.stuff === 'paint' ? ink(`--ball-${i + 1}`) : ink(`--${b.stuff}`),
        shade: b.stuff === 'paint' ? ink(`--ball-${i + 1}-shade`) : ink(`--${b.stuff}-shade`),
      })),
    ];
    gl.uniform4fv(spots.ball, all.flatMap((b) => [b.x, b.y, -b.z, b.r]));
    gl.uniform3fv(spots.kind, all.flatMap((b) => b.kind));
    gl.uniform3fv(spots.paint, all.flatMap((b) => b.paint));
    gl.uniform3fv(spots.shade, all.flatMap((b) => b.shade));
    gl.uniform4f(spots.view, middle * dpr, canvas.height, horizon * dpr, focal * dpr);
    gl.uniform1i(spots.rays, rays);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Puts a round button over what is drawn of a ball. */
  const place = (el: HTMLElement, b: { x: number; y: number; z: number; r: number }) => {
    const scale = focal / b.z;
    el.style.setProperty('--x', `${middle + b.x * scale}px`);
    el.style.setProperty('--y', `${horizon - b.y * scale}px`);
    el.style.setProperty('--r', `${b.r * scale * 1.015}px`);
  };

  const tick = (ms: number) => {
    if (goal) {
      goal.since ||= ms;
      const t = Math.min(1, (ms - goal.since) / 1000 / goal.time);
      const e = 1 - (1 - t) ** 3;
      sun.x = goal.from.x + (goal.x - goal.from.x) * e;
      sun.y = goal.from.y + (goal.y - goal.from.y) * e;
      if (t === 1) {
        goal = undefined;
        arrive();
      }
      place(knob, { ...sun, z: SUN.z, r: SUN.r });
    }
    for (const b of balls) {
      if (!b.hop) continue;
      b.since ||= ms;
      b.hop = Math.min(1, 0.001 + (ms - b.since) / 550);
      if (b.next && b.hop >= 0.5) [b.stuff, b.next] = [b.next, ''];
      if (b.hop === 1) b.hop = b.since = 0;
    }
    draw(dpr >= 2 ? 1 : 2);
    const moving = goal || balls.some((b) => b.hop);
    frame = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) rest();
  };
  const move = () => {
    clearTimeout(settle);
    frame ||= requestAnimationFrame(tick);
  };
  /** Once nothing moves, the same picture again with nine rays to a pixel. */
  const rest = () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => draw(3), 90);
  };

  let grip: { x: number; y: number } | undefined; // where it is held, from its middle

  /** Whether the sun is out of sight, behind a ball that isn't glass. */
  const eclipse = () => balls.some((b) => (b.next || b.stuff) !== 'glass' && apart(b) < (-2 * SUN.r) / SUN.z);
  let gone = false;
  /** Once the sun has stopped. */
  const arrive = () => {
    if (gone === (gone = eclipse())) return;
    says.textContent = gone ? `That’s an eclipse. ${Click} the sky to call the sun back.` : hint;
  };

  const sunTo = (x: number, y: number, time = 0) => {
    [x, y] = [clamp(x, -widest(), widest()), clamp(y, -SUN.r * 0.35, highest())];
    if (time && !still) goal = { x, y, from: { ...sun }, since: 0, time };
    else {
      goal = undefined;
      Object.assign(sun, { x, y });
      place(knob, { ...sun, z: SUN.z, r: SUN.r });
      if (!grip) arrive();
    }
    move();
  };

  const fit = () => {
    const box = figure.getBoundingClientRect();
    if (!box.width || (box.width === W && box.height === H)) return;
    [W, H] = [box.width, box.height];
    // Where the words stand in the sky, the picture is what is beside them.
    const land = parseFloat(css.getPropertyValue('--land'));
    const from = land ? words.getBoundingClientRect().right - box.left + 24 : 0;
    const field = land || W * FIELD;
    [middle, horizon, focal] = [(from + W) / 2, H - field, Math.min(W - from, field / FIELD) * FOCAL];
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const b of balls) place(b.button, b);
    place(knob, { ...sun, z: SUN.z, r: SUN.r });
    draw(1);
    rest();
  };
  fit();
  new ResizeObserver(fit).observe(figure);
  canvas.addEventListener('webglcontextlost', () => stay(figure));

  /* ---------------------------------------------------------------- using it */
  let touched = false; // anything, by the visitor
  let moved = false; // the sun
  onFirstView(figure, () => !touched && !still && sunTo(SUN.x, Math.min(SUN.y, highest()), 2.6), 0.55);

  const world = (e: { clientX: number; clientY: number }) => {
    const box = figure.getBoundingClientRect();
    const scale = SUN.z / focal;
    return { x: (e.clientX - box.left - middle) * scale, y: (horizon - (e.clientY - box.top)) * scale };
  };

  knob.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    touched = moved = true;
    const p = world(e);
    grip = { x: sun.x - p.x, y: sun.y - p.y };
    knob.setPointerCapture(e.pointerId);
    knob.toggleAttribute('data-held', true);
  });
  knob.addEventListener('pointermove', (e) => {
    if (!grip) return;
    const p = world(e);
    sunTo(p.x + grip.x, p.y + grip.y);
  });
  const release = () => {
    grip = undefined;
    knob.toggleAttribute('data-held', false);
    arrive();
  };
  knob.addEventListener('pointerup', release);
  knob.addEventListener('pointercancel', release);
  knob.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!step) return;
    e.preventDefault();
    touched = moved = true;
    const from = goal ?? sun;
    sunTo(from.x + step[0] * 0.6, from.y + step[1] * 0.6, 0.25);
  });

  // Anywhere else calls the sun over, and the sky goes on behind the words.
  scene.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a, button') || String(getSelection())) return;
    touched = moved = true;
    const p = world(e);
    sunTo(p.x, p.y, 0.7);
  });

  for (const b of balls) {
    b.button.addEventListener('click', () => {
      const next = NEXT[b.next || b.stuff];
      touched = true;
      if (sun.y < 0 && !goal && !moved) sunTo(SUN.x, SUN.y, 1.2);
      if (still) b.stuff = next;
      else {
        b.next = next;
        if (!b.hop) b.hop = 0.001;
        else if (b.hop >= 0.5) [b.stuff, b.next] = [next, ''];
      }
      b.button.dataset.stuff = next;
      gone = eclipse();
      says.textContent = b.button.dataset[next]! + (gone ? ` ${Click} the sky for the sun.` : moved ? '' : ' Drag the sun, too.');
      move();
    });
  }
}
