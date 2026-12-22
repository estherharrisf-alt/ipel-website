// Program filter. The choice lives in the URL (?track=vocational) so staff can
// share a filtered list; Back and Forward work; unknown values mean "All".
const TRACKS = ['vocational', 'professional'];

export function trackFromUrl(search: string): string {
  const value = new URLSearchParams(search).get('track') ?? '';
  return TRACKS.includes(value) ? value : 'all';
}

export function initFilter(): void {
  const filter = document.querySelector<HTMLElement>('[data-filter]');
  if (!filter) return;
  const buttons = [...filter.querySelectorAll<HTMLButtonElement>('button[data-track]')];
  const sections = [...document.querySelectorAll<HTMLElement>('section[data-track]')];

  const apply = (track: string) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.track === track));
    for (const s of sections) s.hidden = track !== 'all' && s.dataset.track !== track;
  };

  filter.hidden = false;
  apply(trackFromUrl(location.search));

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const track = button.dataset.track ?? 'all';
      const url = new URL(location.href);
      if (track === 'all') url.searchParams.delete('track');
      else url.searchParams.set('track', track);
      url.hash = '';
      if (url.href !== location.href) history.pushState({ track }, '', url);
      apply(track);
    });
  }

  window.addEventListener('popstate', () => apply(trackFromUrl(location.search)));

  // A link to a subject (/programs#banking-and-finance) must show that subject.
  const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  const section = target?.closest<HTMLElement>('section[data-track]');
  if (section?.hidden) {
    apply('all');
    target?.scrollIntoView();
  }
}
