/** Shared by every live figure: draw only while on screen, and only if asked. */

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Calls `draw(seconds)` once per animation frame while `el` is in or near the
 * viewport and the tab is visible. Returns a stop function.
 */
export function onFrame(el: Element, draw: (t: number, dt: number) => void) {
  let raf = 0;
  let seen = false;
  let last = 0;

  const tick = (ms: number) => {
    const t = ms / 1000;
    draw(t, last ? Math.min(0.05, t - last) : 0);
    last = t;
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    const run = seen && !document.hidden;
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver((entries) => {
    seen = entries.at(-1)!.isIntersecting; // it can leave and come back in one go, and the last one counts
    sync();
  });
  io.observe(el);
  document.addEventListener('visibilitychange', sync);
  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', sync);
    seen = false;
    sync();
  };
}

/** Runs `fn` the first time that much of `el` is in view, or as much as fits. */
export function onFirstView(el: Element, fn: () => void, threshold = 0.45) {
  const fits = innerHeight / Math.max(1, el.getBoundingClientRect().height);
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { threshold: Math.min(threshold, fits * 0.7) }
  );
  io.observe(el);
}

/** Runs `fn` once `el` is a window's height away, for what takes a while to set up. */
export function onNear(el: Element, fn: () => void) {
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { rootMargin: '100% 0px' }
  );
  io.observe(el);
}

/** Sizes a canvas to its box in device pixels, now and whenever the box changes. */
export function fitCanvas(ctx: CanvasRenderingContext2D, onResize: (w: number, h: number) => void) {
  const { canvas } = ctx;
  let [lastW, lastH] = [0, 0];
  const fit = () => {
    const dpr = Math.min(2.5, devicePixelRatio || 1);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || (w === lastW && h === lastH)) return;
    [lastW, lastH] = [w, h];
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize(w, h);
  };
  fit();
  new ResizeObserver(fit).observe(canvas);
}

/**
 * Compiles the two shaders of a figure, beside everything else where the browser knows
 * how to. Undefined if it can't compile them at all.
 */
export async function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const beside = gl.getExtension('KHR_parallel_shader_compile');
  while (beside && !gl.getProgramParameter(program, beside.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  return program;
}

/** A colour from the stylesheet, `#rrggbb`, as the three numbers a shader takes. */
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255);

/** Without the graphics card a figure is a still picture, and there is nothing to use. */
export function stay(figure: HTMLElement) {
  figure.toggleAttribute('data-live', false);
  figure.querySelector('.without-js')?.classList.remove('without-js');
  figure.closest('[data-scene]')!.querySelectorAll('.needs-js').forEach((el) => el.remove());
}
