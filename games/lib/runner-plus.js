/* RunnerPlus: the shared look for the number runs, the drop games and Crazy Snake.
   Load it after the game's own script:  <script>window.RPLUS={theme:'space'};</script><script src="lib/runner-plus.js"></script>
   The rules, levels, ball sizes, voice and saved progress all stay in each game. This file swaps the drawing for a richer one
   (scenery, track, buttons, titles) and adds: near-perfect run stars and streaks (runs), a "what comes next" ladder, combos and a
   Shake button (drops), and a boost button, a mini map and your place in the pack (snake). */
(function () {
  'use strict';
  const O = window.RPLUS || {}, TH = O.theme || 'space', TAU = Math.PI * 2;
  const KIND = typeof trackW !== 'undefined' ? 'run' : typeof box !== 'undefined' ? 'drop' : 'snake';
  const ID = location.pathname.split('/').pop().replace(/(-3d)?\.html$/, '');
  const save = (k, v) => { try { localStorage.setItem('rp_' + ID + '_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem('rp_' + ID + '_' + k)); return v === null ? d : v; } catch (e) { return d; } };

  /* ---- round, friendly lettering everywhere the game asks for Arial ---- */
  try {
    const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
    Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', { configurable: true, get: d.get, set(v) { d.set.call(this, String(v).replace(/^bold /, '700 ').replace(/Arial/, 'Fredoka,"Arial Rounded MT Bold",Arial')); } });
    const f = new FontFace('Fredoka', 'url(../fonts/fredoka.woff2)', { weight: '300 700' }); document.fonts.add(f); f.load().catch(() => {});
  } catch (e) {}

  /* ---- little helpers ---- */
  function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  const mix = (h, a) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a))); return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };
  const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#6a4c93';
  function pill(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function circ(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function starPath(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
  function star(g, x, y, r, on) { starPath(g, x, y, r); g.lineJoin = 'round'; g.lineWidth = r * 0.32; g.strokeStyle = on ? '#b86a00' : 'rgba(255,255,255,.35)'; g.stroke(); if (on) { const k = g.createLinearGradient(x, y - r, x, y + r); k.addColorStop(0, '#fff3a0'); k.addColorStop(1, '#ffb300'); g.fillStyle = k; } else g.fillStyle = 'rgba(10,8,40,.55)'; g.fill(); }

  /* ---- scenery ---- */
  function planet(g, x, y, r, a, b, ring) {
    const k = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05); k.addColorStop(0, mix(a, 0.35)); k.addColorStop(0.5, a); k.addColorStop(1, b);
    if (ring) { g.save(); g.translate(x, y); g.rotate(-0.35); g.lineWidth = r * 0.2; g.strokeStyle = ring; g.beginPath(); g.ellipse(0, 0, r * 1.7, r * 0.42, 0, Math.PI, TAU); g.stroke(); g.restore(); }
    circ(g, x, y, r, k); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.globalAlpha *= 0.22;
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : b; g.fillRect(x - r, y - r * 0.7 + i * r * 0.42, r * 2, r * 0.17); } g.restore();
    if (ring) { g.save(); g.translate(x, y); g.rotate(-0.35); g.lineWidth = r * 0.2; g.strokeStyle = ring; g.beginPath(); g.ellipse(0, 0, r * 1.7, r * 0.42, 0, 0, Math.PI); g.stroke(); g.restore(); }
  }
  function tree(g, x, y, r, c) { g.fillStyle = 'rgba(0,40,10,.22)'; g.beginPath(); g.ellipse(x + r * 0.25, y + r * 0.35, r * 1.1, r, 0, 0, TAU); g.fill(); for (const [a, b, q, k] of [[0, 0, 1, -0.18], [-0.35, 0.15, 0.62, 0], [0.32, 0.2, 0.55, 0.02], [0.05, -0.35, 0.6, 0.1], [-0.15, -0.2, 0.34, 0.3]]) circ(g, x + a * r, y + b * r, q * r, mix(c, k)); }
  function flower(g, x, y, r, c) { for (let i = 0; i < 5; i++) circ(g, x + Math.cos(i * TAU / 5) * r, y + Math.sin(i * TAU / 5) * r, r * 0.72, c); circ(g, x, y, r * 0.6, '#ffd43b'); }
  function roof(g, x, y, w, h, c) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 7, y + 9, w, h); g.fillStyle = mix(c, 0.12); g.fillRect(x, y, w, h / 2); g.fillStyle = mix(c, -0.16); g.fillRect(x, y + h / 2, w, h / 2); g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + w * i / 6, y); g.lineTo(x + w * i / 6, y + h); g.stroke(); } g.fillStyle = mix(c, 0.35); g.fillRect(x - 3, y + h / 2 - 3, w + 6, 6); g.fillStyle = '#8c4a3a'; g.fillRect(x + w * 0.68, y + h * 0.12, w * 0.15, h * 0.18); }
  function palm(g, x, y, r) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + r * 0.3, y + r * 0.4, r, r * 0.8, 0, 0, TAU); g.fill(); for (let i = 0; i < 7; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 7); g.fillStyle = i % 2 ? '#2f9e44' : '#51b85e'; g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.19, 0, 0, TAU); g.fill(); g.restore(); } circ(g, x, y, r * 0.16, '#8a5a2b'); }
  function car(g, x, y, s, c) { g.fillStyle = 'rgba(0,0,0,.22)'; pill(g, x - 0.5 * s + 4, y - s + 5, s, s * 2, s * 0.3); g.fill(); g.fillStyle = c; pill(g, x - 0.5 * s, y - s, s, s * 2, s * 0.3); g.fill(); g.fillStyle = '#22314a'; pill(g, x - 0.36 * s, y - 0.55 * s, s * 0.72, s * 0.4, 4); g.fill(); pill(g, x - 0.36 * s, y + 0.4 * s, s * 0.72, s * 0.3, 4); g.fill(); }

  const TILE = 1100; let cache = {}, key = '';
  function sizes() { const k = W + 'x' + H; if (k !== key) { key = k; cache = {}; } }
  function backdrop() { // the part that does not move
    if (cache.back) return cache.back; const c = canvas(W, H), g = c.getContext('2d'), R = seeded(77);
    const sky = { space: ['#090626', '#2c1766', '#5a2a86'], garage: ['#6cc3f7', '#c9ecff', '#e9f8ff'] }[TH] || ['#3a9d4a', '#5bbf5a', '#3a9d4a'];
    const k = g.createLinearGradient(0, 0, 0, H); sky.forEach((q, i) => k.addColorStop(i / (sky.length - 1), q)); g.fillStyle = k; g.fillRect(0, 0, W, H);
    if (TH === 'space') { for (const [x, y, r, q] of [[0.15, 0.25, 0.5, '255,90,190'], [0.88, 0.6, 0.55, '70,130,255'], [0.55, 1, 0.5, '150,80,255'], [0.75, 0.08, 0.35, '40,210,220']]) { const z = Math.max(W, H) * r, n = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, z); n.addColorStop(0, 'rgba(' + q + ',.33)'); n.addColorStop(1, 'rgba(' + q + ',0)'); g.fillStyle = n; g.fillRect(0, 0, W, H); }
      for (let i = 0; i < 160; i++) circ(g, R() * W, R() * H, 0.5 + R() * 1.4, 'rgba(255,255,255,' + (0.25 + R() * 0.6) + ')');
      if (KIND === 'drop') { const m = Math.min(W, H); planet(g, W * 0.05, H * 0.93, m * 0.17, '#ff9a5a', '#8a3410', '#ffd9a0'); planet(g, W * 0.95, H * 0.28, m * 0.1, '#6ad0ff', '#16509a'); planet(g, W * 0.9, H * 0.9, m * 0.06, '#d2c6ff', '#6a5aa8'); } }
    if (TH === 'garage') { const m = Math.min(W, H); circ(g, W * 0.86, H * 0.2, m * 0.13, 'rgba(255,238,150,.5)'); circ(g, W * 0.86, H * 0.2, m * 0.09, '#ffe066');
      for (const [x, y, r] of [[0.1, 0.22, 0.07], [0.32, 0.12, 0.05], [0.7, 0.3, 0.05]]) for (const [a, b, q] of [[-1, 0.2, 0.7], [0, 0, 1], [1, 0.2, 0.75], [0, 0.35, 0.8]]) circ(g, x * W + a * r * m, y * H + b * r * m, r * m * q, '#fff');
      g.fillStyle = '#93cf8a'; g.beginPath(); g.moveTo(0, H * 0.7); g.quadraticCurveTo(W * 0.25, H * 0.5, W * 0.5, H * 0.68); g.quadraticCurveTo(W * 0.8, H * 0.52, W, H * 0.66); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      const cols = ['#ff8f70', '#7aa7ff', '#ffd166', '#9d8cff', '#6fd3b5', '#f78fb3']; for (let x = 0, i = 0; x < W; i++) { const w = m * (0.09 + R() * 0.07), h = m * (0.12 + R() * 0.22); g.fillStyle = cols[i % 6]; g.fillRect(x, H * 0.8 - h, w, h); g.fillStyle = 'rgba(255,255,255,.7)'; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / (m * 0.055)); b++) g.fillRect(x + w * (0.15 + a * 0.28), H * 0.8 - h + m * 0.02 + b * m * 0.05, w * 0.15, m * 0.024); x += w + m * 0.012; }
      g.fillStyle = '#59636e'; g.fillRect(0, H * 0.8, W, H * 0.2); g.fillStyle = '#d9dee3'; g.fillRect(0, H * 0.8, W, 8); g.fillStyle = '#ffd84d'; for (let x = 10; x < W; x += 90) g.fillRect(x, H * 0.9, 50, 8); }
    return cache.back = c;
  }
  function wrapY(g, y, r, fn) { fn(y); if (y - r < 0) fn(y + TILE); if (y + r > TILE) fn(y - TILE); }
  function sideTile() { // scenery that slides past on both sides
    if (cache.side) return cache.side; const c = canvas(W, TILE), g = c.getContext('2d'), R = seeded(4242), L = trackX - 14, Rr = trackX + trackW + 14;
    const put = (n, r, fn, gap) => { const used = []; for (let i = 0, t = 0; i < n && t < 300; t++) { const s = r * (0.75 + R() * 0.5), left = R() < 0.5, room = left ? L : W - Rr; const x = left ? L - s - R() * Math.max(1, room - s * 0.5) : Rr + s + R() * Math.max(1, room - s * 0.5), y = R() * TILE; if (used.some(u => Math.hypot(u[0] - x, u[1] - y) < (u[2] + s) * (gap || 1))) continue; used.push([x, y, s]); wrapY(g, y, s * 1.8, q => fn(x, q, s, R)); i++; } };
    const u = Math.max(26, Math.min(W, H) * 0.06);
    if (TH === 'space') { put(26, 3, (x, y, s) => { g.globalAlpha = 0.9; star(g, x, y, s, true); g.globalAlpha = 1; });
      const P = [['#ff9a5a', '#8a3410', '#ffd9a0'], ['#6ad0ff', '#16509a'], ['#9be36a', '#2c6a1a'], ['#ff8ac0', '#8a1f5c'], ['#d2c6ff', '#6a5aa8', '#fff2c0'], ['#ffd45c', '#a8620a']]; put(8, u * 1.15, (x, y, s) => { const p = P[Math.abs(Math.floor(y / 3 + s)) % 6]; planet(g, x, y, s, p[0], p[1], p[2]); }, 1.6);
    } else {
      const k = g.createLinearGradient(0, 0, W, 0), base = { meadow: ['#4fae4a', '#6cc957'], coast: ['#1a8fd0', '#38b6e8'], town: ['#5fb457', '#7cc96a'] }[TH]; k.addColorStop(0, base[0]); k.addColorStop(0.5, base[1]); k.addColorStop(1, base[0]); g.fillStyle = k; g.fillRect(0, 0, W, TILE);
      if (TH === 'coast') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = R() * W, y = 20 + R() * (TILE - 40); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 8, x + 16, y); g.quadraticCurveTo(x + 24, y - 8, x + 32, y); g.stroke(); }
        put(7, u * 1.7, (x, y, s) => { circ(g, x, y, s * 1.22, 'rgba(160,235,255,.55)'); circ(g, x, y, s, '#f6dfa0'); circ(g, x - s * 0.1, y - s * 0.05, s * 0.72, '#6cc957'); palm(g, x - s * 0.25, y - s * 0.15, s * 0.48); palm(g, x + s * 0.3, y + s * 0.2, s * 0.38); }, 1.35);
        put(5, u * 0.7, (x, y, s) => { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * 0.6, y + s * 1.7); g.lineTo(x + s * 0.6, y + s * 1.7); g.fill(); g.fillStyle = '#c0532f'; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x + s * 0.7, y, x + s * 0.4, y + s * 0.8); g.lineTo(x - s * 0.4, y + s * 0.8); g.quadraticCurveTo(x - s * 0.7, y, x, y - s); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - s * 0.5); g.lineTo(x + s * 0.5, y + s * 0.4); g.lineTo(x, y + s * 0.4); g.fill(); }, 1.6);
      } else {
        g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < TILE; y += TILE / 5) g.fillRect(0, y, W, TILE / 10);
        g.strokeStyle = 'rgba(20,90,30,.35)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const x = R() * W, y = 12 + R() * (TILE - 20); g.beginPath(); g.moveTo(x - 4, y - 7); g.lineTo(x, y); g.lineTo(x + 4, y - 8); g.stroke(); }
        put(40, u * 0.13, (x, y, s, r) => flower(g, x, y, s, ['#ff8fb3', '#fff', '#ffa94d', '#c79bff'][Math.abs(Math.floor(x)) % 4]));
        if (TH === 'meadow') { put(3, u * 1.6, (x, y, s) => { g.fillStyle = '#d9c38a'; g.beginPath(); g.ellipse(x, y, s * 1.15, s * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = '#57c1ee'; g.beginPath(); g.ellipse(x, y, s, s * 0.66, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - s * 0.3, y - s * 0.2, s * 0.35, s * 0.1, 0, 0, TAU); g.fill(); circ(g, x + s * 0.35, y + s * 0.12, s * 0.16, '#3f9e3f'); }, 1.5);
          put(20, u * 0.95, (x, y, s) => tree(g, x, y, s, ['#2f8f3f', '#3fa34d', '#57a63a', '#c98a2b'][Math.abs(Math.floor(x * 7)) % 4])); }
        else { put(13, u * 1.35, (x, y, s) => roof(g, x - s, y - s * 0.75, s * 2, s * 1.5, ['#c8553d', '#6b7fa8', '#a8704f', '#4f8a8b', '#b5476a'][Math.abs(Math.floor(x * 3)) % 5]), 1.25);
          put(9, u * 0.4, (x, y, s) => tree(g, x, y, s, '#3fa34d')); put(6, u * 0.42, (x, y, s) => car(g, x, y, s, ['#e63946', '#ffd166', '#3a86ff', '#fff'][Math.abs(Math.floor(x * 5)) % 4])); }
      }
    }
    return cache.side = c;
  }
  function trackTile() {
    if (cache.track) return cache.track; const T = 224, pad = 18, c = canvas(trackW + pad * 2, T), g = c.getContext('2d'), w = trackW, R = seeded(9);
    const S = { space: ['#3a2380', '#5b3bb0', '#7fe3ff', '#d8f6ff'], meadow: ['#c99a5b', '#e0b777', '#7a5230', '#fff'], coast: ['#b87c46', '#d39a5f', '#7a4a22', '#fff'], town: ['#4a515c', '#5d6673', '#f2f4f7', '#fff'] }[TH] || ['#3a2380', '#5b3bb0', '#7fe3ff', '#fff'];
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(4, 0, w + pad * 2 - 4, T); const k = g.createLinearGradient(pad, 0, pad + w, 0); k.addColorStop(0, S[0]); k.addColorStop(0.5, S[1]); k.addColorStop(1, S[0]); g.fillStyle = k; g.fillRect(pad, 0, w, T);
    if (TH === 'space') { g.fillStyle = 'rgba(255,255,255,.055)'; g.fillRect(pad, 0, w, T / 2); g.strokeStyle = 'rgba(150,225,255,.28)'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; for (let l = 0; l < 3; l++) { const x = pad + w * (l + 0.5) / 3, q = w * 0.06; g.beginPath(); g.moveTo(x - q, T * 0.32); g.lineTo(x, T * 0.32 - q * 0.8); g.lineTo(x + q, T * 0.32); g.stroke(); } }
    if (TH === 'meadow') { for (let i = 0; i < 46; i++) { g.fillStyle = R() < 0.5 ? 'rgba(90,55,20,.18)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(pad + 8 + R() * (w - 16), 8 + R() * (T - 16), 2 + R() * 6, 2 + R() * 4, 0, 0, TAU); g.fill(); } }
    if (TH === 'coast') { for (let y = 0; y < T; y += 28) { g.fillStyle = (y / 28) % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.08)'; g.fillRect(pad, y, w, 28); g.fillStyle = 'rgba(60,30,5,.38)'; g.fillRect(pad, y, w, 2.5); circ(g, pad + 10, y + 14, 2, 'rgba(50,25,5,.5)'); circ(g, pad + w - 10, y + 14, 2, 'rgba(50,25,5,.5)'); } }
    if (TH === 'town') for (let i = 0; i < 90; i++) circ(g, pad + R() * w, R() * T, 1 + R() * 1.4, R() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.16)');
    g.fillStyle = 'rgba(255,255,255,' + (TH === 'town' ? 0.95 : 0.5) + ')'; for (let l = 1; l < 3; l++) for (let y = 0; y < T; y += T / 4) { pill(g, pad + w * l / 3 - 3, y + 10, 6, T / 4 - 24, 3); g.fill(); }
    for (const s of [0, 1]) { const x = s ? pad + w : 4; if (TH === 'town') { for (let y = 0; y < T; y += T / 4) { g.fillStyle = '#e8ecf0'; g.fillRect(x, y, 14, T / 8); g.fillStyle = '#e0533d'; g.fillRect(x, y + T / 8, 14, T / 8); } } else { const e = g.createLinearGradient(x, 0, x + 14, 0); const q = TH === 'space' ? '#7fe3ff' : TH === 'meadow' ? '#8a5a2b' : '#8a5426'; e.addColorStop(0, mix(q, -0.3)); e.addColorStop(0.45, mix(q, 0.45)); e.addColorStop(1, mix(q, -0.3)); g.fillStyle = e; g.fillRect(x, 0, 14, T); if (TH !== 'space') for (let y = 0; y < T; y += T / 2) { g.fillStyle = mix(q, 0.2); pill(g, x - 3, y + 20, 20, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 24, 5, 18); } } }
    if (TH === 'space') { g.globalCompositeOperation = 'lighter'; for (const s of [0, 1]) { const x = s ? pad + w : pad, n = g.createLinearGradient(x - (s ? 60 : 0), 0, x + (s ? 0 : 60), 0); n.addColorStop(s ? 0 : 1, 'rgba(90,200,255,0)'); n.addColorStop(s ? 1 : 0, 'rgba(90,200,255,.3)'); g.fillStyle = n; g.fillRect(s ? x - 60 : x, 0, 60, T); } g.globalCompositeOperation = 'source-over'; }
    c.pad = pad; return cache.track = c;
  }
  function scroll(c, x, off) { const h = c.height; let y = ((off % h) + h) % h - h; for (; y < H; y += h) cx.drawImage(c, x, Math.round(y)); }

  /* ---- buttons, titles, screens ---- */
  window.shadeScreen = function () { const g = cx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75), a = state === 'title' ? 0.42 : 0.6; g.addColorStop(0, 'rgba(12,8,48,' + a + ')'); g.addColorStop(1, 'rgba(8,4,32,' + (a + 0.25) + ')'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40); cx.textAlign = 'center'; cx.textBaseline = 'middle'; };
  window.title = function (t, y, size, col) {
    t = String(t); cx.textAlign = 'center'; cx.textBaseline = 'middle'; const fs = uiFs(), isLevel = KIND === 'run' && state === 'title' && /^Level \d/.test(t);
    cx.font = 'bold ' + size + 'px Arial'; let w = cx.measureText(t).width; const extra = isLevel ? size * 2.9 : 0, max = isLevel ? fs * 9.4 : W * 0.94;
    if (w + extra > max) { size *= max / (w + extra); cx.font = 'bold ' + size + 'px Arial'; w = cx.measureText(t).width; }
    const big = size > fs * 1.35, x = W / 2 - (isLevel ? size * 1.45 : 0);
    cx.lineJoin = 'round'; cx.lineWidth = size * (big ? 0.24 : 0.16); cx.strokeStyle = big ? '#2a1260' : 'rgba(10,6,40,.7)'; if (big) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillText(t, x, y + size * 0.13); } cx.strokeText(t, x, y);
    if (big && (!col || col === '#ffd400')) { const g = cx.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.5, '#ffd43b'); g.addColorStop(1, '#ff9f1c'); cx.fillStyle = g; } else cx.fillStyle = col || '#ffd43b';
    cx.fillText(t, x, y);
    if (isLevel) { const s = (load('stars', {}) || {})[level] || 0; for (let i = 0; i < 3; i++) star(cx, x + w / 2 + size * (0.75 + i * 0.88), y - size * 0.05, size * 0.36, i < s); }
  };
  window.button = function (label, x, y, w, h, col, fn, fsz) {
    const c = hex(col), r = Math.min(h / 2, 26), d = Math.max(4, h * 0.1), play = /^(Play|Next level|Try again|Carry on)/.test(label), k = play ? 1 + Math.sin(performance.now() / 260) * 0.018 : 1; fsz = fsz || h * 0.42;
    cx.save(); if (k !== 1) { cx.translate(x + w / 2, y + h / 2); cx.scale(k, k); cx.translate(-x - w / 2, -y - h / 2); }
    cx.fillStyle = 'rgba(0,0,0,.3)'; pill(cx, x, y + d * 1.7, w, h, r); cx.fill(); cx.fillStyle = mix(c, -0.42); pill(cx, x, y + d, w, h, r); cx.fill();
    const g = cx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix(c, 0.34)); g.addColorStop(0.55, c); g.addColorStop(1, mix(c, -0.12)); cx.fillStyle = g; pill(cx, x, y, w, h, r); cx.fill();
    cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,255,255,.35)'; pill(cx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5); cx.stroke(); cx.fillStyle = 'rgba(255,255,255,.2)'; pill(cx, x + r * 0.45, y + h * 0.09, w - r * 0.9, h * 0.32, h * 0.16); cx.fill();
    cx.fillStyle = '#fff'; const mx = x + w / 2, my = y + h / 2;
    if (label === 'II') { for (const s of [-1, 1]) { pill(cx, mx + s * h * 0.13 - h * 0.065, my - h * 0.2, h * 0.13, h * 0.4, 3); cx.fill(); } }
    else if (label === '<' || label === '>') { const s = label === '<' ? -1 : 1, q = h * 0.2; cx.lineJoin = 'round'; cx.lineWidth = 5; cx.strokeStyle = '#fff'; cx.beginPath(); cx.moveTo(mx + s * q, my); cx.lineTo(mx - s * q * 0.75, my - q); cx.lineTo(mx - s * q * 0.75, my + q); cx.closePath(); cx.fill(); cx.stroke(); }
    else { cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = 'bold ' + fsz + 'px Arial'; const tw = cx.measureText(label).width; if (tw > w * 0.9) { fsz *= w * 0.9 / tw; cx.font = 'bold ' + fsz + 'px Arial'; } cx.fillStyle = 'rgba(0,0,0,.28)'; cx.fillText(label, mx, my + fsz * 0.09 + 1); cx.fillStyle = '#fff'; cx.fillText(label, mx, my + 1); }
    cx.restore(); buttons.push({ x, y, w, h: h + d, fn });
  };
  function tagPill(t, x, y, size, col, bg, align) { cx.font = 'bold ' + size + 'px Arial'; const w = cx.measureText(t).width + size * 1.4, h = size * 1.75; if (align === 'left') x += w / 2; if (align === 'right') x -= w / 2; cx.fillStyle = bg || 'rgba(12,8,48,.75)'; pill(cx, x - w / 2, y - h / 2, w, h, h / 2); cx.fill(); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = col || '#fff'; cx.fillText(t, x, y + 1); return w; }
  function ding(n) { if (typeof tone === 'function') tone(523.25 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(9, n)] / 12), 0.22, 'sine', 0.12, 0.08); }

  /* ---- effects shared by all: rings and sparkles ---- */
  let fx = [], lastT = performance.now();
  function ring(x, y, col, r) { fx.push({ k: 'r', x, y, col, r: r || 60, t: 0 }); }
  function sparkle(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 90 + Math.random() * 240; fx.push({ k: 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 6 + Math.random() * 9, t: 0, a: Math.random() * 6 }); } }
  function drawFx(map) { const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; fx = fx.filter(f => (f.t += dt) < (f.k === 'r' ? 0.6 : 0.9)); if (fx.length > 160) fx.splice(0, fx.length - 160);
    for (const f of fx) { const [x, y, z] = map ? map(f.x, f.y) : [f.x, f.y, 1]; if (f.k === 'r') { const p = f.t / 0.6; cx.globalAlpha = 1 - p; cx.strokeStyle = f.col; cx.lineWidth = 12 * (1 - p) * z + 1; cx.beginPath(); cx.arc(x, y, f.r * z * (0.5 + p * 1.9), 0, TAU); cx.stroke(); } else { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 420 * dt; cx.globalAlpha = Math.max(0, 1 - f.t / 0.9); cx.save(); cx.translate(x, y); cx.rotate(f.a + f.t * 5); starPath(cx, 0, 0, f.r * z); cx.fillStyle = '#ffe066'; cx.fill(); cx.restore(); } } cx.globalAlpha = 1; }
  window.RPlus = { drawFx };

  /* ================= the runs ================= */
  if (KIND === 'run') {
    let streak = 0, bestStreak = 0, bumps = 0, trail = [], done = false;
    const colOf = v => typeof PL !== 'undefined' ? (PL[kOf(v)] || {}).c || '#ffd43b' : COLS[Math.round(Math.log2(v)) % COLS.length];
    const start0 = window.startLevel, hit0 = window.hit, world0 = window.drawWorld, parts0 = window.drawParts, win0 = window.drawWin, hud0 = window.drawHud;
    window.startLevel = function () { streak = bestStreak = bumps = 0; trail = []; done = false; start0(); };
    window.hit = function (o) { const v = player.v; hit0(o);
      if (player.v > v) { streak++; bestStreak = Math.max(bestStreak, streak); ring(player.x, playerY, colOf(player.v), radius(player.v) * 1.3); sparkle(player.x, playerY, 6 + Math.min(10, streak * 2)); if (streak > 1) ding(streak); }
      else { bumps++; streak = 0; ring(o.x, playerY - (o.d - dist), '#ff7a7a', 50); }
      if (state === 'win' && !done) { done = true; const s = bumps === 0 ? 3 : bumps <= 2 ? 2 : 1, all = load('stars', {}) || {}; all[level] = Math.max(all[level] || 0, s); save('stars', all); won = s; } };
    let won = 0;
    window.drawBg = function () { sizes(); cx.drawImage(backdrop(), 0, 0, W, H); scroll(sideTile(), 0, dist * (TH === 'space' ? 0.35 : 1)); };
    window.drawTrack = function () { const t = trackTile(); scroll(t, trackX - t.pad, dist); };
    window.drawWorld = function () {
      if (state === 'play') { trail.push([player.x, dist]); } while (trail.length && dist - trail[0][1] > H * 0.3) trail.shift();
      const r = radius(player.v), col = colOf(player.v);
      if (trail.length > 2) for (let i = 0; i < trail.length; i += 2) { const q = trail[i], a = 1 - (dist - q[1]) / (H * 0.3); cx.globalAlpha = a * 0.4; circ(cx, q[0], playerY + dist - q[1], r * a * 0.85, i % 4 ? col : '#fff7c2'); } cx.globalAlpha = 1;
      world0(); };
    window.drawParts = function () { parts0(); drawFx(); };
    window.drawHud = function () { hud0(); const fs = uiFs(), y = 10 + fs * 2.2; if (streak > 1) tagPill('🔥 ' + streak + ' in a row', 14, y + fs * 1.2, fs * 0.8, '#ffe066', 'rgba(12,8,48,.75)', 'left'); };
    window.drawMsgs = function () { if (state === 'win' || state === 'fail') return; const fs = uiFs(); msgs.forEach((m, i) => { const age = 1.8 - m.life, k = age < 0.25 ? 0.6 + age * 2.2 : Math.max(1, 1.15 - (age - 0.25)); cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, m.life)); cx.translate(W / 2, H * 0.24 + i * fs * 2.1); let z = fs * 1.15; cx.font = 'bold ' + z + 'px Arial'; const w = cx.measureText(m.t).width; const f = Math.min(1, W * 0.86 / w); cx.scale(k * f, k * f); tagPill(m.t, 0, 0, z, m.col, 'rgba(18,10,62,.8)'); cx.restore(); }); cx.globalAlpha = 1; };
    window.drawWin = function () { win0(); const pl = typeof PL !== 'undefined', r = Math.min(W, H) * (pl ? 0.031 : 0.042), y = Math.max(r * 1.4, H * (pl ? 0.042 : 0.066)); for (let i = 0; i < 3; i++) star(cx, W / 2 + (i - 1) * r * 2.7, y - (i === 1 ? r * 0.25 : 0), r * (i === 1 ? 1.2 : 1) * (i < won ? 1 + Math.sin(performance.now() / 300 + i) * 0.05 : 1), i < won); const fs = uiFs(); if (W > H) { tagPill(won === 3 ? 'No bumps at all!' : bumps + (bumps === 1 ? ' bump. Go for 3!' : ' bumps. Go for 3!'), W * 0.17, H * 0.47, fs * 0.72, '#fff'); tagPill('Best run: ' + bestStreak + ' in a row', W * 0.83, H * 0.47, fs * 0.72, '#ffe066'); } };
  }

  /* ================= the drop games ================= */
  if (KIND === 'drop') {
    let combo = 0, comboT = 0, bestCombo = 0, shakes = 1, wob = 0; const wide = () => W - box.w > 460;
    const start0 = window.startGame, merge0 = window.merge, update0 = window.update, parts0 = window.drawParts, held0 = window.drawHeld, over0 = window.drawOver, phys = O.vehicles;
    window.startGame = function () { combo = bestCombo = 0; shakes = 1; start0(); };
    window.merge = function (a, c) { const x = (a.x + c.x) / 2, y = (a.y + c.y) / 2, r = Math.max(a.r, c.r); merge0(a, c); combo = comboT > 0 ? combo + 1 : 1; comboT = 1.6; bestCombo = Math.max(bestCombo, combo); ring(x, y, PL[Math.min(LIMIT, a.k + 1)].c, r * 1.3); if (combo > 1) { sparkle(x, y, 6 + combo * 2); ding(combo); floatText(x, y + r, combo + ' in a row!', '#ffe066'); } if (merges % 20 === 0) { shakes = Math.min(3, shakes + 1); } };
    window.update = function (dt) { comboT -= dt; wob = Math.max(0, wob - dt); update0(dt); };
    function shake() { if (!shakes || wob > 0) return; shakes--; wob = 0.5; danger = 0; tone(150, 0.35, 'sawtooth', 0.06); for (const b of balls) { b.vx += (Math.random() - 0.5) * box.w * 2.4; b.vy -= box.h * (0.5 + Math.random() * 0.7); b.age = 0; } }
    window.RPlus.shake = shake;
    window.drawBg = function () { sizes(); cx.drawImage(backdrop(), 0, 0, W, H); if (TH === 'space') for (const s of stars) { cx.globalAlpha = 0.25 + 0.6 * s.s * (0.6 + 0.4 * Math.sin(dist * 0.03 + s.x * 40)); circ(cx, s.x * W, s.y * H, 0.6 + s.s * 1.5, '#fff'); } cx.globalAlpha = 1; };
    window.drawBox = function () {
      const { x, y, w, h } = box, sp = TH === 'space', edge = sp ? '#7fe3ff' : '#ff9f1c'; cx.save(); if (wob > 0) cx.translate(Math.sin(wob * 60) * 8, 0);
      cx.fillStyle = 'rgba(0,0,0,.3)'; pill(cx, x - 6, y + 20, w + 24, h + 2, 28); cx.fill(); const g = cx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, sp ? 'rgba(120,190,255,.32)' : 'rgba(255,255,255,.72)'); g.addColorStop(0.5, sp ? 'rgba(50,30,120,.62)' : 'rgba(228,244,255,.82)'); g.addColorStop(1, sp ? 'rgba(120,190,255,.32)' : 'rgba(255,255,255,.72)'); cx.fillStyle = g; pill(cx, x, y - 6, w, h + 6, 18); cx.fill();
      cx.lineCap = 'round'; cx.lineJoin = 'round'; for (const [lw, c] of [[18, mix(edge, -0.45)], [11, edge], [4, 'rgba(255,255,255,.75)']]) { cx.lineWidth = lw; cx.strokeStyle = c; cx.beginPath(); const o = 9; cx.moveTo(x - o, y - 4); cx.lineTo(x - o, y + h - 14); cx.arcTo(x - o, y + h + o, x + 16, y + h + o, 24); cx.lineTo(x + w - 16, y + h + o); cx.arcTo(x + w + o, y + h + o, x + w + o, y + h - 14, 24); cx.lineTo(x + w + o, y - 4); cx.stroke(); }
      cx.fillStyle = 'rgba(255,255,255,.12)'; pill(cx, x + w * 0.05, y + h * 0.05, w * 0.06, h * 0.8, 20); cx.fill();
      const red = danger > 0 && Math.floor(dist / 8) % 2 === 0; cx.strokeStyle = red ? '#ff4a4a' : sp ? 'rgba(255,255,255,.4)' : 'rgba(40,60,90,.45)'; cx.lineWidth = red ? 6 : 3; cx.setLineDash([14, 14]); cx.beginPath(); cx.moveTo(x + 8, y); cx.lineTo(x + w - 8, y); cx.stroke(); cx.setLineDash([]); cx.restore(); cx.lineCap = 'butt'; };
    window.drawHeld = function () { held0(); if (state !== 'play' && state !== 'pause') return; panels(); };
    function panels() { const fs = uiFs(), top = 10 + fs * 2.4 + 14;
      if (wide()) { const pw = Math.min(210, (W - box.w) / 2 - 50), n = 8, x = (box.x - pw) / 2 - 4, hh = H - top - 20, rh = Math.min(66, (hh - fs * 1.8) / n), ph = rh * n + fs * 1.9; cx.fillStyle = 'rgba(12,8,48,.62)'; pill(cx, x, top, pw, ph, 24); cx.fill(); nameTag2(x + pw / 2, top + fs * 0.95, 'What comes next', fs * 0.62, '#cfe0ff');
        const from = Math.max(0, Math.min(LIMIT - n + 1, Math.round(loS))); for (let i = 0; i < n; i++) { const k = from + i, y = top + fs * 1.7 + rh * (i + 0.5), r = rh * 0.33; if (k > LIMIT) break; if (k <= Math.max(maxK, 3)) { drawPlanet(x + rh * 0.62, y, Math.pow(2, k), r, 'plain', 1, 1, 0); nameTag2(x + rh * 1.12, y, PL[k].short, Math.min(fs * 0.62, pw * 1.55 / Math.max(8, PL[k].short.length)), k === maxK ? '#ffe066' : '#fff', 'left'); } else { circ(cx, x + rh * 0.62, y, r, 'rgba(255,255,255,.16)'); nameTag2(x + rh * 0.62, y, '?', r * 1.3, '#fff'); nameTag2(x + rh * 1.12, y, 'Mystery', fs * 0.58, 'rgba(255,255,255,.6)', 'left'); } }
        const rx = box.x + box.w + (W - box.x - box.w - pw) / 2 + 4; cx.fillStyle = 'rgba(12,8,48,.62)'; pill(cx, rx, top, pw, fs * 6.4, 24); cx.fill(); nameTag2(rx + pw / 2, top + fs, 'Joined', fs * 0.62, '#cfe0ff'); nameTag2(rx + pw / 2, top + fs * 2.3, String(merges), fs * 1.5, '#ffe066'); nameTag2(rx + pw / 2, top + fs * 4, 'Best in a row', fs * 0.62, '#cfe0ff'); nameTag2(rx + pw / 2, top + fs * 5.2, String(bestCombo), fs * 1.2, '#fff');
        shakeBtn(rx, top + fs * 7.2, pw, fs * 2.8, fs * 0.95); }
      else { const bw = fs * 6.2; shakeBtn(W - bw - 12, top - 4, bw, fs * 1.9, fs * 0.75); } }
    function shakeBtn(x, y, w, h, z) { cx.globalAlpha = shakes ? 1 : 0.45; button('Shake it! ' + '●'.repeat(shakes) + '○'.repeat(3 - shakes), x, y, w, h, '#f15bb5', shake, z); cx.globalAlpha = 1; }
    window.drawParts = function () { parts0(); drawFx(); };
    window.drawOver = function () { over0(); if (W > H) { const fs = uiFs(); tagPill('Best in a row: ' + bestCombo, W * 0.8, H * 0.43, fs * 0.8, '#ffe066'); tagPill('Biggest ever: ' + PL[bestK].short, W * 0.2, H * 0.43, fs * 0.8, '#fff'); } };
  }

  /* ================= Crazy Snake ================= */
  if (KIND === 'snake') {
    let fuel = 1, boosting = 0; const move0 = window.moveSnake, update0 = window.update, hud0 = window.drawHud, parts0 = window.drawParts, eat0 = window.eatSnake, start0 = window.startGame, bits0 = window.drawWorldBits;
    const go = () => { if (state === 'play' && fuel >= 0.34 && boosting <= 0) { boosting = 1.1; fuel -= 0.34; tone(300, 0.25, 'sawtooth', 0.05); tone(600, 0.25, 'triangle', 0.08, 0.05); } };
    window.startGame = function () { fuel = 1; boosting = 0; start0(); };
    window.moveSnake = function (s, dt, sp) { move0(s, dt, s === me && boosting > 0 ? sp * 1.75 : sp); };
    window.update = function (dt) { if (state === 'play') { boosting = Math.max(0, boosting - dt); fuel = Math.min(1, fuel + dt * 0.09); if (boosting > 0 && me && Math.random() < 0.6) { const q = me.segs[me.segs.length - 1]; parts.push({ kind: 'dot', x: q.x, y: q.y, vx: 0, vy: 0, col: '#ffe066', life: 0.6, r: 5 }); } } update0(dt); };
    window.eatSnake = function (a, b, x, y) { eat0(a, b, x, y); if (a === me) { fuel = 1; ring(sx(x), sy(y), '#7dff9a', 60); sparkle(sx(x), sy(y), 14); } };
    window.drawBg = function () { sizes(); cx.drawImage(backdrop(), 0, 0, W, H); for (const s of stars) { const x = ((s.x * W - cam.x * 0.2 * s.s) % W + W) % W, y = ((s.y * H - cam.y * 0.2 * s.s) % H + H) % H; cx.globalAlpha = 0.35 + 0.6 * s.s; circ(cx, x, y, 0.7 + s.s * 1.5, '#fff'); } cx.globalAlpha = 1; };
    const P = [['#ff9a5a', '#8a3410', '#ffd9a0'], ['#6ad0ff', '#16509a'], ['#9be36a', '#2c6a1a'], ['#ff8ac0', '#8a1f5c'], ['#d2c6ff', '#6a5aa8', '#fff2c0']], far = []; { const R = seeded(31); for (let i = 0; i < 22; i++) far.push([(R() * 2 - 1) * 1.1, (R() * 2 - 1) * 1.1, 60 + R() * 120, i % 5]); }
    window.drawWorldBits = function () { for (const f of far) { const X = (f[0] * WORLD - cam.x * 0.6) * zoom * 0.8 + W / 2, Y = (f[1] * WORLD - cam.y * 0.6) * zoom * 0.8 + H / 2, r = f[2] * zoom * 0.7; if (X < -r * 2 || X > W + r * 2 || Y < -r * 2 || Y > H + r * 2) continue; cx.globalAlpha = 0.28; planet(cx, X, Y, r, P[f[3]][0], P[f[3]][1], P[f[3]][2]); cx.globalAlpha = 1; } bits0(); };
    /* glossy body beads: one picture per colour, then stamped */
    const beads = new Map(); function bead(c) { let b = beads.get(c); if (!b) { b = canvas(96, 96); const g = b.getContext('2d'), h = /^#/.test(c) ? c : '#6a4c93', k = g.createRadialGradient(34, 30, 4, 48, 48, 46); k.addColorStop(0, mix(h, 0.65)); k.addColorStop(0.45, h); k.addColorStop(1, mix(h, -0.45)); circ(g, 48, 48, 46, k); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(34, 26, 14, 8, -0.6, 0, TAU); g.fill(); beads.set(c, b); } return b; }
    window.drawSnake = function (s) { const k = lev(s.score), r = rad(k) * zoom, n = s.segs.length, c1 = bodyCol(k); if (!onScreen(s.x, s.y, (n * rad(k) * 0.55 + 80) * zoom)) return; const blink = s.shield > 0 && Math.floor(dist / 6) % 2 === 0, a = blink ? 0.45 : 1; cx.globalAlpha = a;
      const b1 = bead(c1), b2 = bead(hexOf(shade(c1, 0.35))); for (let i = n - 1; i >= 1; i--) { const q = s.segs[i], ri = r * (1 - 0.45 * i / n) * 1.04; cx.drawImage(Math.floor(i / 2) % 2 ? b1 : b2, sx(q.x) - ri, sy(q.y) - ri, ri * 2, ri * 2); }
      const X = sx(s.x), Y = sy(s.y), hr = r * 1.18; if (s === me) { cx.strokeStyle = boosting > 0 ? '#fff' : '#ffd400'; cx.lineWidth = Math.max(2, hr * 0.14); cx.beginPath(); cx.arc(X, Y, hr * 1.12, 0, TAU); cx.stroke(); }
      drawPlanet(X, Y, Math.pow(2, k), hr, 'plain', 1, a, 0); eyes(X, Y, hr, s.ang);
      const t = fmt(Math.round(s.score)), L = t.length, bf = Math.max(14, hr * 0.62 * (L > 9 ? 0.55 : L > 6 ? 0.65 : L > 4 ? 0.78 : 1)), col = s === me ? '#ffd400' : s.score < me.score ? '#4fe07a' : '#ff5a5a'; cx.font = 'bold ' + bf + 'px Arial'; const bw = cx.measureText(t).width + bf * 0.9, bh = bf * 1.3, by = Y - hr - bh - hr * 0.25;
      cx.fillStyle = 'rgba(0,0,0,.3)'; pill(cx, X - bw / 2, by + 3, bw, bh, bh / 2); cx.fill(); cx.fillStyle = col; pill(cx, X - bw / 2, by, bw, bh, bh / 2); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; pill(cx, X - bw / 2 + bh * 0.3, by + bh * 0.12, bw - bh * 0.6, bh * 0.3, bh * 0.15); cx.fill(); cx.fillStyle = '#111'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, X, by + bh / 2 + 1); cx.globalAlpha = 1; };
    function hexOf(rgb) { const m = String(rgb).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : '#8888ff'; }
    window.drawParts = function () { parts0(); drawFx(); };
    window.drawHud = function () { hud0(); const fs = uiFs(), R = Math.max(40, Math.min(W, H) * 0.075), bx = W - R - 22, by = H - R - 22;
      cx.fillStyle = 'rgba(12,8,48,.6)'; cx.beginPath(); cx.arc(bx, by, R * 1.16, 0, TAU); cx.fill(); cx.lineWidth = R * 0.16; cx.strokeStyle = 'rgba(255,255,255,.2)'; cx.beginPath(); cx.arc(bx, by, R * 1.05, 0, TAU); cx.stroke(); cx.strokeStyle = fuel >= 0.34 ? '#ffe066' : '#ff8a5c'; cx.beginPath(); cx.arc(bx, by, R * 1.05, -Math.PI / 2, -Math.PI / 2 + TAU * fuel); cx.stroke();
      const g = cx.createRadialGradient(bx - R * 0.3, by - R * 0.35, 2, bx, by, R); g.addColorStop(0, '#ffb8e0'); g.addColorStop(0.5, '#f15bb5'); g.addColorStop(1, '#9a1f6c'); cx.globalAlpha = fuel >= 0.34 ? 1 : 0.5; circ(cx, bx, by, R * 0.92, g); cx.fillStyle = '#fff'; cx.font = 'bold ' + R * 0.42 + 'px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('Boost', bx, by + 1); cx.globalAlpha = 1; buttons.push({ x: bx - R, y: by - R, w: R * 2, h: R * 2, fn: go });
      const m = Math.max(44, Math.min(W, H) * 0.085), mx = m + 18, my = H - m - 18; cx.fillStyle = 'rgba(12,8,48,.6)'; cx.beginPath(); cx.arc(mx, my, m, 0, TAU); cx.fill(); cx.strokeStyle = '#ffb0d0'; cx.lineWidth = 3; cx.stroke(); for (const s of snakes) { if (s.dead) continue; circ(cx, mx + s.x / WORLD * m * 0.93, my + s.y / WORLD * m * 0.93, s === me ? 5.5 : 3.5, s === me ? '#ffd400' : s.score < me.score ? '#4fe07a' : '#ff5a5a'); }
      const alive = snakes.filter(s => !s.dead), rank = 1 + alive.filter(s => s.score > me.score).length, ord = rank + (rank % 100 > 10 && rank % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][rank % 10] || 'th'); tagPill(rank === 1 ? '👑 Biggest snake here!' : ord + ' biggest of ' + alive.length, mx + m + 14, H - 18 - fs * 0.8, fs * 0.68, rank === 1 ? '#ffe066' : '#fff', 'rgba(12,8,48,.7)', 'left'); };
    addEventListener('keydown', e => { if (e.key === ' ' && state === 'play') go(); });
  }
})();
