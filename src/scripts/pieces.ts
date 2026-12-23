/**
 * C-Note's figure. The line comes in flat, and each piece on it does to the line
 * what it does to the sound. Take a piece out and the line runs on without it.
 */
import type { PieceId } from '../data/pieces';
import { fitCanvas, onFrame, reducedMotion } from './frame';
import { distort, synth, type Synth } from './synth';

const [SINE, DISTORTION, CHORUS, REVERB] = [0, 1, 2, 3];

export function pieces(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const ctx = stage.querySelector('canvas')!.getContext('2d')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-piece]')];
  const ids = buttons.map((b) => b.dataset.piece as PieceId);
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const says = root.querySelector<HTMLElement>('[data-says]')!;
  const css = getComputedStyle(root);
  const [cloud, brick] = ['--cloud', '--brick'].map((n) => css.getPropertyValue(n).trim());
  const still = reducedMotion();
  if (matchMedia('(hover: none)').matches)
    says.textContent = 'Tap a piece to take it out of the chain.';

  const narrow = matchMedia('(max-width: 45rem)'); // as in Pieces.astro
  let [W, H, vertical, axis, half] = [0, 0, false, 0, 0];
  let centers: number[] = [];
  const goal = [1, 1, 1, 1];
  const mix = [1, 1, 1, 1];
  let loud = 0;
  let sound: Synth | undefined;
  const chain = () => new Set(ids.filter((_, i) => goal[i]));

  root.toggleAttribute('data-live', true);

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    vertical = narrow.matches;
    const box = stage.getBoundingClientRect();
    // The tile's own box, not the drop it makes when it is taken out.
    const boxes = buttons.map((b) => b.parentElement!.getBoundingClientRect());
    const svg = buttons[0].querySelector('svg')!;
    half = svg.clientWidth / 1.17 / 2;
    centers = boxes.map((li) =>
      vertical ? li.top - box.top + svg.clientHeight / 2 : li.left - box.left + half
    );
    axis = vertical
      ? boxes[0].left - box.left + half
      : boxes[0].top - box.top + svg.clientHeight / 2;
    draw(0);
  };

  /** How much of piece k the line has been through by the time it gets to s. */
  const through = (k: number, s: number) => {
    const u = Math.min(1, Math.max(0, (s - centers[k] + half * 0.7) / (half * 1.4)));
    return u * u * (3 - 2 * u) * mix[k];
  };

  function draw(t: number) {
    const length = vertical ? H : W;
    const amp = (vertical ? 30 : Math.min(54, half * 0.72)) * (0.72 + 0.28 * loud);
    const k = (Math.PI * 2) / (vertical ? 30 : Math.max(34, W / 34));
    const speed = 2.2 + loud * 5;
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = ctx.lineCap = 'round';

    // While it plays, every note runs down the line from the wave that made it.
    const pulse = (s: number) =>
      sound && loud > 0.01 ? 1 - loud * (1 - sound.level((s - centers[SINE]) / 760)) : 1;

    const trace = (detune: number, lag: number, swell: number) => {
      ctx.beginPath();
      for (let s = -4; s <= length + 4; s += 2) {
        const a = through(SINE, s) * amp;
        let d = 0;
        if (a > 0.05) {
          const c = through(CHORUS, s);
          const r = through(REVERB, s);
          const phase =
            k * s - t * speed + detune * c * (1.1 + (s - centers[CHORUS]) * k * 0.055) - lag * r;
          d = distort(pulse(s - lag * 90) * Math.sin(phase), through(DISTORTION, s)) * a * (1 + swell * r);
        }
        const [x, y] = vertical ? [axis + d, s] : [s, axis + d];
        s === -4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    // The room behind the note, then the two detuned voices, then the note.
    const [voices, room] = [mix[CHORUS] * mix[SINE], mix[REVERB] * mix[SINE]];
    ctx.strokeStyle = brick;
    ctx.lineWidth = 1.25;
    for (let e = 4; e >= 1 && room > 0.01; e--) {
      clipAfter(centers[REVERB]);
      ctx.globalAlpha = room * 0.5 * 0.72 ** (e - 1);
      trace(0, e * 0.5, e * 0.13);
      ctx.restore();
    }
    if (voices > 0.01) {
      clipAfter(centers[CHORUS]);
      ctx.globalAlpha = voices * 0.85;
      ctx.lineWidth = 1.6;
      trace(1, 0, 0);
      trace(-1, 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = cloud;
    ctx.lineWidth = W < 600 ? 2 : 2.5;
    trace(0, 0, 0);
  }

  function clipAfter(s: number) {
    ctx.save();
    ctx.beginPath();
    vertical ? ctx.rect(0, s, W, H) : ctx.rect(s, 0, W, H);
    ctx.clip();
  }

  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      goal[i] = goal[i] ? 0 : 1;
      b.setAttribute('aria-pressed', String(!!goal[i]));
      sound?.set(chain());
      says.textContent = b.dataset[goal[i] ? 'added' : 'removed']!;
      if (still) {
        mix[i] = goal[i];
        draw(0);
      }
    })
  );

  play.addEventListener('click', () => {
    if (sound) return sound.stop();
    sound = synth(chain(), () => {
      sound = undefined;
      play.setAttribute('aria-pressed', 'false');
      play.textContent = 'Play it';
    });
    play.setAttribute('aria-pressed', 'true');
    play.textContent = 'Stop';
    says.textContent = 'The start of Für Elise, from the app’s songbook.';
  });
  // Nobody wants to hunt for the thing that is making noise.
  new IntersectionObserver(([e]) => !e.isIntersecting && sound?.stop()).observe(root);
  document.addEventListener('visibilitychange', () => document.hidden && sound?.stop());

  fitCanvas(ctx, resize);
  document.fonts.ready.then(() => resize(W, H));
  if (still) return;

  let clock = 0;
  onFrame(stage, (_, dt) => {
    clock += dt;
    loud += ((sound && goal[SINE] ? 1 : 0) - loud) * Math.min(1, dt * 4);
    goal.forEach((g, i) => (mix[i] += (g - mix[i]) * Math.min(1, dt * 6)));
    draw(clock);
  });
}
