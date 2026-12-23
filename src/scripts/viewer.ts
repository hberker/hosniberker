/** The full-size viewer: a scroller in a dialog, plus buttons and arrow keys. */
import { reducedMotion } from './frame';

export function viewer(dialog: HTMLDialogElement) {
  const reel = dialog.querySelector<HTMLElement>('[data-reel]')!;
  const slides = [...reel.children] as HTMLElement[];
  const title = dialog.querySelector<HTMLElement>('[data-title]')!;
  const where = dialog.querySelector<HTMLElement>('[data-where]')!;
  const steps = [...dialog.querySelectorAll<HTMLButtonElement>('[data-step]')];
  const openers = [...document.querySelectorAll<HTMLAnchorElement>('a[data-open]')];
  const glass = document.querySelector<HTMLElement>('[data-loupe]:not([hidden])') ?? undefined;
  const still = reducedMotion();

  let now = -1;
  let opener: HTMLAnchorElement | undefined;

  const photo = (i: number) => slides[i].querySelector('img')!;

  function label(i: number) {
    if (i === now) return;
    now = i;
    title.textContent = slides[i].dataset.name!;
    where.textContent = slides[i].dataset.place!;
    steps[0].disabled = i === 0;
    steps[1].disabled = i === slides.length - 1;
  }

  function go(i: number, smooth = !still) {
    if (i < 0 || i >= slides.length) return;
    label(i);
    reel.scrollTo({ left: i * reel.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  }

  /**
   * Morphs `from` into whatever `change` returns, where the browser can. `iris`
   * is for the loupe: its circle opens into the photograph, or closes back.
   */
  function morph(from: HTMLElement, change: () => HTMLElement, iris?: 'open' | 'close') {
    if (still || !document.startViewTransition) return void change();
    const { style, dataset } = document.documentElement;
    let to = from;
    style.scrollBehavior = 'auto';
    if (iris) dataset.iris = iris;
    from.style.viewTransitionName = 'photo';
    document
      .startViewTransition(() => {
        from.style.viewTransitionName = '';
        to = change();
        to.style.viewTransitionName = 'photo';
      })
      .finished.finally(() => {
        to.style.viewTransitionName = '';
        style.scrollBehavior = '';
        delete dataset.iris;
      });
  }

  /** A negative is seen through the loupe, so that is what opens and closes. */
  const seenAs = (link: HTMLElement) => (link.matches('.neg') && glass ? glass : link);

  function open(link: HTMLAnchorElement) {
    opener = link;
    const i = Number(link.dataset.open);
    // A print that has loaded is a better stand-in than the small copy.
    const shown = link.querySelector('img')!;
    if (shown.complete && shown.naturalWidth)
      photo(i).style.backgroundImage = `url("${shown.currentSrc || shown.src}")`;
    const from = seenAs(link);
    morph(
      from,
      () => {
        dialog.showModal();
        now = -1;
        go(i, false);
        return photo(i);
      },
      from === glass ? 'open' : undefined
    );
  }

  function close() {
    const kind = opener!.matches('.neg') ? '.neg' : '.print';
    const back = openers.find((a) => a.matches(kind) && Number(a.dataset.open) === now) ?? opener!;
    const to = seenAs(back);
    morph(
      photo(now),
      () => {
        dialog.close();
        back.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        back.focus({ preventScroll: true });
        if (to === glass) back.dispatchEvent(new Event('place', { bubbles: true }));
        return to;
      },
      to === glass ? 'close' : undefined
    );
  }

  for (const link of openers)
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(link);
    });

  for (const b of steps) b.addEventListener('click', () => go(now + Number(b.dataset.step)));
  dialog.querySelector('[data-close]')!.addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(now + step);
  });
  reel.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).matches('img')) close();
  });
  // Only Tab gives the reel focus. After a click, the arrow keys would frame it.
  reel.addEventListener('mousedown', (e) => e.preventDefault());

  // Swiping moves the scroller by itself; the label follows whichever is centred.
  const settled = () => label(Math.round(reel.scrollLeft / reel.clientWidth));
  if ('onscrollend' in window) reel.addEventListener('scrollend', settled);
  else {
    let quiet = 0;
    reel.addEventListener('scroll', () => {
      clearTimeout(quiet);
      quiet = window.setTimeout(settled, 120);
    });
  }
  addEventListener('resize', () => dialog.open && go(now, false));

  // Safari puts the focus ring on whatever a script focuses, even after a tap.
  // Here it waits for a key.
  const quiet = (on: boolean) => () => document.documentElement.toggleAttribute('data-quiet', on);
  addEventListener('pointerdown', quiet(true), true);
  addEventListener('keydown', quiet(false), true);
}
