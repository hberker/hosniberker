/**
 * A pile of prints. A click, a swipe or an arrow key takes the top one away, and
 * the one under it is next. After the last comes the first again.
 */
import { reducedMotion } from './frame';

const SHOWN = 3; // how many can be seen, counted from the top
const SWIPE = 45; // px a finger has to move a print for it to leave

export function pile(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const leaves = [...stage.children] as HTMLElement[];
  const title = root.querySelector<HTMLElement>('[data-title]')!;
  const where = root.querySelector<HTMLElement>('[data-where]')!;
  const cover = leaves[0].querySelector<HTMLElement>('[data-morph]')!; // the home page has it too
  const n = leaves.length;
  const still = reducedMotion();
  let top = 0;

  function lay() {
    leaves.forEach((leaf, i) => {
      const at = (i - top + n) % n;
      leaf.inert = at > 0;
      if (at < SHOWN) leaf.dataset.at = String(at);
      else if (leaf.dataset.at !== 'away') delete leaf.dataset.at;
    });
    cover.dataset.morph = top ? '' : 'film'; // under another one, it stays where it is
    title.textContent = leaves[top].dataset.name!;
    where.textContent = leaves[top].dataset.place!;
  }

  function step(by: number) {
    const last = leaves[top];
    top = (top + by + n) % n;
    if (!still) {
      (by > 0 ? last : leaves[top]).dataset.at = 'away';
      leaves[top].getBoundingClientRect(); // so that a print that comes back does so from there
    }
    lay();
  }

  for (const leaf of leaves)
    leaf.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'transform' && leaf.dataset.at === 'away') delete leaf.dataset.at;
    });

  for (const b of root.querySelectorAll<HTMLElement>('[data-step]'))
    b.addEventListener('click', () => step(Number(b.dataset.step)));
  root.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by) step(by);
  });

  // ---- a finger drags the top print, a mouse only clicks it
  let held: { x: number; id: number } | undefined;
  let moved = 0;
  const drop = () => {
    held = undefined;
    leaves[top].style.removeProperty('--drag');
    delete leaves[top].dataset.held;
  };
  stage.addEventListener('pointerdown', (e) => {
    moved = 0;
    if (e.pointerType !== 'mouse') held = { x: e.clientX, id: e.pointerId };
  });
  stage.addEventListener('pointermove', (e) => {
    if (held?.id !== e.pointerId) return;
    moved = e.clientX - held.x;
    leaves[top].dataset.held = '';
    // to the right it stays on the pile, as the previous one comes to lie on it
    leaves[top].style.setProperty('--drag', `${moved < 0 ? moved : moved * 0.2}px`);
  });
  stage.addEventListener('pointerup', () => {
    if (!held) return;
    drop();
    if (Math.abs(moved) > SWIPE) step(moved < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('click', () => Math.abs(moved) < 8 && step(1));

  // ---- the viewer opens from the top print, and closes onto whichever it shows
  root.querySelector('[data-full]')!.addEventListener('click', () => {
    leaves[top].dispatchEvent(new Event('show', { bubbles: true }));
  });
  root.addEventListener('place', (e) => {
    top = leaves.indexOf(e.target as HTMLElement);
    lay();
  });
  root.toggleAttribute('data-live', true);

  // ---- the first print has the connection to itself, then the next one loads
  const ready = () => root.toggleAttribute('data-ready', true);
  leaves[0].querySelector('img')!.decode().then(ready, ready);
}
