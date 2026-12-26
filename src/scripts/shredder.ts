/**
 * A photo that goes through a pasta shredder. It is cut into strips, every other strip
 * goes to a second pile, and the same again across: four smaller photos. This is the
 * shuffle that the C++ program does with every row and column of pixels. After five
 * passes 32 strips are back in their old order, and so is the photo.
 */
import { compile, onFirstView, onFrame, reducedMotion, rgb, stay } from './frame';

const N = 32; // strips each way
const PASSES = Math.log2(N);
const CUT = 1.55; // seconds for one way
const PARTED = 0.27; // how far into the first cut it hangs until someone shreds it
const SHADE = 0.28;

/** Where strip i goes: the even ones close up on the left, the odd ones on the right. */
const deal = (i: number) => (i >> 1) + (i & 1) * (N / 2);
const dealt = (strips: number[]) => {
  const next: number[] = [];
  strips.forEach((from, i) => (next[deal(i)] = from));
  return next;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2);

const vertex = `
attribute vec2 at, from;
attribute float light, up;
uniform vec2 size, shift;
uniform vec4 box;
uniform float lying; // 1 for the shadow on the paper, 0 for the one on other strips
varying vec2 uv;
varying float shine;
void main() {
  vec2 p = (box.xy + shift * mix(up, 1. - up, lying) + at * box.zw) / size;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1);
  uv = from;
  shine = light;
}`;

const fragment = `
precision mediump float;
varying vec2 uv;
varying float shine;
uniform sampler2D photo;
uniform vec4 shadow;
void main() {
  gl_FragColor = shadow.a > 0. ? vec4(shadow.rgb * shadow.a, shadow.a) : vec4(texture2D(photo, uv).rgb * shine, 1);
}`;

export async function shredder(figure: HTMLElement) {
  const canvas = figure.querySelector('canvas')!;
  const photo = figure.querySelector('img')!;
  const scene = figure.closest<HTMLElement>('[data-scene]')!;
  const button = scene.querySelector<HTMLButtonElement>('[data-shred]')!;
  const says = scene.querySelector<HTMLElement>('[data-says]')!;
  const lines = JSON.parse(figure.dataset.lines!) as string[];
  const still = reducedMotion();
  const css = getComputedStyle(figure);
  const [dark, paper] = ['--text', '--ground'].map((name) => rgb(css.getPropertyValue(name)));
  const shadow = paper.map((v, i) => v + (dark[i] - v) * SHADE);

  const gl = canvas.getContext('webgl2', { antialias: true });
  const program = gl && (await compile(gl, vertex, fragment));
  if (!program) return stay(figure);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const spots = { size: at('size'), box: at('box'), shift: at('shift'), shadow: at('shadow'), lying: at('lying') };

  // Four corners for each of the N x N pieces: place, piece of the photo, light, height.
  const corners = new Float32Array(N * N * 4 * 6);
  const order = new Uint16Array(N * N * 6);
  for (let k = 0; k < N * N; k++) order.set([0, 1, 2, 2, 1, 3].map((v) => k * 4 + v), k * 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners.byteLength, gl.DYNAMIC_DRAW);
  [['at', 2, 0], ['from', 2, 8], ['light', 1, 16], ['up', 1, 20]].forEach(([name, size, offset]) => {
    const spot = gl.getAttribLocation(program, name as string);
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, size as number, gl.FLOAT, false, 24, offset as number);
  });

  /* ------------------------------------------------------------------ state */
  let columns = [...Array(N).keys()]; // which column of the photo is in each place
  let rows = [...Array(N).keys()];
  let pass = 0; // how many there have been since the photo was whole
  let asked = 0; // and how many clicks
  let across = false; // the second half of a pass, when the rows are cut
  let t = still ? PARTED : 0;
  let goal = PARTED;
  let pace = 1;
  let clock = 0;
  const stir = new Float32Array(N); // strips that the pointer has just run through

  const strip = (s: number, base: number) => {
    const on = clamp(t * 1.35 - (0.35 * s) / N);
    const e = ease(on);
    const up = Math.sin(Math.PI * on) + stir[s] * 0.5;
    const odd = s & 1;
    const light = 1 - (odd ? 0 : 0.26) * Math.min(1, up);
    const place = (s + (deal(s) - s) * e) / N;
    const drop = up * (odd ? -0.085 : 0.05) * (1 + 0.5 * Math.sin(s * 2.3));
    // The way a strip bends, from one end to the other.
    const bend = (v: number) => up * 0.034 * Math.sin(v * 8.6 + s * 1.7 + clock * 1.5) * (0.35 + v);
    for (let j = 0; j < N; j++) {
      const [a, b] = [j / N, (j + 1) / N];
      const [ends, lengths] = [[bend(a), bend(b)], [a + drop, b + drop]];
      for (let c = 0; c < 4; c++) {
        const [side, end] = [c & 1, c >> 1];
        const wide = place + side / N + ends[end];
        const long = lengths[end];
        const [column, row] = across ? [columns[j], rows[s]] : [columns[s], rows[j]];
        const i = (base + j) * 24 + c * 6;
        corners[i] = across ? long : wide;
        corners[i + 1] = across ? wide : long;
        corners[i + 2] = (column + (across ? end : side)) / N;
        corners[i + 3] = (row + (across ? side : end)) / N;
        corners[i + 4] = light;
        corners[i + 5] = odd ? Math.min(1, up) : 0;
      }
    }
  };

  let [W, H, dpr] = [0, 0, 1];
  let box = [0, 0, 0, 0];
  const draw = () => {
    if (!W) return;
    let base = 0;
    for (const odd of [0, 1]) for (let s = odd; s < N; s += 2, base += N) strip(s, base);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, corners);
    const lift = box[2] * 0.012;
    const half = N * N * 3; // corners in it, two bytes each
    const shade = (lying: 0 | 1, count: number, from: number) => {
      if (lying) gl.uniform4f(spots.shadow, shadow[0], shadow[1], shadow[2], 1);
      else gl.uniform4f(spots.shadow, dark[0], dark[1], dark[2], SHADE);
      gl.uniform1f(spots.lying, lying);
      gl.uniform2f(spots.shift, lift * 0.7, lift);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2);
    };
    const strips = (from: number) => {
      gl.uniform4f(spots.shadow, 0, 0, 0, 0);
      gl.uniform2f(spots.shift, 0, 0);
      gl.drawElements(gl.TRIANGLES, half, gl.UNSIGNED_SHORT, from * 2);
    };
    // The even strips lie on the paper, and the odd ones pass over them.
    shade(1, half * 2, 0);
    strips(0);
    shade(0, half, half);
    strips(half);
  };

  const fit = () => {
    const [outer, inner] = [canvas.getBoundingClientRect(), photo.getBoundingClientRect()];
    if (!outer.width) return;
    [W, H] = [outer.width, outer.height];
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    box = [inner.left - outer.left, inner.top - outer.top, inner.width, inner.height];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(spots.size, W, H);
    gl.uniform4f(spots.box, box[0], box[1], box[2], box[3]);
    draw();
  };

  /** What a finished cut leaves behind. */
  const settle = () => {
    if (across) rows = dealt(rows);
    else columns = dealt(columns);
    t = 0;
    if (!across) {
      across = true;
      goal = 1;
      return;
    }
    across = false;
    says.textContent = lines[pass++];
    goal = asked > pass ? 1 : 0;
    label();
  };

  /** The button counts the clicks that are left, and then asks for patience. */
  const label = () => {
    const left = PASSES - asked;
    const count = left && asked ? `${left} to go` : '';
    const wait = !left && pass < PASSES;
    button.textContent = count || (wait ? 'Wait for it' : 'Shred it');
    button.toggleAttribute('aria-label', !!count);
    if (count) button.setAttribute('aria-label', `Shred it, ${count}`);
    button.setAttribute('aria-disabled', String(wait));
  };

  /** A click while it is cutting counts as well, up to the whole photo. */
  const shred = () => {
    if (asked === PASSES) {
      if (pass < PASSES) return;
      asked = pass = 0;
    }
    asked++;
    label();
    goal = 1;
    if (!still) return;
    settle();
    settle();
    draw();
  };

  /** Where the pointer is on the photo, from 0 to 1 each way, if it is on it. */
  const inside = (e: MouseEvent) => {
    const outer = canvas.getBoundingClientRect();
    const [x, y] = [(e.clientX - outer.left - box[0]) / box[2], (e.clientY - outer.top - box[1]) / box[3]];
    return x > -0.02 && x < 1.02 && y > -0.06 && y < 1.06 ? { x, y } : undefined;
  };

  /* ---------------------------------------------------------------- running */
  const start = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fit();
    new ResizeObserver(fit).observe(figure);
    canvas.addEventListener('webglcontextlost', () => stay(figure));
    button.addEventListener('click', shred);
    canvas.addEventListener('click', (e) => inside(e) && shred());
    if (still) return;

    let seen = false;
    onFirstView(figure, () => (seen = true), 0.6);
    canvas.addEventListener('pointermove', (e) => {
      const on = inside(e);
      canvas.style.cursor = on ? 'pointer' : '';
      if (!on || e.pointerType === 'touch') return;
      const near = (across ? on.y : on.x) * N;
      const push = Math.min(1, Math.hypot(e.movementX, e.movementY) / 24);
      for (let s = 0; s < N; s++) stir[s] = Math.min(1, stir[s] + push * Math.exp(-(((s + 0.5 - near) / 1.6) ** 2)));
    });
    onFrame(figure, (_, dt) => {
      if (!seen && goal !== 1) return;
      clock += dt;
      // Faster while clicks are waiting, and slow again for the last one
      pace += (1 + 0.9 * Math.max(0, asked - pass - 1) - pace) * (1 - Math.exp(-dt * 5));
      if (t < goal) {
        t = Math.min(goal, t + (dt * pace) / CUT);
        if (t >= 1) settle();
      }
      let busy = t > 0;
      for (let s = 0; s < N; s++) {
        stir[s] *= Math.exp(-dt * 2.2);
        if (stir[s] > 0.004) busy = true;
        else stir[s] = 0;
      }
      if (busy || quiet++ < 2) draw();
      if (busy) quiet = 0;
    });
  };
  let quiet = 0;
  try {
    if (!photo.complete) await new Promise((done, failed) => Object.assign(photo, { onload: done, onerror: failed }));
    await photo.decode();
  } catch {
    return stay(figure);
  }
  start();
}
