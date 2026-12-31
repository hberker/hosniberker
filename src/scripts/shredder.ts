/**
 * A photo that goes through a pasta shredder. It is cut into strips, every other strip
 * goes to a second pile, and the same again across: four smaller photos. This is the
 * shuffle that the C++ program does with every row and column of pixels. After five
 * passes 32 strips are back in their old order, and so is the photo.
 *
 * It hangs still until someone shreds it, and it is still again after each pass.
 */
import { compile, onFrame, reducedMotion, stay } from './frame';

const N = 32; // strips each way
const PASSES = Math.log2(N);
const CUT = 0.8; // seconds for one way
const APART = 0.03; // how far the two piles hang apart, in heights of the photo
const DIM = 0.93; // the light on the lower pile, for as long as they are apart

/** Where strip i goes: the even ones close up on the left, the odd ones on the right. */
const deal = (i: number) => (i >> 1) + (i & 1) * (N / 2);
const dealt = (strips: number[]) => {
  const next: number[] = [];
  strips.forEach((from, i) => (next[deal(i)] = from));
  return next;
};
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2);

const vertex = `
attribute vec2 at, from;
attribute float light;
uniform vec2 size;
uniform vec4 box;
varying vec2 uv;
varying float shine;
void main() {
  vec2 p = (box.xy + at * box.zw) / size;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1);
  uv = from;
  shine = light;
}`;

const fragment = `
precision mediump float;
varying vec2 uv;
varying float shine;
uniform sampler2D photo;
void main() { gl_FragColor = vec4(texture2D(photo, uv).rgb * shine, 1); }`;

export async function shredder(figure: HTMLElement) {
  const canvas = figure.querySelector('canvas')!;
  const photo = figure.querySelector('img')!;
  const scene = figure.closest<HTMLElement>('[data-scene]')!;
  const button = scene.querySelector<HTMLButtonElement>('[data-shred]')!;
  const says = scene.querySelector<HTMLElement>('[data-says]')!;
  const lines = JSON.parse(figure.dataset.lines!) as string[];
  const still = reducedMotion();

  const gl = canvas.getContext('webgl2', { antialias: true });
  const program = gl && (await compile(gl, vertex, fragment));
  if (!program) return stay(figure);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const spots = { size: at('size'), box: at('box') };

  // Four corners for each of the N x N pieces: place, piece of the photo, light.
  const SIZE = 5;
  const corners = new Float32Array(N * N * 4 * SIZE);
  const order = new Uint16Array(N * N * 6);
  for (let k = 0; k < N * N; k++) order.set([0, 1, 2, 2, 1, 3].map((v) => k * 4 + v), k * 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners.byteLength, gl.DYNAMIC_DRAW);
  [['at', 2, 0], ['from', 2, 8], ['light', 1, 16]].forEach(([name, size, offset]) => {
    const spot = gl.getAttribLocation(program, name as string);
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, size as number, gl.FLOAT, false, SIZE * 4, offset as number);
  });

  /* ------------------------------------------------------------------ state */
  let columns = [...Array(N).keys()]; // which column of the photo is in each place
  let rows = [...Array(N).keys()];
  let pass = 0; // how many there have been since the photo was whole
  let asked = 0; // and how many clicks
  let across = false; // the second half of a pass, when the rows are cut
  let t = 0; // how far through a cut it is
  let moving = false;
  let hangs = 1; // the piles are apart before the first cut, and together after it

  const strip = (s: number, base: number) => {
    const e = ease(t);
    const odd = s & 1;
    const apart = hangs ? 1 - e : Math.sin(Math.PI * t);
    const place = (s + (deal(s) - s) * e) / N;
    const slip = apart * APART * (odd ? -1 : 1);
    const light = odd ? 1 : 1 - (1 - DIM) * apart;
    for (let j = 0; j < N; j++) {
      for (let c = 0; c < 4; c++) {
        const [side, end] = [c & 1, c >> 1];
        const wide = place + side / N;
        const long = (j + end) / N + slip;
        const [column, row] = across ? [columns[j], rows[s]] : [columns[s], rows[j]];
        const i = (base + j) * 4 * SIZE + c * SIZE;
        corners[i] = across ? long : wide;
        corners[i + 1] = across ? wide : long;
        corners[i + 2] = (column + (across ? end : side)) / N;
        corners[i + 3] = (row + (across ? side : end)) / N;
        corners[i + 4] = light;
      }
    }
  };

  let W = 0;
  let box = [0, 0, 0, 0];
  const draw = () => {
    if (!W) return;
    let base = 0;
    // The odd strips pass over the even ones.
    for (const odd of [0, 1]) for (let s = odd; s < N; s += 2, base += N) strip(s, base);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, corners);
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
  };

  const fit = () => {
    const [outer, inner] = [canvas.getBoundingClientRect(), photo.getBoundingClientRect()];
    if (!outer.width) return;
    W = outer.width;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(outer.height * dpr);
    box = [inner.left - outer.left, inner.top - outer.top, inner.width, inner.height];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(spots.size, W, outer.height);
    gl.uniform4f(spots.box, box[0], box[1], box[2], box[3]);
    draw();
  };

  /** What a finished cut leaves behind. */
  const settle = () => {
    if (across) rows = dealt(rows);
    else columns = dealt(columns);
    t = hangs = 0;
    across = !across;
    if (across) return;
    says.textContent = lines[pass++];
    moving = asked > pass;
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
    moving = true;
    if (!still) return;
    settle();
    settle();
    draw();
  };

  /** Whether the pointer is on the photo. */
  const inside = (e: MouseEvent) => {
    const { left, top } = canvas.getBoundingClientRect();
    const [x, y] = [e.clientX - left - box[0], e.clientY - top - box[1]];
    return x > 0 && x < box[2] && y > -APART * box[3] && y < (1 + APART) * box[3];
  };

  /* ---------------------------------------------------------------- running */
  try {
    if (!photo.complete) await new Promise((done, failed) => Object.assign(photo, { onload: done, onerror: failed }));
    await photo.decode();
  } catch {
    return stay(figure);
  }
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
  canvas.addEventListener('pointermove', (e) => (canvas.style.cursor = inside(e) ? 'pointer' : ''));
  if (still) return;

  onFrame(figure, (_, dt) => {
    if (!moving) return;
    t = Math.min(1, t + (dt * Math.min(2, asked - pass)) / CUT); // faster while more are waiting
    if (t === 1) settle();
    draw();
  });
}
