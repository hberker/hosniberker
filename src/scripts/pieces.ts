/**
 * C-Note's figure. The line comes in flat, and each piece on it does to the line
 * what it does to the sound. Take a piece out and the line runs on without it.
 */
import { audio } from './audio';
import { fitCanvas, onFrame, reducedMotion } from './frame';

const [SINE, LFO, CHORUS, REVERB] = [0, 1, 2, 3];

export function pieces(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const ctx = stage.querySelector('canvas')!.getContext('2d')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-piece]')];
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
  let sound: ReturnType<typeof chain> | undefined;

  root.toggleAttribute('data-live', true);

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    vertical = narrow.matches;
    const box = stage.getBoundingClientRect();
    const tiles = buttons.map((b) => {
      // The tile's own box, not the drop it makes when it is taken out.
      const li = b.parentElement!.getBoundingClientRect();
      const size = parseFloat(css.getPropertyValue('--tile')) || 0;
      return { li, size };
    });
    const svg = buttons[0].querySelector('svg')!;
    const side = svg.clientWidth / 1.17 || tiles[0].size;
    half = side / 2;
    centers = tiles.map(({ li }) =>
      vertical ? li.top - box.top + svg.clientHeight / 2 : li.left - box.left + half
    );
    axis = vertical
      ? tiles[0].li.left - box.left + half
      : tiles[0].li.top - box.top + svg.clientHeight / 2;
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

    const trace = (detune: number, lag: number, swell: number) => {
      ctx.beginPath();
      for (let s = -4; s <= length + 4; s += 2) {
        const a = through(SINE, s) * amp;
        let d = 0;
        if (a > 0.05) {
          const tremolo =
            1 - 0.88 * through(LFO, s) * (0.5 - 0.5 * Math.cos((k / 5.5) * s - t * speed * 0.36));
          const c = through(CHORUS, s);
          const r = through(REVERB, s);
          const phase =
            k * s - t * speed + detune * c * (1.1 + (s - centers[CHORUS]) * k * 0.055) - lag * r;
          const spread = 1 + swell * r;
          d = a * tremolo * spread * Math.sin(phase);
          // Echoes fill the gaps the tremolo leaves.
          if (lag) d += a * 0.42 * r * Math.sin(phase - lag * 0.6) * (1 - tremolo);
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
      sound?.set(goal);
      says.textContent = b.dataset[goal[i] ? 'added' : 'removed']!;
      if (still) {
        mix[i] = goal[i];
        draw(0);
      }
    })
  );

  const stop = () => {
    sound?.stop();
    sound = undefined;
    play.setAttribute('aria-pressed', 'false');
    play.textContent = 'Play it';
  };
  play.addEventListener('click', () => {
    if (sound) return stop();
    sound = chain(goal);
    play.setAttribute('aria-pressed', 'true');
    play.textContent = 'Stop';
  });
  // Nobody wants to hunt for the thing that is making noise.
  new IntersectionObserver(([e]) => !e.isIntersecting && stop()).observe(root);
  document.addEventListener('visibilitychange', () => document.hidden && stop());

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

/** The same four pieces as Web Audio nodes, looping a short figure. */
function chain(on: number[]) {
  const { ac, out } = audio();
  const now = ac.currentTime;
  const gain = (value: number) => new GainNode(ac, { gain: value });

  const osc = new OscillatorNode(ac, { type: 'sine', frequency: 220 });
  const note = gain(0);
  const source = gain(on[SINE]);
  osc.connect(note).connect(source);

  // LFO: a slow wave turning the volume up and down.
  const depth = 0.42;
  const tremolo = gain(1 - depth * on[LFO]);
  const lfo = new OscillatorNode(ac, { frequency: 5.2 });
  const lfoDepth = gain(depth * on[LFO]);
  lfo.connect(lfoDepth).connect(tremolo.gain);
  source.connect(tremolo);

  // Chorus: two copies whose delay drifts, so they are never quite in tune.
  const dry = gain(1);
  const wide = gain(0.6 * on[CHORUS]);
  tremolo.connect(dry);
  const drift = [
    [0.017, 0.7, -0.7],
    [0.025, 0.93, 0.7],
  ].map(([delayTime, frequency, pan]) => {
    const line = new DelayNode(ac, { delayTime, maxDelayTime: 0.06 });
    const wobble = new OscillatorNode(ac, { frequency });
    const by = gain(0.0036);
    wobble.connect(by).connect(line.delayTime);
    tremolo.connect(line).connect(new StereoPannerNode(ac, { pan })).connect(wide);
    wobble.start(now);
    return wobble;
  });

  // Reverb: the note played into a room made of fading noise.
  const seconds = 2.6;
  const room = ac.createBuffer(2, ac.sampleRate * seconds, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = room.getChannelData(c);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
  }
  const reverb = new ConvolverNode(ac, { buffer: room });
  const wet = gain(0.55 * on[REVERB]);
  const master = gain(0);
  master.gain.setTargetAtTime(0.32, now, 0.02);
  for (const node of [dry, wide]) {
    node.connect(master);
    node.connect(reverb);
  }
  reverb.connect(wet).connect(master);
  master.connect(out);
  osc.start(now);
  lfo.start(now);

  const tune = [57, 60, 64, 67, 71, 67, 64, 60, 53, 57, 60, 64, 69, 64, 60, 57];
  const step = 0.27;
  let at = now + 0.06;
  let n = 0;
  const schedule = () => {
    while (at < ac.currentTime + 0.25) {
      osc.frequency.setValueAtTime(440 * 2 ** ((tune[n++ % tune.length] - 69) / 12), at);
      note.gain.setTargetAtTime(1, at, 0.008);
      note.gain.setTargetAtTime(0.28, at + 0.07, 0.11);
      at += step;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 60);

  return {
    set(goal: number[]) {
      const t = ac.currentTime;
      source.gain.setTargetAtTime(goal[SINE], t, 0.04);
      tremolo.gain.setTargetAtTime(1 - depth * goal[LFO], t, 0.04);
      lfoDepth.gain.setTargetAtTime(depth * goal[LFO], t, 0.04);
      wide.gain.setTargetAtTime(0.6 * goal[CHORUS], t, 0.04);
      wet.gain.setTargetAtTime(0.55 * goal[REVERB], t, 0.08);
    },
    stop() {
      clearInterval(timer);
      const t = ac.currentTime;
      source.gain.setTargetAtTime(0, t, 0.03);
      master.gain.setTargetAtTime(0, t + 0.5, 0.35);
      for (const o of [osc, lfo, ...drift]) o.stop(t + 3);
    },
  };
}
