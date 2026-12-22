/* ShellPlus: extras for the games built on the shared card shell (G.init, G.update, G.draw).
   Load after the game:  <script>window.SPLUS={scene:'space',tint:.3};window.STAGE={raw:true};</script><script src="lib/stage.js"></script><script src="lib/shell-plus.js"></script>
   Puzzle games: a puzzle picker, 1 to 3 stars for each puzzle, a painted scene behind the board and bigger words on a tablet.
   Action games: bronze, silver and gold medals, and the next score to aim for. Rules, controls and saved bests are unchanged. */
(function () {
  'use strict';
  const O = window.SPLUS || {}, puzzle = typeof lvStart === 'function' || !!O.levels, count = () => puzzle ? (typeof NL !== 'undefined' ? NL : LV.length) : 0;
  const flat = !(window.Shell3D && window.THREE) , big = () => Math.min(W, H) > 700;
  const css = document.createElement('style');
  css.textContent = '.sp-row{display:flex;justify-content:center;gap:10px;margin:2px 0 12px;font-size:40px;line-height:1}.sp-row span{filter:grayscale(1) opacity(.3)}.sp-row .on{filter:none;animation:spPop .5s cubic-bezier(.2,1.8,.4,1) both}.sp-row .on:nth-child(2){animation-delay:.15s}.sp-row .on:nth-child(3){animation-delay:.3s}@keyframes spPop{from{transform:scale(.2) rotate(-40deg)}}' +
    '.row{flex-wrap:wrap}.row .ghost{flex:1 1 130px;white-space:nowrap}.sp-next{display:inline-block;background:#efeaff;color:#4b35a0;border-radius:999px;padding:7px 18px;font-weight:600;font-size:18px;margin-top:10px}' +
    '.sp-pick{position:fixed;inset:0;z-index:20;display:grid;place-items:center;padding:16px;background:#0a0630a8;overflow:auto}.sp-pick[hidden]{display:none}.sp-box{width:min(860px,100%);max-height:94vh;overflow:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(#fff,#eee9ff);color:#1d1b3a;border-radius:36px;padding:24px;box-shadow:0 30px 70px #000a;text-align:center;touch-action:pan-y}.sp-box h2{margin:0 0 4px;font-size:clamp(26px,4vw,38px)}.sp-box p{margin:0 0 16px;font-size:18px;color:#4a4870}' +
    '.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px;margin-bottom:18px}.sp-grid button{border:none;border-radius:22px;height:92px;font:700 32px Fredoka,sans-serif;color:#fff;background:linear-gradient(#8f7bff,#5b3fe0);box-shadow:0 6px 0 #3a2596,inset 0 0 0 3px #ffffff40;cursor:pointer;display:grid;align-content:center;gap:2px}.sp-grid button:active{transform:translateY(4px);box-shadow:0 2px 0 #3a2596}.sp-grid button.done{background:linear-gradient(#5ed98a,#22a455);box-shadow:0 6px 0 #14703a,inset 0 0 0 3px #ffffff40}.sp-grid button.now{background:linear-gradient(#ffd45c,#ff9a2e);box-shadow:0 6px 0 #b8640f,inset 0 0 0 3px #fff}.sp-grid button[disabled]{background:#c9c5dd;box-shadow:0 6px 0 #a5a0c0;opacity:.8}.sp-grid small{font-size:17px;letter-spacing:1px;line-height:1}' +
    '@media (min-width:760px) and (min-height:700px){.card{width:min(560px,100%);padding:34px 34px 30px}.card h1{font-size:54px}.card p{font-size:22px}.hint{font-size:19px}.go{font-size:32px;padding:18px}.ghost{font-size:21px;padding:14px}.best{font-size:20px}.icon{width:156px;height:156px;font-size:86px;margin-top:-108px}.hud .pill{font-size:30px;padding:8px 20px 8px 14px}.hud button{width:60px;height:60px;font-size:23px}.hud .lives{font-size:30px}.pad{grid-template-columns:repeat(3,80px);grid-template-rows:repeat(3,80px)}}' + (O.css || '');
  document.head.appendChild(css);

  /* ---- a painted scene behind the board (flat games only; the 3D ones have their own world) ---- */
  if (O.scene && (flat || window.__k3) && window.StageScenes) {
    const img = new Image(); let ready = false, back = null, bk = '';
    img.onload = () => { ready = true; bk = ''; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">' + StageScenes[O.scene]() + '</svg>');
    const make = () => { const k = W + 'x' + H; if (k === bk) return; bk = k; back = document.createElement('canvas'); back.width = W + 40; back.height = H + 40; const g = back.getContext('2d'), s = Math.max(back.width / 1200, back.height / 800); g.drawImage(img, (back.width - 1200 * s) / 2, back.height - 800 * s, 1200 * s, 800 * s); if (O.tint) { g.fillStyle = 'rgba(14,8,50,' + O.tint + ')'; g.fillRect(0, 0, back.width, back.height); } };
    if (!flat) { /* 3D: the same painted scene becomes the sky */
      const put = () => { if (!ready) return; try { make(); const t = new THREE.CanvasTexture(back); t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; const s = __k3.scene; if (s.background && s.background.dispose) s.background.dispose(); s.background = t; } catch (e) {} };
      const on0 = img.onload; img.onload = () => { on0(); put(); }; addEventListener('resize', () => setTimeout(put, 60));
    }
    const fr = ctx.fillRect.bind(ctx);
    if (flat) ctx.fillRect = function (x, y, w, h) { if (ready && x === -20 && y === -20 && w === W + 40 && h === H + 40) { try { make(); ctx.drawImage(back, -20, -20); return; } catch (e) { ready = false; } } fr(x, y, w, h); };
  }

  /* ---- bigger words on a tablet ---- */
  if (puzzle && !O.keepText) { const t0 = window.text; window.text = function (t, x, y, size, col, al, st) { t0(t, x, y, big() && size >= 17 && size <= 26 && st ? size * 1.35 : size, col, al, st); }; }

  /* ---- action games: medals and the next goal ---- */
  if (O.medals) {
    const M = O.medals, names = ['Bronze', 'Silver', 'Gold'], ico = ['🥉', '🥈', '🥇'], unit = G.unit || 'points', got = v => M.filter(m => v >= m).length;
    const row = document.createElement('div'); row.className = 'sp-row'; $('oBest').after(row); const nx = document.createElement('div'); nx.className = 'sp-next'; row.after(nx);
    const tn = document.createElement('div'); tn.className = 'sp-row'; tn.style.marginTop = '24px'; $('tBest').before(tn);
    const paint = (el, v) => { el.innerHTML = ico.map((e, i) => '<span class="' + (v >= M[i] ? 'on' : '') + '">' + e + '</span>').join(''); };
    const over0 = window.gameOver; window.gameOver = function (c) { if (state === 'play') { const k = got(score); paint(row, score); nx.textContent = k < 3 ? names[k] + ' medal at ' + M[k] + ' ' + unit + '. Only ' + (M[k] - score) + ' more!' : 'Gold medal! Can you beat ' + Math.max(best, score) + '?'; } over0(c); };
    const show0 = window.show; window.show = function (id) { if (id === 'title') paint(tn, best); show0(id); }; paint(tn, best);
    const set0 = window.setScore; let last = 0; window.setScore = function (v) { set0(v); const k = got(score); if (state === 'play' && k > last) { floatText(ico[k - 1] + ' ' + names[k - 1] + ' medal!', W / 2, H * 0.24, '#ffe066', 44); sfx.good(); for (let i = 0; i < 3; i++) setTimeout(() => burst(rnd(W * 0.3, W * 0.7), H * 0.24, ['#ffd27a', '#fff', '#7ad7ff', '#ff6b9a'], 18, 320, 6, 300), i * 120); } last = k; };
  }
  if (!puzzle) return;

  /* ---- puzzle games: stars and the picker ---- */
  const stars = store.get('stars', {}) || {}; let slips = 0, askedLevel = null;
  /* he may have finished the old set: carry on from the first new puzzle */
  if (store.get('plus', 0) !== 1) { if (O.was && best >= O.was && store.get('lvl', 0) === 0) store.set('lvl', O.was); store.set('far', Math.max(store.get('lvl', 0), Math.min(best, O.was || 0))); store.set('plus', 1); }
  const far = () => Math.max(store.get('far', 0), store.get('lvl', 0));
  const hit0 = sfx.hit; sfx.hit = function () { slips++; hit0(); };
  const rate = () => { try { const r = O.rate && O.rate(slips); if (r) return r; } catch (e) {} return slips === 0 ? 3 : slips <= 2 ? 2 : 1; };
  function award() { const k = rate(); stars[lvl] = Math.max(stars[lvl] || 0, k); store.set('stars', stars); store.set('far', Math.max(far(), lvl + 1)); slips = 0; floatText('⭐'.repeat(k), W / 2, H * 0.2 + 52, '#ffe066', big() ? 60 : 44); if (window.navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} }
  if (typeof lvStart === 'function') { const w0 = window.levelWin; window.levelWin = function (m, n) { if (!solved) award(); w0(m, n); };
    const l0 = window.lvLabel; if (l0) window.lvLabel = function () { if (state !== 'play') return; const y = 40 + (W < 560 ? 50 : 0), s = big() ? 28 : 21, t = 'Puzzle ' + (lvl + 1) + ' of ' + NL; ctx.font = '700 ' + s + 'px Fredoka,sans-serif'; const w = ctx.measureText(t).width + s * 1.6; ctx.fillStyle = 'rgba(12,8,48,.72)'; rr(W / 2 - w / 2, y - s * 0.85, w, s * 1.7, s); ctx.fill(); text(t, W / 2, y + 1, s, '#fff'); }; }
  else { const d0 = window.levelDone; window.levelDone = function () { if (state === 'play') award(); d0(); }; }
  const box = document.createElement('div'); box.className = 'sp-pick'; box.hidden = true; document.body.appendChild(box);
  function open() {
    audioInit(); sfx.tap(); const n = count(), f = Math.min(n - 1, far() + 2), cur = store.get('lvl', 0) % n; let sum = 0, h = ''; for (let i = 0; i < n; i++) { const s = stars[i] || 0; sum += s; h += '<button data-i="' + i + '" class="' + (i === cur ? 'now' : s ? 'done' : '') + '"' + (i > f ? ' disabled' : '') + '>' + (i > f ? '🔒' : i + 1) + '<small>' + (i > f ? '' : '★'.repeat(s) + '☆'.repeat(3 - s)) + '</small></button>'; }
    box.innerHTML = '<div class="sp-box"><h2>Pick a puzzle</h2><p>⭐ ' + sum + ' of ' + n * 3 + ' stars</p><div class="sp-grid">' + h + '</div><button class="ghost" style="padding:12px 34px;font-size:20px">Close</button></div>'; box.hidden = false;
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { store.set('lvl', +b.dataset.i); box.hidden = true; slips = 0; if (state !== 'title' && state !== 'over') state = 'over'; start(); } else if (e.target === box || e.target.closest('.ghost')) { box.hidden = true; sfx.tap(); } };
  }
  document.querySelectorAll('#title .row,#over .row,#pause .row').forEach(r => { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = '⭐ Pick a puzzle'; b.onclick = open; r.prepend(b); });
  const start0 = window.start; window.start = function () { slips = 0; start0(); }; ['play', 'again'].forEach(k => $(k).onclick = () => window.start()); $('restart').onclick = () => { state = 'over'; window.start(); };
  const redo = $('redo'); if (redo) redo.addEventListener('click', () => { slips = 0; });
  window.ShellPlus = { open };
})();
