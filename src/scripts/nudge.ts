// Shows the WhatsApp prompt after a few seconds, once per visit. It waits
// while the visitor is typing or has the menu open, and never appears once
// they have opened WhatsApp themselves. Nothing is tracked: the only thing
// remembered is "already shown", in this browser tab's session storage.
const KEY = 'ipel-nudge-done';
export const NUDGE_DELAY = 7000;

function done(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
function markDone(): void {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    // Private mode: the prompt may show again on the next page. Harmless.
  }
}

export function initNudge(delay: number = NUDGE_DELAY): void {
  const nudge = document.querySelector<HTMLElement>('[data-nudge]');
  if (!nudge || done()) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;

  const close = () => {
    markDone();
    nudge.classList.remove('is-open');
    window.setTimeout(() => (nudge.hidden = true), reduced ? 0 : 320);
    window.clearTimeout(timer);
  };

  const busy = () => {
    const active = document.activeElement;
    const typing = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;
    const menuOpen = document.querySelector('[data-menu-button][aria-expanded="true"]') !== null;
    return typing || menuOpen;
  };

  const open = () => {
    if (done()) return;
    if (busy()) {
      timer = window.setTimeout(open, 4000);
      return;
    }
    markDone();
    nudge.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => nudge.classList.add('is-open')));
  };

  // Someone who already opened WhatsApp doesn't need the reminder.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest('a[href^="https://wa.me/"]');
    if (link && !nudge.contains(link)) {
      markDone();
      window.clearTimeout(timer);
    }
  });

  for (const button of nudge.querySelectorAll('[data-nudge-close]')) button.addEventListener('click', close);
  nudge.querySelector('a[href^="https://wa.me/"]')?.addEventListener('click', close);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !nudge.hidden) close();
  });

  timer = window.setTimeout(open, delay);
}
