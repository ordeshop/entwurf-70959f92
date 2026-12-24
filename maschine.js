'use strict';
// Krempelmaschine im Schnitt: Zuführtisch, Vorreißer, Trommel mit 4 Arbeiter-/Wenderpaaren, Abnehmer.
// Die Wolle läuft auf einer Bahn durch die Walzen: links wirr, rechts geordnet.
(() => {
  const cv = document.getElementById('maschine'); if (!cv) return;
  const c = cv.getContext('2d'), G = Math.PI / 180, PI2 = Math.PI * 2;
  const LINIE = '#24402F', ROT = '#A8502A', WOLLE = ['#8E857A', '#6B6259', '#4A423B', '#2F2924'];
  const T = [820, 430, 230], V = [540, 548, 75], D = [1160, 505, 120], BODEN = 742;
  const glatt = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);

  // Bahn der Wolle als dichte Punktliste mit gleichem Abstand
  const roh = [];
  const bogen = ([x, y, r], a, b) => { for (let i = 0; i <= 120; i++) { const w = (a + (b - a) * i / 120) * G; roh.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } };
  roh.push([-900, 548], [440, 548]);
  bogen([V[0], V[1], 80], 176, -23); bogen([T[0], T[1], 235], 157, 372); bogen([D[0], D[1], 125], 192, 90);
  roh.push([2700, 630]);
  const S = 4, bahn = []; let rest = 0;
  for (let i = 1; i < roh.length; i++) {
    const [x0, y0] = roh[i - 1], [x1, y1] = roh[i], l = Math.hypot(x1 - x0, y1 - y0); if (l < .01) continue;
    for (; rest < l; rest += S) bahn.push([x0 + (x1 - x0) * rest / l, y0 + (y1 - y0) * rest / l]);
    rest -= l;
  }
  const N = bahn.length, LANG = N * S;
  const normal = bahn.map((p, i) => { const a = bahn[Math.max(0, i - 2)], b = bahn[Math.min(N - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const EIN = 1340, AUS = bahn.findIndex((p, i) => i * S > 2200 && p[0] > 1165 && p[1] > 628) * S;
  const breite = s => s < EIN ? 26 : s < EIN + 220 ? 26 - 19 * (s - EIN) / 220 : s < AUS ? 7 : 7 + 15 * glatt((s - AUS) / 170) - 8 * glatt((s - AUS - 190) / 60) + 6 * glatt((s - AUS - 290) / 200);

  let r = 7; const z = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const fasern = Array.from({ length: 2300 }, () => ({ s: z() * LANG, v: (z() + z() + z() - 1.5) / 1.1, l: 55 + z() * 75, k: (z() - .5) * 9, w: z() * PI2, g: 5 + z() * 8, h: z(), f: z() * 4 | 0, ab: z() < .05 ? 2.4 : 1 }));

  let dpr = 1, W = 0, H = 0, mass = 1, ox = 0, oy = 0, schmal = false;
  function groesse() {
    const b = cv.getBoundingClientRect(); if (!b.width) return;
    W = b.width; H = b.height; schmal = W < 960; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    mass = schmal ? Math.min(W / 1010, H / 668) : Math.min(H / 668, W / 1480);
    const legen = () => { ox = W * (schmal ? .49 : .53) - 820 * mass; oy = H - (BODEN + 8) * mass; };
    legen();
    if (!schmal) {
      // so weit verkleinern, bis Überschrift und Knopf frei stehen
      const oben = b.top, rand = 22, bereich = document.createRange(); bereich.selectNodeContents(document.querySelector('h1'));
      const t = bereich.getBoundingClientRect(), d = document.querySelector('.dazu .knopf').getBoundingClientRect();
      const trifft = () => ox + 1108 * mass + 170 > d.left && oy + 178 * mass - 12 < d.bottom - oben + 12 ||
        paare.flat().some(([x, y, r]) => ox + (x - r) * mass < t.right + rand && oy + (y - r) * mass < t.bottom - oben + rand / 2);
      while (mass > .45 && trifft()) { mass *= .985; legen(); }
    }
  }
  const kreis = (x, y, rad) => { c.moveTo(x + rad, y); c.arc(x, y, rad, 0, PI2); };
  const strich = (w, f = LINIE, a = 1) => { c.lineWidth = w / mass; c.strokeStyle = f; c.globalAlpha = a; c.stroke(); c.globalAlpha = 1; };

  function walze([x, y, rad], winkel, { speichen = 0, zaehne = 0, nabe = 6, kranz = 0 }) {
    c.beginPath(); kreis(x, y, rad); c.fillStyle = '#F5F6F2'; c.fill(); strich(1.5);
    c.beginPath(); if (kranz) kreis(x, y, rad - kranz); kreis(x, y, nabe);
    strich(1);
    c.beginPath();
    for (let i = 0; i < speichen; i++) {
      const a = winkel + i * PI2 / speichen, q = .035 * (rad > 100 ? 1 : 2.4), aussen = rad - kranz;
      for (const d of [-1, 1]) { c.moveTo(x + Math.cos(a + d * q * 4) * nabe, y + Math.sin(a + d * q * 4) * nabe); c.lineTo(x + Math.cos(a + d * q) * aussen, y + Math.sin(a + d * q) * aussen); }
    }
    strich(1);
    c.beginPath();
    for (let i = 0; i < zaehne; i++) { const a = winkel + i * PI2 / zaehne; c.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); c.lineTo(x + Math.cos(a + .02) * (rad - 7), y + Math.sin(a + .02) * (rad - 7)); }
    strich(.8, LINIE, .7);
  }

  const paare = [-152, -115, -78, -41].map(a => {
    const p = (w, rad) => [T[0] + Math.cos(w * G) * (T[2] + rad + 9), T[1] + Math.sin(w * G) * (T[2] + rad + 9), rad];
    return [p(a, 45), p(a - 17, 23)];
  });

  function bild(weg) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(dpr * mass, 0, 0, dpr * mass, ox * dpr, oy * dpr);
    const li = -ox / mass, re = (W - ox) / mass;
    // Gestell
    c.beginPath(); c.moveTo(li, BODEN); c.lineTo(re, BODEN); strich(1.5);
    c.beginPath();
    for (const [x, y] of [[620, 470], [1020, 470], [1160, 505], [540, 548]]) { c.moveTo(x - 9, y); c.lineTo(x - 13, BODEN); c.moveTo(x + 9, y); c.lineTo(x + 13, BODEN); }
    c.moveTo(500, 690); c.lineTo(1230, 690); c.moveTo(500, 706); c.lineTo(1230, 706); strich(1, LINIE, .75);
    // Zuführtisch mit laufendem Band, Ablage rechts
    c.beginPath(); c.moveTo(li, 574); c.lineTo(424, 574); c.arc(424, 588, 14, -Math.PI / 2, Math.PI / 2); c.lineTo(li, 602); strich(1.5);
    c.beginPath(); for (let x = 424 - 58; x > li - 60; x -= 116) { kreis(x, 588, 9); } for (let x = 424 + (weg % 24) - 24; x > li; x -= 24) { c.moveTo(x, 574); c.lineTo(x, 579); } strich(1, LINIE, .7);
    c.beginPath(); for (let x = 330; x > li; x -= 420) { c.moveTo(x, 602); c.lineTo(x, BODEN); c.moveTo(x + 12, 602); c.lineTo(x + 12, BODEN); } strich(1, LINIE, .75);
    c.beginPath(); c.moveTo(1500, 652); c.lineTo(re + 5, 652); c.moveTo(1500, 664); c.lineTo(re + 5, 664); c.moveTo(1500, 652); c.lineTo(1500, 664);
    for (let x = 1560; x < re; x += 420) { c.moveTo(x, 664); c.lineTo(x, BODEN); c.moveTo(x + 12, 664); c.lineTo(x + 12, BODEN); } strich(1, LINIE, .75);
    // Walzen, alle mit gleicher Umfangsgeschwindigkeit
    walze(T, weg / T[2], { speichen: 6, zaehne: 150, nabe: 26, kranz: 24 });
    walze(D, -weg / D[2], { speichen: 5, zaehne: 84, nabe: 16, kranz: 16 });
    walze(V, -weg / V[2], { speichen: 4, zaehne: 46, nabe: 11, kranz: 12 });
    for (const [a, w] of paare) { walze(a, -weg / 90, { speichen: 4, zaehne: 34, nabe: 8 }); walze(w, weg / 60, { speichen: 0, zaehne: 18, nabe: 5 }); }
    walze([447, 520, 20], weg / 20, { zaehne: 14, nabe: 5 }); walze([447, 578, 20], -weg / 20, { zaehne: 14, nabe: 5 });
    walze([1372, 604, 19], weg / 19, { zaehne: 0, nabe: 5, speichen: 3 }); walze([1372, 656, 19], -weg / 19, { zaehne: 0, nabe: 5, speichen: 3 });
    // Antriebsriemen, einzige Farbe
    c.beginPath();
    { const [x0, y0, r0, x1, y1, r1] = [T[0], T[1], 62, D[0], D[1], 34], a = Math.atan2(y1 - y0, x1 - x0), q = Math.acos((r0 - r1) / Math.hypot(x1 - x0, y1 - y0));
      c.arc(x0, y0, r0, a + q, a - q + PI2); c.arc(x1, y1, r1, a - q, a + q); c.closePath(); strich(schmal ? 2 : 3, ROT);
      c.beginPath(); kreis(x0, y0, r0 - 5); kreis(x1, y1, r1 - 5); strich(1); }
    // Wolle
    const wege = WOLLE.map(() => new Path2D());
    for (let i = 0; i < fasern.length; i += schmal ? 2 : 1) {
      const f = fasern[i], s = (f.s + weg) % LANG, m = glatt((s - EIN + 30) / 170), mitte = bahn[Math.min(N - 1, s / S | 0)];
      if (mitte[0] < li - 120 || mitte[0] > re + 120) continue;
      const p = wege[f.f]; let a = f.w;
      // auf dem Tisch: lockere Haufen
      const berg = 34 + 26 * Math.sin((f.s % LANG) * .017 + 1) + 14 * Math.sin((f.s % LANG) * .041);
      let x = mitte[0] + Math.cos(f.w) * 16, y = 566 - f.h * Math.max(12, berg) * 1.5;
      for (let k = 0; k <= 9; k++) {
        a += f.k / 9 + Math.sin(k + f.w) * .35; x += Math.cos(a) * f.g; y += Math.sin(a) * f.g * .8;
        let px = x, py = Math.min(y, 572);
        if (m > 0) {
          const q = Math.min(LANG - 1, Math.max(0, s + (k / 9 - .5) * f.l)), j = q / S | 0, b = bahn[j], n = normal[j], o = f.v * breite(q) * (q > AUS ? f.ab : 1) + Math.sin(q * .03 + f.w) * 1.5;
          const gx = b[0] + n[0] * o, gy = b[1] + n[1] * o; px += (gx - px) * m; py += (gy - py) * m;
        }
        k ? p.lineTo(px, py) : p.moveTo(px, py);
      }
    }
    c.lineJoin = 'round'; c.lineWidth = (schmal ? .7 : .9) / mass; c.globalAlpha = .55;
    wege.forEach((p, i) => { c.strokeStyle = WOLLE[i]; c.stroke(p); }); c.globalAlpha = 1;
    // Beschriftung wie auf einer alten Konstruktionszeichnung
    if (!schmal) {
      c.font = `600 ${14 / mass}px "Red Hat Display",sans-serif`; c.fillStyle = LINIE;
      const wort = (t, x, y, zx, zy, seite) => { c.beginPath(); c.moveTo(zx, zy); c.lineTo(x, y); c.lineTo(x + seite * 26, y); strich(1); c.textAlign = seite > 0 ? 'left' : 'right'; c.fillText(t, x + seite * 34, y + 4.5 / mass); };
      wort('Arbeiter und Wender', 1108, 178, paare[3][0][0] + 34, paare[3][0][1] - 32, 1);
      wort('Trommel', 1108, 330, T[0] + 196, T[1] - 66, 1);
      wort('Abnehmer', 1300, 440, D[0] + 100, D[1] - 32, 1);
    }
  }
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  let weg = 400, letzte = 0, sichtbar = true, laeuft = false, an = true;
  const knopf = document.getElementById('anhalten');
  function takt(t) {
    if (!sichtbar || !an || document.hidden) { laeuft = false; return; }
    weg = (weg + Math.min(50, t - letzte) * .052) % (LANG * 1000); letzte = t; bild(weg); requestAnimationFrame(takt);
  }
  const start = () => { if (!laeuft && sichtbar && an) { laeuft = true; letzte = performance.now(); requestAnimationFrame(takt); } };
  if (ruhig.matches) an = false;
  const beschriften = () => { knopf.textContent = an ? 'Maschine anhalten' : 'Maschine starten'; };
  knopf.addEventListener('click', () => { an = !an; beschriften(); start(); }); beschriften();
  new ResizeObserver(() => { groesse(); bild(weg); }).observe(cv);
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; start(); }).observe(cv);
  document.addEventListener('visibilitychange', start);
  document.fonts?.ready.then(() => { groesse(); bild(weg); });
})();
