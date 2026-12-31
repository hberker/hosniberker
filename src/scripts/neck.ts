/**
 * Fretboard Trainer's figure: a neck you can play, one drill, and the app's own
 * pitch detector listening to the synthesised string. The small one has no drill.
 * It plays itself a run when it is first seen, without a sound.
 */
import { STRINGS, freqToMidi, midiToFreq, noteMarkup } from '../lib/notes';
import { FRAME, detectPitch, pluck } from '../lib/pitch';
import { audio } from './audio';
import { fitCanvas, onFirstView, onFrame, reducedMotion } from './frame';

const GAUGE = [1.25, 1.5, 1.9, 2.5, 3.2, 4];
const INLAYS = [3, 5, 7, 9, 12, 15];

/** The minor pentatonic, from the low E up: two notes on a string, this many frets apart. */
const BOX = [3, 2, 2, 2, 3, 3];
const FADE = 2.6; // seconds that a note of the run can be seen, so that the shape shows whole

export function neck(root: HTMLElement) {
  const get = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [board, finger, target] = [get('board'), get<HTMLButtonElement>('finger'), get('target')];
  const [ask, heard, hint] = [get('ask'), get('heard'), get<HTMLButtonElement>('hint')];
  const drill = !!ask;
  const ctx = board.querySelector('canvas')!.getContext('2d')!;
  const wrap = root.closest('[data-scene], main')!.querySelector('.wrap')!;
  const css = getComputedStyle(root);
  const color = (name: string) => css.getPropertyValue(name).trim();
  const [text, wound, faint, dot, metal, accent] = ['--text', '--wound', '--faint', '--dot', '--fret', '--accent'].map(color);
  const still = reducedMotion();

  let [W, H, begins, open, nut, scale, frets] = [0, 0, 0, 0, 0, 0, 15];
  let rem = 16;
  let ys: number[] = [];
  const goal = { string: Number(root.dataset.string), fret: Number(root.dataset.fret) };
  const at = { string: goal.string, fret: 0 };
  const swing = STRINGS.map(() => ({ from: 0, amp: 0, age: 9 }));
  let askedAt = 0; // 0 until the visitor starts on the first note
  let shown = false;
  let next = 0;
  let lift = 0;
  let run: { string: number; fret: number }[] = [];
  let beat = 0; // seconds to the next note of the run
  let trail: { string: number; fret: number; age: number }[] = [];

  /** Distance of fret n from the nut: each one shortens the string by a semitone. */
  const wire = (n: number) => nut + scale * (1 - 2 ** (-n / 12));
  /** Where a finger goes: just behind the wire, or on its name for an open string. */
  const place = (n: number) => (n === 0 ? open : (wire(n) + wire(n - 1)) / 2);

  const resize = (w: number, h: number) => {
    [W, H] = [w, h];
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    frets = W > 1200 ? 15 : W > 860 ? 12 : W > 560 ? 9 : 5;
    const edge =
      wrap.getBoundingClientRect().left -
      board.getBoundingClientRect().left +
      parseFloat(getComputedStyle(wrap).paddingLeft);
    // The names stand in the margin, unless a phone has its camera there.
    const notch = parseFloat(css.getPropertyValue('--notch')) || 0;
    nut = notch ? notch + 44 : Math.max(52, edge);
    open = notch ? notch + 18 : nut / 2;
    // The strings come in from the edge of the page, or begin at their names.
    begins = board.getBoundingClientRect().left > 8 ? open : -4;
    scale = (W - nut) / (1 - 2 ** (-frets / 12));
    const [top, bottom] = drill ? [26, 46] : [10, 10];
    const gap = (H - top - bottom) / 5;
    ys = STRINGS.map((_, i) => top + gap * i);
    move(at.string, Math.min(at.fret, frets));
    draw();
  };

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const [top, bottom] = [ys[0], ys[5]];
    const mid = (top + bottom) / 2;

    ctx.fillStyle = dot;
    for (const n of INLAYS) {
      if (n > frets) continue;
      const x = place(n);
      const off = n === 12 ? (bottom - top) / 5 : 0;
      for (const y of off ? [mid - off, mid + off] : [mid]) {
        ctx.beginPath();
        ctx.arc(x, y, drill ? 6 : 5, 0, 7);
        ctx.fill();
      }
    }

    ctx.lineCap = 'round';
    for (let n = 0; n < frets; n++) {
      ctx.strokeStyle = n === 0 ? text : metal;
      ctx.lineWidth = n === 0 ? 6 : 2.5;
      ctx.beginPath();
      ctx.moveTo(wire(n), top - (n ? 0 : 4));
      ctx.lineTo(wire(n), bottom + (n ? 0 : 4));
      ctx.stroke();
    }

    ctx.font = `400 ${rem * 0.9375}px ${css.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = faint;
    if (drill) for (const n of INLAYS) if (n <= frets) ctx.fillText(String(n), place(n), bottom + 33);

    STRINGS.forEach((s, i) => {
      const y = ys[i];
      const asked = drill && i === goal.string;
      const v = swing[i];
      const live = v.amp * Math.exp(-v.age / 0.42);
      const from = v.from;
      const bridge = nut + scale;
      ctx.strokeStyle = s.wound ? wound : text;
      ctx.globalAlpha = asked ? 1 : 0.72;
      ctx.lineWidth = GAUGE[i];

      if (live > 0.15) {
        // A string moves too fast to see, so most of what shows is its blur.
        ctx.save();
        ctx.globalAlpha *= 0.16;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(from, y);
        for (let x = from; x <= W; x += 8) ctx.lineTo(x, y - live * Math.sin((Math.PI * (x - from)) / (bridge - from)));
        for (let x = W; x >= from; x -= 8) ctx.lineTo(x, y + live * Math.sin((Math.PI * (x - from)) / (bridge - from)));
        ctx.fill();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.moveTo(begins, y);
      ctx.lineTo(live > 0.15 ? from : W + 4, y);
      if (live > 0.15) {
        const w = 62 + i * -4;
        for (let x = from; x <= W + 4; x += 5) {
          const u = (Math.PI * (x - from)) / (bridge - from);
          ctx.lineTo(
            x,
            y +
              live *
                (Math.sin(u) * Math.cos(w * v.age) +
                  0.4 * Math.sin(u * 2) * Math.cos(w * 2 * v.age + 0.5) * Math.exp(-v.age * 3) +
                  0.3 * Math.sin(u * 5) * Math.cos(w * 3.1 * v.age) * Math.exp(-v.age * 7))
          );
        }
      }
      ctx.stroke();

      // The string's name sits in a gap in it, left of the nut.
      ctx.globalAlpha = 1;
      ctx.fillStyle = color('--ground');
      ctx.beginPath();
      ctx.arc(open, y, rem * 0.8125, 0, 7);
      ctx.fill();
      ctx.fillStyle = asked ? text : faint;
      ctx.font = `${asked ? 600 : 400} ${rem}px ${css.fontFamily}`;
      ctx.fillText(s.name.at(-1)!, open, y + 1);
    });

    ctx.fillStyle = accent;
    for (const { string, fret, age } of trail) {
      ctx.globalAlpha = 0.75 * (1 - age / FADE);
      ctx.beginPath();
      ctx.arc(place(fret), ys[string], Math.min(rem * 0.5, 9), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function move(string: number, fret: number) {
    at.string = Math.max(0, Math.min(5, string));
    at.fret = Math.max(0, Math.min(frets, fret));
    finger.style.setProperty('--x', place(at.fret).toFixed(1));
    finger.style.setProperty('--y', ys[at.string].toFixed(1));
  }

  const describe = () => {
    const where = at.fret === 0 ? 'open' : `fret ${at.fret}`;
    finger.setAttribute('aria-label', `${STRINGS[at.string].name} string, ${where}`);
  };

  function locate(e: MouseEvent) {
    const box = board.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    let string = 0;
    ys.forEach((v, i) => {
      if (Math.abs(v - y) < Math.abs(ys[string] - y)) string = i;
    });
    let fret = 0;
    while (fret < frets && x > wire(fret)) fret++;
    return { string, fret };
  }

  function shake(string: number, fret: number, amp: number) {
    swing[string] = { from: fret === 0 ? nut : wire(fret), amp: still ? 0 : amp, age: 0 };
  }

  /** The finger goes down with the note's name on it, and comes up again by itself. */
  function press(note: number) {
    finger.innerHTML = noteMarkup(note);
    finger.toggleAttribute('data-down', true);
    clearTimeout(lift);
    lift = window.setTimeout(() => finger.toggleAttribute('data-down', false), 1500);
  }

  /** Up the neck and back to where it started. */
  function start() {
    const first = frets > 8 ? 5 : 2;
    run = BOX.flatMap((reach, i) => [first, first + reach].map((fret) => ({ string: 5 - i, fret })));
    run.push({ string: goal.string, fret: 0 });
  }

  function step() {
    const { string, fret } = run.shift()!;
    move(string, fret);
    if (!run.length) return;
    shake(string, fret, 7);
    press(STRINGS[string].open + fret);
    trail.push({ string, fret, age: 0 });
    beat = run.length > 1 ? 0.13 : 1.8;
  }

  function stop() {
    if (!run.length) return;
    [run, trail] = [[], []];
    finger.toggleAttribute('data-down', false);
    move(goal.string, 0);
  }

  /** The nearest place on the asked string that has the asked note, any octave. */
  const nearest = (fret: number) =>
    [goal.fret - 12, goal.fret, goal.fret + 12]
      .filter((f) => f >= 0 && f <= frets)
      .sort((a, b) => Math.abs(a - fret) - Math.abs(b - fret))[0];

  function play() {
    const since = askedAt;
    askedAt ||= performance.now();
    const { string, fret } = at;
    const midi = STRINGS[string].open + fret;
    shake(string, fret, 9);

    const { ac, out } = audio();
    const wave = pluck(midiToFreq(midi), 1.8, ac.sampleRate);
    const buffer = ac.createBuffer(1, wave.length, ac.sampleRate);
    buffer.copyToChannel(wave, 0);
    const src = new AudioBufferSourceNode(ac, { buffer });
    const gain = new GainNode(ac, { gain: 0.42 });
    gain.gain.setTargetAtTime(0, ac.currentTime + 1.5, 0.09);
    src.connect(gain).connect(out);
    src.start();

    // Listen to the string, a moment after the attack, the way the app does.
    const start = Math.round(ac.sampleRate * 0.09);
    const reading = detectPitch(wave.subarray(start, start + FRAME), ac.sampleRate);
    const note = reading ? Math.round(freqToMidi(reading.freq)) : midi;
    const hz = (reading?.freq ?? midiToFreq(midi)).toFixed(1);

    press(note);
    const said = `Heard <b>${noteMarkup(note)}</b> at ${hz} Hz. `;
    if (next || !drill) {
      heard.innerHTML = said;
      return;
    }
    const want = STRINGS[goal.string].open + goal.fret;
    const same = (((note - want) % 12) + 12) % 12 === 0;
    if (same && string === goal.string) {
      // No time for a note that was shown, or that was right on the very first try.
      const secs = (performance.now() - since) / 1000;
      const time = secs < 60 ? `${secs.toFixed(1)} seconds` : 'over a minute';
      heard.innerHTML = said + (since && !shown ? `Found in ${time}.` : 'Found it.');
      root.toggleAttribute('data-found', true);
      target.hidden = true;
      next = window.setTimeout(another, 1900);
    } else if (string !== goal.string) {
      heard.innerHTML = `${said}${same ? 'Right note, wrong string.' : `That is the ${STRINGS[string].name} string.`}`;
    } else {
      const off = nearest(fret) - fret;
      const n = Math.abs(off);
      heard.innerHTML = `${said}${n === 1 ? 'One fret' : `${n} frets`} too ${off > 0 ? 'low' : 'high'}.`;
    }
  }

  function another() {
    ask.toggleAttribute('data-swap', true);
    const last = goal.string;
    window.setTimeout(() => {
      do goal.string = Math.floor(Math.random() * 6);
      while (goal.string === last);
      goal.fret = 1 + Math.floor(Math.random() * Math.min(12, frets - 1));
      const midi = STRINGS[goal.string].open + goal.fret;
      ask.innerHTML = `Find <span class="what">${noteMarkup(midi)}</span> on the ${STRINGS[goal.string].name} string`;
      root.toggleAttribute('data-found', false);
      ask.toggleAttribute('data-swap', false);
      askedAt = performance.now();
      shown = false;
      next = 0;
      draw();
    }, 260);
  }

  hint?.addEventListener('click', () => {
    if (next) return;
    shown = true;
    target.style.setProperty('--x', place(goal.fret).toFixed(1));
    target.style.setProperty('--y', ys[goal.string].toFixed(1));
    target.hidden = false;
    const midi = STRINGS[goal.string].open + goal.fret;
    heard.innerHTML = `<b>${noteMarkup(midi)}</b> is at fret ${goal.fret} of the ${STRINGS[goal.string].name} string.`;
    move(goal.string, at.fret);
    describe();
  });

  // Mouse: play on the way down, and strum by dragging. Touch: play on a tap,
  // so that a swipe down the page stays a swipe.
  let dragging = false;
  let byTouch = false; // a click doesn't say so itself in every browser
  board.addEventListener('pointerdown', (e) => {
    byTouch = e.pointerType === 'touch';
    stop();
    if (byTouch || e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    const p = locate(e);
    move(p.string, p.fret);
    describe();
    play();
  });
  addEventListener('pointerup', () => (dragging = false));
  board.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (run.length && !e.movementX && !e.movementY) return; // the page moved, not the mouse
    stop();
    const p = locate(e);
    if (p.string === at.string && p.fret === at.fret) return;
    const crossed = p.string !== at.string;
    move(p.string, p.fret);
    finger.toggleAttribute('data-down', false);
    if (dragging && crossed) play();
    else if (crossed) shake(p.string, p.fret, 2.5);
    askedAt ||= performance.now();
  });
  board.addEventListener('click', (e) => {
    const byKey = e.detail === 0;
    if (byTouch && !byKey) {
      const p = locate(e);
      move(p.string, p.fret);
      describe();
    }
    if (byKey || byTouch) play();
  });
  finger.addEventListener('focus', () => {
    stop();
    // Chrome leaves it where it is when only the top of it shows.
    if (finger.matches(':focus-visible')) finger.scrollIntoView({ block: 'nearest' });
  });
  finger.addEventListener('keydown', (e) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    move(at.string + step[0], at.fret + step[1]);
    finger.toggleAttribute('data-down', false);
    describe();
  });

  if (matchMedia('(hover: none)').matches) heard.textContent = heard.textContent!.trim().replace('Click', 'Tap');
  fitCanvas(ctx, resize);
  document.fonts.ready.then(draw);
  // Someone who came by keyboard is already on the neck when it is first seen.
  if (!drill && !still) onFirstView(board, () => document.activeElement === finger || start(), 0.8);

  let quiet = 0;
  onFrame(board, (_, dt) => {
    if (run.length && (beat -= dt) <= 0) step();
    trail = trail.filter((n) => (n.age += dt) < FADE);
    let moving = run.length > 0;
    for (const v of swing) {
      v.age += dt;
      if (v.age < 3) moving = true;
    }
    quiet = moving ? 0 : quiet + 1;
    if (quiet < 2) draw();
  });
}
