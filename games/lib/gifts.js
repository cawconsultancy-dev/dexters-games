/* Gifts: a shield bubble and a coin magnet to catch in the running and flying games.
   Load last, after the game and shell-plus.js:  window.GIFTS={spawn,move,me,pull,first}  <script src="lib/gifts.js"></script>
   spawn(): where a new gift starts [x,y].  move(gift,dt): how it travels.  me(): where the player is [x,y].
   pull(dt): draws nearby coins in while the magnet is on.  Works for the flat games and their 3D twins; nothing else in the game changes. */
(function () {
  'use strict';
  const O = window.GIFTS; if (!O || typeof G === 'undefined') return;
  const KIND = { shield: ['🛡️', '#7ad7ff', 'Shield!'], magnet: ['🧲', '#ff7a9a', 'Magnet!'] };
  let list = [], shield = false, magnet = 0, wait = 0, last = '';
  const toScreen = (x, y) => window.__k3 && __k3.toScreen ? __k3.toScreen(x, y) : [x, y, 1];
  const init0 = G.init; G.init = function () { init0(); list = []; shield = false; magnet = 0; wait = O.first || 9; };
  const lose0 = window.loseLife; window.loseLife = function (x, y) {
    if (!shield) return lose0(x, y);
    shield = false; const m = O.me(); floats = floats.filter(f => !/Oof|Bump/.test(f.t)); floatText('Shield saved you!', W / 2, H * 0.3, '#9be7ff', 40);
    burst(m[0], m[1], ['#7ad7ff', '#dff6ff', '#fff'], 30, 380, 7, 0); tone(880, 0.25, 'triangle', 0.12, 0, 300); noise(0.2, 0.2, 2500);
    setTimeout(() => { floats = floats.filter(f => !/Oof|Bump/.test(f.t)); }, 0);
  };
  const up0 = G.update; G.update = function (dt) {
    up0(dt); if (state !== 'play') return;
    wait -= dt; magnet = Math.max(0, magnet - dt);
    if (wait <= 0) { let k = Math.random() < 0.5 ? 'shield' : 'magnet'; if (shield) k = 'magnet'; else if (k === last) k = k === 'shield' ? 'magnet' : 'shield'; last = k; const p = O.spawn(); if (p) { list.push({ x: p[0], y: p[1], k, t: 0 }); wait = rnd(12, 18); } else wait = 0.5; }
    const m = O.me(), R = (O.r || 46) * S;
    list.forEach(g => { g.t += dt; O.move(g, dt); if (!g.got && dist(g.x, g.y, m[0], m[1]) < R) { g.got = true; if (g.k === 'shield') shield = true; else magnet = 7; floatText(KIND[g.k][2], W / 2, H * 0.3, KIND[g.k][1], 44); sfx.good(); burst(g.x, g.y, [KIND[g.k][1], '#fff'], 22, 300, 6, 0); } });
    list = list.filter(g => !g.got && g.x > -80 && g.y < H + 80);
    if (magnet > 0) O.pull(dt, m);
  };
  function ball(x, y, r, c, e) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.6, c + '66'); g.addColorStop(1, c); circ(x, y, r, g); ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = '#ffffffcc'; circ(x, y, r); ctx.stroke(); if (e) emoji(e, x, y, r * 1.15); }
  const dr0 = G.draw; G.draw = function (c, dt) {
    dr0(c, dt); if (state === 'title') return;
    list.forEach(g => { const s = toScreen(g.x, g.y + (O.still ? 0 : Math.sin(g.t * 4) * 7)); if (s[3] > 1) return; ball(s[0], s[1], 25 * S * s[2] * (1 + Math.sin(g.t * 5) * 0.05), KIND[g.k][1], KIND[g.k][0]); });
    const m = O.me(), s = toScreen(m[0], m[1]), q = performance.now() / 1000;
    if (shield) { const r = (O.bubble || 56) * S * s[2]; ctx.save(); ctx.globalAlpha = 0.5 + 0.12 * Math.sin(q * 5); const g = ctx.createRadialGradient(s[0], s[1], r * 0.55, s[0], s[1], r); g.addColorStop(0, 'rgba(122,215,255,0)'); g.addColorStop(1, 'rgba(122,215,255,.85)'); circ(s[0], s[1], r, g); ctx.lineWidth = 4; ctx.strokeStyle = '#e6faff'; circ(s[0], s[1], r); ctx.stroke(); ctx.restore(); }
    if (magnet > 0 && (magnet > 2 || Math.floor(magnet * 6) % 2)) { const r = (O.bubble || 56) * S * s[2] * 1.15; ctx.save(); ctx.strokeStyle = '#ff7a9a'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { const k = 1 - ((q * 1.2 + i / 3) % 1); ctx.globalAlpha = 1 - k; circ(s[0], s[1], r * (0.7 + k * 0.9)); ctx.stroke(); } ctx.restore(); emoji('🧲', s[0], s[1] - r * 1.15, 30 * S * s[2]); }
  };
})();
