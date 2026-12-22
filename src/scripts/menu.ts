// Phone menu: toggles open and closed, keeps aria-expanded right,
// closes with Escape and returns focus to the button.
export function initMenu(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const button = header?.querySelector<HTMLButtonElement>('[data-menu-button]');
  const label = button?.querySelector<HTMLElement>('[data-menu-label]');
  if (!header || !button || !label) return;

  const setOpen = (open: boolean) => {
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });

  // Leaving the desktop width with the menu open should not leave a stale state.
  window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
