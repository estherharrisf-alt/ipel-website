// Click-to-load Google Map: the iframe is created only when asked for.
export function initMaps(): void {
  for (const map of document.querySelectorAll<HTMLElement>('[data-map]')) {
    const button = map.querySelector<HTMLButtonElement>('[data-map-show]');
    button?.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = map.dataset.src ?? '';
      frame.title = map.dataset.title ?? 'Map';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      frame.allowFullscreen = true;
      map.querySelector('[data-map-cover]')?.remove();
      map.append(frame);
      frame.focus();
    });
  }
}
