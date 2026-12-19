// When someone zooms in to read a mockup, use its full-size source.
(() => {
  const view = window.visualViewport;
  const small = matchMedia('(max-width: 767px)');
  const selector = 'img[data-case-image]';
  // A missing mobile file must not hide a working original.
  for (const image of document.querySelectorAll(selector)) {
    const fallback = () => {
      if (image.currentSrc !== image.src) image.removeAttribute('srcset');
    };
    image.addEventListener('error', fallback, { once: true });
    if (image.complete && !image.naturalWidth) fallback();
  }
  if (!view) return;

  const pending = new WeakSet();
  let timer;
  function showDetails() {
    if (view.scale < 1.4 || !small.matches) return;
    for (const image of document.querySelectorAll(selector)) {
      if (!image.srcset || image.currentSrc === image.src || pending.has(image)) continue;
      const box = image.getBoundingClientRect();
      if (box.bottom <= view.offsetTop || box.top >= view.offsetTop + view.height ||
          box.right <= view.offsetLeft || box.left >= view.offsetLeft + view.width) continue;
      // Keep showing the mobile copy even if the full-size request fails.
      const original = new Image();
      pending.add(image);
      // Reuse the loaded node to avoid a second request when caching is off.
      for (const { name, value } of image.attributes) {
        if (['src', 'srcset', 'sizes', 'loading', 'data-case-image'].includes(name)) continue;
        original.setAttribute(name, value);
      }
      original.onload = () => {
        pending.delete(image);
        original.onload = original.onerror = null;
        if (image.isConnected && image.currentSrc !== image.src) image.replaceWith(original);
      };
      original.onerror = () => pending.delete(image);
      original.src = image.getAttribute('src');
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (view.scale >= 1.4 && small.matches) timer = setTimeout(showDetails, 180);
  }
  view.addEventListener('resize', schedule, { passive: true });
  view.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('online', schedule);
  schedule();
})();
