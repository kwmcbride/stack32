// Opens a screenshot over the darkened page. The arrows step through the
// pictures shown together. Without this script the links open the image itself.
(() => {
  const links = 'a[href$=".jpg"]';
  const box = document.createElement('dialog');
  box.className = 'viewer';
  box.setAttribute('aria-label', 'Screenshot');
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  box.innerHTML = `
    <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
    <button type="button" class="prev" aria-label="Previous">${icon('M15 5 8 12l7 7')}</button>
    <button type="button" class="next" aria-label="Next">${icon('m9 5 7 7-7 7')}</button>
    <button type="button" class="close" aria-label="Close">${icon('M6 6l12 12M18 6 6 18')}</button>`;
  document.body.append(box);
  const img = box.querySelector('img'), caption = box.querySelector('figcaption');
  const prev = box.querySelector('.prev'), next = box.querySelector('.next');
  let group = [], at = 0;

  function show(i) {
    if (i < 0 || i >= group.length) return;
    at = i;
    const small = group[i].querySelector('img');
    img.src = group[i].href;
    img.alt = small.alt;
    img.width = small.getAttribute('width');
    img.height = small.getAttribute('height');
    caption.innerHTML = group[i].closest('figure').querySelector('figcaption').innerHTML;
    prev.hidden = next.hidden = group.length < 2;
    prev.disabled = i === 0;
    next.disabled = i === group.length - 1;
  }

  document.addEventListener('click', e => {
    const link = e.target.closest(links);
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // still opens in a new tab
    e.preventDefault();
    group = [...link.closest('.shots, .strip').querySelectorAll(links)];
    show(group.indexOf(link));
    box.showModal();
  });
  prev.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => show(at + 1));
  box.addEventListener('click', e => { if (!e.target.closest('img, figcaption, .prev, .next')) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  let startX = null;
  box.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (startX === null) return;
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) show(at + (moved < 0 ? 1 : -1));
  });
})();
