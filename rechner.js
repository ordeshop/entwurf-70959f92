'use strict';
// Preisliste "Preise 2025.2" von wollwerkstatt-pupeter.de, gültig ab 1. Juli 2023. Alles Ab-Preise.
const PREISE = {
  vlies: { name: 'Vlies', kg: 13, schritt: .5, min: 1, rest: 'Einmal Wolfen und Krempeln ist dabei.' },
  band: { name: 'Kardenband', kg: 16, schritt: .5, min: 1, rest: 'Einmal Wolfen und Krempeln ist dabei.' },
  garn: { name: 'Dochtgarn', kg: 75, schritt: 1, min: 2, rest: 'Wolfen, zweimal Krempeln, Spinnen und Umspulen sind dabei.' },
  mischen: 5
};
function auftrag(art, kg, mischen) {
  const p = PREISE[art], menge = Math.max(p.min, Math.ceil(kg / p.schritt - 1e-9) * p.schritt);
  const jeKg = p.kg + (mischen && art !== 'garn' ? PREISE.mischen : 0);
  return { menge, jeKg, summe: menge * jeKg };
}
if (typeof module !== 'undefined') module.exports = { auftrag };
if (typeof document !== 'undefined') (() => {
  const f = document.getElementById('rechner'), $ = id => document.getElementById(id), cv = $('r-wolle');
  const zahl = (n, k = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: k, maximumFractionDigits: 1 });
  const euro = n => n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0 });
  function zeigen() {
    const art = f.querySelector('[name=art]:checked').value, kg = +f.kg.value, a = auftrag(art, kg, f.mischen.checked), p = PREISE[art];
    f.mischen.disabled = art === 'garn'; $('r-mischen').hidden = art === 'garn';
    f.kg.style.setProperty('--p', (kg - .5) / 29.5); f.kg.setAttribute('aria-valuetext', zahl(kg) + ' Kilogramm');
    $('r-kg').textContent = zahl(kg) + ' kg';
    $('r-preis').textContent = 'ab ' + euro(a.summe) + ' €';
    $('r-rechnung').textContent = `${zahl(a.menge)} kg × ${euro(a.jeKg)} €`;
    $('r-info').textContent = (a.menge > kg ? (kg < p.min ? `Berechnet werden mindestens ${zahl(p.min)} kg. ` : 'Berechnet wird je angefangenes Kilo. ') : '') + p.rest;
    window.Faser?.(cv, { form: art, menge: .45 + .75 * Math.sqrt(kg / 30) });
  }
  f.addEventListener('input', zeigen); f.addEventListener('submit', e => e.preventDefault());
  new ResizeObserver(zeigen).observe(cv); zeigen();
})();
