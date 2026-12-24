/* Play: shared parts for the five games added on 24/12/2026, on top of kit.js. One canvas that fits the screen, a painted scene
   behind it (borrowed from stage.js), the menu, the top bar and the end screen. A page sets window.KEY, then calls Play.start. */
'use strict';
const cv = $('c'); let g = cv.getContext('2d'), /* a page can lend it another sheet for a moment */ W = 1, H = 1, D = 1, T0 = 0, mode = 'menu', top0 = 70;
const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), msg = t => { $('msg').innerHTML = t; };
const Play = (() => {
  let G = null, last = 0, back = null, backKey = '';
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); const b = $('bar'); top0 = b.hidden ? 20 : Math.round(b.getBoundingClientRect().bottom + 8); if (G && G.size) G.size(); }
  /* the painted scene is drawn once and kept */
  /* side: -1 keeps the left edge of the picture in view on a narrow screen, 1 the right */
  function scene(name, floor, side) {
    if (backKey !== name + W + 'x' + H) { backKey = name + W + 'x' + H; const key = backKey, im = new Image(); im.onload = () => { if (key !== backKey) return; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const k = Math.max(c.width / 1200, c.height / 800); c.getContext('2d').drawImage(im, (c.width - 1200 * k) * (.5 + (side || 0) / 2), c.height - 800 * k, 1200 * k, 800 * k); if (back) back.width = back.height = 0; back = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><style>.bub,.comet{display:none}</style>' + (StageScenes[name] || StageScenes.space)() + '</svg>'); }
    if (back) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const up = floor ? Math.max(0, H - floor) * D : 0; g.drawImage(back, 0, -up); if (up) { g.fillStyle = '#5a3a28'; g.fillRect(0, cv.height - up, cv.width, up); } g.restore(); } else { g.fillStyle = '#1b1650'; g.fillRect(0, 0, W, H); }
  }
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; T0 += dt; g.setTransform(D, 0, 0, D, 0, 0); if (G.frame) G.frame(dt); }
  function screen(h) { run++; hush(); mode = 'menu'; $('bar').hidden = true; ['panel', 'next'].forEach(i => { if ($(i)) $(i).hidden = true; }); const m = $('menu'); m.hidden = false; m.innerHTML = '<div class="in">' + h + '</div>'; m.scrollTop = 0; size(); }
  function play() { run++; hush(); mode = 'play'; $('menu').hidden = true; $('bar').hidden = false; msg('&nbsp;'); size(); }
  /* new buttons rest for a moment, so a quick double tap never presses the next one */
  function rest(el) { el.style.pointerEvents = 'none'; setTimeout(() => { el.style.pointerEvents = ''; }, 380); }
  const cheer = () => { if (!calm) party(); };
  /* cards = [[key, emoji, name, small text]] ; pick(key) */
  function menu(title, sub, cards, pickIt, extra) { screen('<h1>' + title + '</h1><p class="sub">' + sub + '</p>' + (extra || '') + '<div class="cards">' + cards.map(c => '<button class="card" data-k="' + c[0] + '"><span class="ce">' + c[1] + '</span>' + c[2] + (c[3] ? '<small>' + c[3] + '</small>' : '') + '</button>').join('') + '</div>'); $('menu').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { audio(); sfx.good(); pickIt(b.dataset.k); }); }
  function levels(list, cur, set) { return '<div class="lv">' + list.map(l => '<button data-l="' + l[0] + '"' + (l[0] === cur ? ' class="on"' : '') + '>' + l[1] + (l[2] ? '<small>' + l[2] + '</small>' : '') + '</button>').join('') + '</div>'; }
  function onLevel(f) { $('menu').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { audio(); sfx.tap(); $('menu').querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b)); f(b.dataset.l); }); }
  function done(title, sub, again, home, extra, line) { screen('<h1>' + title + '</h1><p class="sub">' + sub + '</p>' + (extra || '') + '<div class="row"><button class="b g big" id="ag">Play again</button><button class="b big" id="mn">Menu</button></div>'); mode = 'end'; rest($('menu')); cheer(); sfx.win(); if (line) later(() => say(line), 700); $('ag').onclick = () => { audio(); sfx.tap(); again(); }; $('mn').onclick = () => { audio(); sfx.tap(); home(); }; }
  function start(game) {
    G = game; const s = document.createElement('style'); s.textContent = 'html,body{background:#120f33;touch-action:none}#c{position:fixed;inset:0;width:100%;height:100%;display:block}.ce{font-size:clamp(44px,7vw,68px);line-height:1.1}.lv{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0 6px}.lv button{border-radius:20px;padding:10px 20px;font-weight:700;font-size:19px;background:#ffffff2b;color:#fff;min-height:54px;line-height:1.15}.lv small{display:block;font-weight:500;font-size:14px;opacity:.9}.lv .on{background:#ffd23f;color:#1b1f45}.card{box-shadow:0 8px 0 #0004,inset 0 -5px 0 #0000000d}.scr{background:#0d0b2b66}@media(max-height:480px){h1{font-size:34px}.sub{font-size:16px;margin-bottom:8px}.cards{gap:9px;margin:8px 0}.card{padding:8px;font-size:17px}.ce{font-size:34px}.lv button{min-height:44px;padding:6px 14px;font-size:16px}}'; document.head.appendChild(s);
    $('home').onclick = () => { audio(); sfx.tap(); G.menu(); }; soundButton($('snd'));
    addEventListener('resize', size); ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { if (n === 'pointerdown') { audio(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} } e.preventDefault(); const f = { pointerdown: 'down', pointermove: 'move', pointerup: 'up', pointercancel: 'up' }[n]; if (mode === 'play' && G[f]) G[f](e.clientX, e.clientY, e); }));
    size(); G.menu(); requestAnimationFrame(frame);
  }
  return { start, menu, screen, play, rest, cheer, scene, levels, onLevel, done, size };
})();
function txt(t, x, y, z, col, al, line) { g.font = '700 ' + z + 'px Fredoka,"Arial Rounded MT Bold",Arial,sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.lineWidth = z * .2; g.strokeStyle = line; g.strokeText(t, x, y); } g.fillStyle = col || '#fff'; g.fillText(t, x, y); }
function emo(e, x, y, z, rot, a) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (a !== undefined) g.globalAlpha *= a; g.font = z + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, 0, z * .05); g.restore(); }
function dot(x, y, r, c) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = c; g.fill(); }
function box(x, y, w, h, r, c, line, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.lineWidth = lw || 3; g.strokeStyle = line; g.stroke(); } }
function wrap(t, z, max) { g.font = '700 ' + z + 'px Fredoka,Arial,sans-serif'; const o = []; let l = ''; t.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) { o.push(l); l = w; } else l = n; }); if (l) o.push(l); return o; }
