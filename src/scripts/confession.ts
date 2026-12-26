/**
 * The question on the front of Attention-Gated Steering. The model answers by
 * itself first; once that has been read the steering comes on, and from then on
 * the switch is the reader's.
 */
import { onFirstView, reducedMotion } from './frame';

const READ = 2600; // ms, for two lines

export function confession(root: HTMLElement) {
  const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]')!;
  const note = root.querySelector<HTMLElement>('[data-note]')!;
  const spoken = root.querySelector<HTMLElement>('[data-spoken]')!;
  const answer = (state: string) =>
    root.querySelector<HTMLElement>(`[data-answer="${state}"]`)!.textContent!.replace(/\s+/g, ' ').trim();

  const set = (on: boolean) => {
    root.toggleAttribute('data-on', on);
    toggle.setAttribute('aria-checked', String(on));
    note.textContent = note.dataset[on ? 'on' : 'off']!;
    for (const el of root.querySelectorAll<HTMLElement>('[data-answer]'))
      el.ariaHidden = String((el.dataset.answer === 'on') !== on);
  };

  let touched = false;
  toggle.addEventListener('click', () => {
    touched = true;
    const on = !root.hasAttribute('data-on');
    set(on);
    spoken.textContent = answer(on ? 'on' : 'off');
  });
  // the words beside a switch are part of it for a finger or a mouse
  note.addEventListener('click', () => toggle.click());

  set(false);
  if (reducedMotion()) return;
  onFirstView(root, () => window.setTimeout(() => !touched && set(true), READ), 0.8);
}
