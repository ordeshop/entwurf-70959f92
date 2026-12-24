'use strict';
(() => {
  const S = 'ww-korb', $ = (s, w = document) => w.querySelector(s);
  const euro = c => (c / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €';
  const tief = location.pathname.includes('/produkt/') ? '../' : '';
  // Nur Einträge übernehmen, die es wirklich gibt
  function lesen() {
    try {
      return JSON.parse(localStorage.getItem(S) || '[]').filter(p => Object.hasOwn(WAREN, p.id) && WAREN[p.id].st.some(x => x[0] === p.g))
        .map(p => ({ id: p.id, g: p.g, n: Math.min(WAREN[p.id].max, Math.max(1, p.n | 0)) }));
    } catch { return []; }
  }
  let korb = lesen();
  function sichern() { try { localStorage.setItem(S, JSON.stringify(korb)); } catch { /* privater Modus: Korb gilt nur für diese Seite */ } zaehlen(); }
  function zaehlen() {
    const n = korb.reduce((s, p) => s + p.n, 0), z = $('.korb .zahl'); z.hidden = !n; z.textContent = n;
    $('.korb').setAttribute('aria-label', n ? `Warenkorb, ${n} Artikel` : 'Warenkorb, leer');
  }
  zaehlen();
  addEventListener('storage', e => { if (e.key === S) { korb = lesen(); zaehlen(); kasse(); } });
  addEventListener('pageshow', e => { if (e.persisted) { korb = lesen(); zaehlen(); kasse(); kauf?.(); } });
  const menue = $('.menue');
  menue.addEventListener('click', e => { if (e.target.closest('a')) menue.open = false; });
  document.addEventListener('click', e => { if (!menue.contains(e.target)) menue.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menue.open) { menue.open = false; $('summary', menue).focus(); } });

  // Übersicht
  $('.filter')?.addEventListener('change', e => document.querySelectorAll('#waren li').forEach(li => { li.hidden = !!e.target.value && li.dataset.art !== e.target.value; }));

  // Produktseite
  let kauf; const f = $('.kaufen');
  if (f) {
    const id = f.dataset.ware, w = WAREN[id], k = $('.knopf', f), m = $('.meldung', f);
    const wahl = () => +(f.querySelector('[name=stueck]:checked') || f.querySelector('[name=stueck]')).value;
    kauf = () => {
      const g = wahl(), da = korb.some(p => p.id === id && p.g === g);
      $('#preis').textContent = euro(w.st.find(x => x[0] === g)[1]);
      k.textContent = da && w.max === 1 ? 'Zum Warenkorb' : 'In den Warenkorb';
      f.querySelectorAll('[name=stueck]').forEach(r => r.parentElement.classList.toggle('drin', korb.some(p => p.id === id && p.g === +r.value)));
    };
    f.addEventListener('change', () => { m.textContent = ''; kauf(); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const g = wahl(), da = korb.find(p => p.id === id && p.g === g), n = Math.min(w.max, Math.max(1, +(f.menge?.value || 1) | 0));
      if (da && w.max === 1) { location.href = tief + 'warenkorb.html'; return; }
      if (da) da.n = Math.min(w.max, da.n + n); else korb.push({ id, g, n });
      sichern(); kauf(); $('.korb').classList.remove('hopp'); void $('.korb').offsetWidth; $('.korb').classList.add('hopp');
      m.textContent = 'Liegt im Warenkorb. '; const a = document.createElement('a'); a.href = tief + 'warenkorb.html'; a.textContent = 'Jetzt ansehen'; m.append(a);
    });
    const gross = $('.galerie .gross img'), kn = [...document.querySelectorAll('.klein-bilder button')];
    kn.forEach(b => b.addEventListener('click', () => { gross.src = b.dataset.bild; gross.alt = b.dataset.alt; kn.forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    kauf();
  }

  // Warenkorb
  const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
  function kasse() {
    const l = $('#posten'); if (!l || !$('#fertig').hidden) return;
    $('#leer').hidden = !!korb.length; $('#kasse').hidden = !korb.length;
    let summe = 0, gramm = 0, pflicht = false;
    l.replaceChildren(...korb.map(p => {
      const w = WAREN[p.id], c = w.st.find(x => x[0] === p.g)[1]; summe += c * p.n; gramm += p.g * p.n; if (p.id !== 'malbuch') pflicht = true;
      const weg = el('button', { type: 'button', className: 'weg', textContent: 'Entfernen' }); weg.setAttribute('aria-label', `${w.name} entfernen`);
      weg.onclick = () => { korb = korb.filter(x => x !== p); sichern(); kasse(); $('#korb-titel').tabIndex = -1; $('#korb-titel').focus({ preventScroll: true }); };
      const text = el('div', {}, el('a', { href: `produkt/${p.id}.html`, textContent: w.name }), el('span', { textContent: [w.art !== w.name && w.art, p.g && `${p.g} g`].filter(Boolean).join(', ') }));
      if (w.max > 1) {
        const n = el('input', { type: 'number', min: 1, max: w.max, value: p.n }); n.setAttribute('aria-label', `Anzahl ${w.name}`);
        n.onchange = () => { p.n = Math.min(w.max, Math.max(1, n.value | 0)); sichern(); kasse(); }; text.append(n);
      }
      text.append(weg);
      return el('li', {}, el('img', { src: `bilder/shop/${p.id}-1.webp`, alt: '' }), text, el('b', { textContent: euro(c * p.n) }));
    }));
    const v = !pflicht ? 0 : gramm <= 5000 ? 800 : gramm <= 10000 ? 1100 : null;
    const z = (a, b, k) => [el('dt', { textContent: a, className: k || '' }), el('dd', { textContent: b, className: k || '' })];
    $('#summen').replaceChildren(...z('Wolle und Artikel', euro(summe)), ...z('Versand mit DHL, voraussichtlich', v === null ? 'auf Anfrage' : v ? euro(v) : 'kostenlos'), ...z('Zusammen', euro(summe + (v || 0)) + (v === null ? ' + Versand' : ''), 'ges'));
  }
  kasse();
  $('#bestellung')?.addEventListener('submit', e => {
    e.preventDefault(); korb = []; sichern(); e.target.reset();
    $('#kasse').hidden = true; $('#korb-titel').hidden = true; $('#fertig').hidden = false; $('#fertig').focus(); scrollTo(0, 0);
  });

  // Anliefererklärung
  const a = $('#erklaerung');
  if (a) {
    const art = new URLSearchParams(location.search).get('art'); if (['vlies', 'band', 'garn'].includes(art)) a.querySelector(`[value=${art}]`).checked = true;
    a.addEventListener('submit', e => { e.preventDefault(); print(); });
  }
})();
