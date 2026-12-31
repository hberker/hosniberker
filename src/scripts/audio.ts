/**
 * One audio context for the whole site, made on the first click. Everything
 * goes through a limiter, so a fast strum can't clip.
 */
let shared: { ac: AudioContext; out: AudioNode } | undefined;

export function audio() {
  if (!shared) {
    const ac = new AudioContext({ latencyHint: 'interactive' });
    const out = new DynamicsCompressorNode(ac, { threshold: -14, ratio: 8, attack: 0.002 });
    out.connect(ac.destination);
    shared = { ac, out };
  }
  // suspended until a click, and on a phone interrupted by a call
  if (shared.ac.state !== 'running') void shared.ac.resume();
  return shared;
}
