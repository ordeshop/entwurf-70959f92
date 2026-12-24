'use strict';
// Zeichnet Wolle aus einzelnen Fasern. zustand: 0 = wirr, 1 = gekrempelt.
(() => {
  const zufall = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
  const glatt = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);
  const hexe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const PI2 = Math.PI * 2;

  function fasern(anzahl, saat) {
    const r = zufall(saat), g = () => (r() + r() + r() + r() - 2) / 1.15;
    return Array.from({ length: anzahl }, () => ({
      t: r() * 1.3 - .15, l: .1 + r() * .16, v: g(), w: r(), ph: r() * PI2, frei: r() < .07 ? 1 + r() * 1.6 : 1,
      fx: r(), fy: r(), wi: r() * PI2, kr: (r() - .5) * 9, gr: .5 + r() * .9, ton: r()
    })).sort((a, b) => a.w - b.w);
  }
  // Mittellinie und halbe Breite je Form, x von 0 bis 1, Angaben in Teilen der Höhe
  const FORM = {
    vlies: { m: u => .5 + .05 * Math.sin(u * 5), b: () => .33, dreh: 0 },
    band: { m: u => .5 + .2 * Math.sin(u * 6.4 + .3), b: () => .14, dreh: 0 },
    garn: { m: u => .5 - .2 * Math.sin(u * 6.4 + .3), b: () => .062, dreh: 1 },
    probe: { m: u => .5 + .12 * Math.sin(u * 4), b: () => .5, dreh: 0 }
  };
  function zeichnen(cv, liste, o) {
    const B = cv.width, H = cv.height, c = cv.getContext('2d'), form = FORM[o.form], K = 13;
    const hell = hexe(o.hell), dunkel = hexe(o.dunkel), STUFEN = 9, wege = Array.from({ length: STUFEN }, () => new Path2D());
    c.clearRect(0, 0, B, H);
    for (const f of liste) {
      const p = new Path2D(); let licht = 0;
      const L = f.l * (form.dreh ? .8 : 1);
      // Flocken: Fasern sammeln sich um Haufen
      const hx = (Math.floor(f.fx * 9) + .5) / 9 * (o.wirrBis || 1), hy = .5 + (((Math.floor(f.fx * 9) * 5) % 9) / 9 - .45) * .38;
      const rx = hx * B + Math.cos(f.ph) * Math.sqrt(f.fy) * H * .3, ry = hy * H + Math.sin(f.ph) * Math.sqrt(f.fy) * H * .24;
      let wx = rx, wy = ry, a = f.wi;
      const schritt = f.gr * H * .036;
      for (let k = 0; k <= K; k++) {
        const u = f.t + L * k / K;
        a += f.kr / K + Math.sin(k * .9 + f.ph) * .28; wx += Math.cos(a) * schritt; wy += Math.sin(a) * schritt;
        const b = form.b(u) * f.frei * (o.menge || 1); let v = f.v, s;
        if (form.dreh) { const q = u * PI2 * 7 + f.ph; v = Math.sin(q) * (.55 + .45 * f.w); s = Math.cos(q) * .5 + .5; }
        else s = .5 + .5 * f.w - Math.abs(f.v) * .25;
        const well = form.dreh ? 0 : Math.sin(u * 26 + f.ph) * .012 + Math.sin(u * 9 + f.ph * 2) * .014;
        const x = u * B, y = (form.m(u) + v * b + well) * H;
        const m = o.front === undefined ? 1 : glatt((u - o.front) / .2 + .5);
        const px = wx + (x - wx) * m, py = wy + (y - wy) * m;
        k ? p.lineTo(px, py) : p.moveTo(px, py);
        if (k === 6) licht = s * m + (.35 + .5 * f.w) * (1 - m) - (y / H - form.m(u)) * (form.dreh ? 2.2 : .7) * m;
      }
      wege[Math.min(STUFEN - 1, Math.max(0, Math.floor((licht * .8 + f.ton * .2) * STUFEN)))].addPath(p);
    }
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = (o.dick || 1.1) * o.dpr;
    wege.forEach((w, i) => {
      const t = i / (STUFEN - 1), f = dunkel.map((d, k) => Math.round(d + (hell[k] - d) * t));
      c.strokeStyle = `rgba(${f},${o.deck || .5})`; c.stroke(w);
    });
  }
  const NUANCE = { hell: '#A39A8F', dunkel: '#2F2924' };
  const merk = new WeakMap();
  // menge verändert nur die Dicke, die Fasern bleiben dieselben
  window.Faser = (cv, extra = {}) => {
    const d = cv.dataset, r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), form = extra.form || d.faser;
    const B = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (cv.width !== B) cv.width = B; if (cv.height !== H) cv.height = H;
    const n = Math.min(3800, Math.round(Math.sqrt(r.width * r.height) * ({ vlies: 5.5, band: 5, garn: 4, probe: 9 }[form])));
    let m = merk.get(cv); if (!m || m.length !== n) merk.set(cv, m = fasern(n, 11 + (d.faser || form).length * 7));
    zeichnen(cv, m, { form, menge: extra.menge || 1, hell: d.hell || NUANCE.hell, dunkel: d.dunkel || NUANCE.dunkel, dpr, dick: +d.dick || .9, deck: .55 });
  };
  document.querySelectorAll('canvas[data-faser]').forEach(cv => new ResizeObserver(() => window.Faser(cv)).observe(cv));
})();
