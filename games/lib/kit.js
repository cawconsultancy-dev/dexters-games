/* Kit: the shared parts for the games added on 23/12/2026 (Railway, Space Base Builder, Mini Bakery, Planet Speller, Family Games):
   the look of the buttons and panels, sounds, speech, saving, and confetti. A page sets window.KEY first (its name for saving). */
'use strict';
const $ = id => document.getElementById(id), TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(KEY + '_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(KEY + '_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };

/* each screen gets a new number, so a timer left over from the last one does nothing */
let run = 0;
const later = (f, ms) => { const r = run; return setTimeout(() => { if (r === run) f(); }, ms); };
const wait = ms => new Promise(res => later(res, ms));

/* ---------- sound ---------- */
let AC = null, out = null, sound = store.get('sound', true), nBuf = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); out = AC.createGain(); out.gain.value = sound ? 1 : 0; out.connect(AC.destination); } catch (e) {} } if (AC && AC.state !== 'running') AC.resume(); }
function tone(f, d, type, vol, delay, to) { if (!AC) return; const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .12, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); }
function noise(d, vol, freq, type, delay) { if (!AC) return; if (!nBuf) { nBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const c = nBuf.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nBuf; f.type = type || 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random(), d + .05); }
const sfx = {
  tap() { tone(660, .07, 'triangle', .09); }, good() { [523, 659, 784].forEach((f, i) => tone(f, .2, 'triangle', .13, i * .07)); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .26, 'triangle', .13, i * .11)); },
  bad() { tone(210, .22, 'triangle', .11, 0, 150); }, pop() { tone(420, .09, 'sine', .14, 0, 900); }, thud() { tone(130, .16, 'sine', .2, 0, 60); noise(.08, .16, 300, 'lowpass'); }
};
function say(t) { if (!sound || !t || document.hidden) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .92; u.pitch = 1.1; speechSynthesis.speak(u); } catch (e) {} }
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); addEventListener('pagehide', hush);
function soundButton(b) { const show = () => { b.textContent = sound ? '🔊' : '🔇'; b.setAttribute('aria-label', sound ? 'Sound on' : 'Sound off'); }; show(); b.addEventListener('click', () => { audio(); sound = !sound; store.set('sound', sound); if (out) out.gain.value = sound ? 1 : 0; if (!sound) hush(); show(); }); }

/* ---------- confetti, drawn on its own see-through sheet ---------- */
let bits = [], fx = null, fxOn = false;
function burst(x, y, n, cols, spd) { if (!fx) { fx = document.createElement('canvas'); fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none'; document.body.appendChild(fx); }
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(.25, 1) * (spd || 420); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, l: rnd(.7, 1.3), r: rnd(5, 11), c: pick(cols || ['#ffd23f', '#fff', '#ff8c42', '#7be08f', '#7ad7ff', '#ff7ac0']), a: Math.random() * 6 }); } if (bits.length > 400) bits = bits.slice(-400); if (!fxOn) { fxOn = true; let last = performance.now(); fx.width = innerWidth; fx.height = innerHeight; const g = fx.getContext('2d'); (function fr(now) { const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; g.clearRect(0, 0, fx.width, fx.height); bits.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 460 * dt; p.vx *= .99; p.l -= dt; p.a += dt * 6; g.globalAlpha = clamp(p.l * 2, 0, 1); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .65); g.restore(); }); bits = bits.filter(p => p.l > 0); if (bits.length) requestAnimationFrame(fr); else { fxOn = false; g.clearRect(0, 0, fx.width, fx.height); } })(last); } }
function party() { for (let i = 0; i < 5; i++) later(() => burst(rnd(.15, .85) * innerWidth, rnd(.15, .5) * innerHeight, 34), i * 170); }
let toastT = 0; function toast(t) { let e = $('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2300); }

/* ---------- the look ---------- */
(function () { const s = document.createElement('style'); s.textContent = `
@font-face{font-family:Fredoka;src:url(../fonts/fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}
html,body{margin:0;height:100%;overflow:hidden;color:#fff;font-family:Fredoka,"Arial Rounded MT Bold",Arial,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}
.b{border-radius:999px;padding:12px 22px;font-weight:700;font-size:clamp(17px,2.3vw,22px);background:#ff8c42;box-shadow:0 5px 0 #0005;min-height:50px;white-space:nowrap;color:#fff}
.b:active{transform:translateY(3px);box-shadow:0 2px 0 #0005}.b:disabled{opacity:.45}
.b.g{background:#23a347}.b.p{background:#7a4fd0}.b.bl{background:#2f74e8}.b.w{background:#fff6e5;color:#2a2350}.b.r{background:#e0445a}.b.big{font-size:clamp(20px,3vw,28px);padding:16px 30px}
.bar{position:fixed;left:0;right:0;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 0;pointer-events:none}.bar>*{pointer-events:auto}
.pill{background:#120f2acc;border-radius:999px;padding:10px 18px;font-weight:600;font-size:clamp(17px,2.3vw,22px);line-height:1.2;text-align:center}.pill:empty{visibility:hidden}
.scr{position:fixed;inset:0;z-index:10;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:calc(18px + env(safe-area-inset-top,0px)) 18px calc(26px + env(safe-area-inset-bottom,0px));display:flex}
.scr .in{margin:auto;width:min(1040px,100%);text-align:center}
h1{margin:0 0 6px;font-size:clamp(38px,7vw,72px);line-height:1;color:#ffd23f;text-shadow:0 5px 0 #0006}h2{margin:0 0 8px;font-size:clamp(27px,4.4vw,44px);line-height:1.08}
.sub{margin:0 0 18px;font-size:clamp(18px,2.5vw,23px);line-height:1.35}
.row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;align-items:center}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:14px 0}
.card{border-radius:24px;padding:16px;background:#fffaf0;color:#2a2350;font-weight:700;font-size:clamp(18px,2.4vw,23px);line-height:1.12;box-shadow:0 7px 0 #0004;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}.card small{font-weight:500;font-size:16px;line-height:1.25;color:#57518a}.card:active{transform:translateY(3px);box-shadow:0 3px 0 #0004}.card .em{font-size:52px;line-height:1}
.panel{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:6;width:min(860px,calc(100% - 24px));background:#fffaf0;color:#2a2350;border-radius:28px;padding:16px 20px;text-align:center;box-shadow:0 12px 40px #0008}
.panel p{margin:4px 0 12px;font-size:clamp(17px,2.3vw,22px);line-height:1.35}
#toast{position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top,0px));transform:translate(-50%,-20px);background:#fffaf0;color:#2a2350;font-weight:700;font-size:clamp(17px,2.4vw,22px);padding:12px 24px;border-radius:999px;box-shadow:0 10px 30px #0008;opacity:0;pointer-events:none;transition:.25s;z-index:70;text-align:center;max-width:92vw}#toast.on{opacity:1;transform:translate(-50%,0)}
@media(max-width:699px){.bar{flex-wrap:wrap}.bar .pill.msg{order:9;flex:1 0 100%;font-size:16px;padding:7px 12px}.cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.card{padding:12px 8px}}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important}}`; document.head.appendChild(s); })();
