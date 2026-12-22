// Loads below-the-fold photos when they come within 200 px of the screen,
// then fades them in. Saves data for visitors who never scroll.
export function initDeferredImages(): void {
  const images = document.querySelectorAll<HTMLImageElement>('img[data-srcset]');
  const load = (img: HTMLImageElement) => {
    img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    img.srcset = img.dataset.srcset ?? '';
    img.removeAttribute('data-srcset');
  };
  if (!('IntersectionObserver' in window)) {
    images.forEach(load);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        load(entry.target as HTMLImageElement);
      }
    },
    { rootMargin: '200px 0px' },
  );
  images.forEach((img) => observer.observe(img));
}
