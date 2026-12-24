'use strict';
// Videos laufen nur, solange man sie sieht. Jedes hat einen Knopf zum Anhalten.
(() => {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.film').forEach(f => {
    const v = f.querySelector('video'), k = f.querySelector('button'); let will = !ruhig, da = false;
    const stand = () => { k.textContent = will ? 'Anhalten' : 'Abspielen'; will && da ? v.play().catch(e => { if (e.name === 'NotAllowedError') { will = false; stand(); } }) : v.pause(); };
    k.addEventListener('click', () => { will = !will; stand(); });
    v.starten = () => { will = true; stand(); };
    new IntersectionObserver(e => { da = e[0].isIntersecting; stand(); }, { threshold: .2 }).observe(f);
  });
  const v = document.querySelector('#durchlauf video'), s = [...document.querySelectorAll('.schritte button')];
  const von = s.map(b => +b.dataset.von);
  const zeigen = () => {
    const t = v.currentTime, i = Math.max(0, von.findLastIndex(x => t >= x - .05));
    s.forEach((b, n) => {
      b.toggleAttribute('aria-current', n === i);
      const ende = von[n + 1] ?? (v.duration || 27);
      b.style.setProperty('--p', n < i ? 1 : n > i ? 0 : Math.min(1, (t - von[n]) / (ende - von[n])));
    });
  };
  s.forEach((b, n) => b.addEventListener('click', () => { v.currentTime = von[n]; v.starten(); zeigen();
    const r = v.getBoundingClientRect(); if (r.bottom < r.height * .5) v.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); }));
  v.addEventListener('timeupdate', zeigen); v.addEventListener('seeked', zeigen); zeigen();
})();
