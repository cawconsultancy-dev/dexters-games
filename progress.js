/* "How it's going" for grown-ups, and the backup file. Reads the learning record kept by games/lib/learn.js and the time played.
   Everything stays on this device; the only way anything leaves it is a grown-up saving the backup file or sharing the summary. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, L = window.Learn, KEEP = 60;
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- time played: seconds for each game, for each of the last 60 days ---------- */
  var buf = {};
  function tick(id) { buf[id] = (buf[id] || 0) + 1; if (buf[id] >= 10) flush(); }
  function flush() {
    var ks = Object.keys(buf); if (!ks.length) return; var t = get('dg_time', {}), d = L.day(); if (!t || typeof t !== 'object') t = {};
    var day = t[d] = t[d] || {}; ks.forEach(function (k) { day[k] = (day[k] || 0) + buf[k]; }); buf = {};
    Object.keys(t).forEach(function (k) { if (+k <= d - KEEP) delete t[k]; }); set('dg_time', t);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); }); addEventListener('pagehide', flush);

  /* ---------- what the record says ---------- */
  function mins(s) { var m = Math.round(s / 60); return s > 0 && m < 1 ? 'under 1 min' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + m % 60 + ' min' : ''); }
  function level(s) {
    var h = s.h || '', r = h.split('1').length - 1; if (h.length < 5) return ['new', 'Just started', 1];
    var p = r / h.length; return h.length >= 8 && p >= .85 ? ['yes', 'Knows this well', 3] : p >= .6 ? ['mid', 'Getting there', 2] : ['go', 'Needs more practice', 0];
  }
  function when(d) { var n = L.day() - d; return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? n + ' days ago' : Math.round(n / 7) + ' weeks ago'; }
  function gather() {
    flush(); var t = get('dg_time', {}) || {}, d = L.day(), days = [], tot = {}, all = 0;
    for (var i = 6; i >= 0; i--) { var o = t[d - i] || {}, s = 0; Object.keys(o).forEach(function (k) { s += o[k]; tot[k] = (tot[k] || 0) + o[k]; }); all += s; days.push({ n: new Date((d - i) * 864e5).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }), s: s, now: i === 0 }); }
    var rec = L.read().s, sk = [], miss = [], got = [];
    Object.keys(rec).forEach(function (id) {
      var s = rec[id], nm = L.NAMES[id]; if (!nm || !s || !s.n) return; sk.push({ id: id, name: nm[0], sub: nm[1], s: s, lv: level(s) });
      Object.keys(s.i || {}).forEach(function (k) { miss.push({ l: s.i[k].l || k, k: nm[0], once: s.i[k].k > 0, d: s.i[k].d }); });
      (s.g || []).forEach(function (g) { got.push({ l: g[0], k: nm[0], d: g[1] }); });
    });
    miss.sort(function (a, b) { return b.d - a.d; }); got.sort(function (a, b) { return b.d - a.d; });
    return { days: days, all: all, top: Object.keys(tot).filter(function (k) { return typeof G !== 'undefined' && G[k]; }).sort(function (a, b) { return tot[b] - tot[a]; }).slice(0, 5).map(function (k) { return [k, tot[k]]; }), sk: sk, miss: miss, got: got };
  }
  var SUBS = ['Maths', 'Words', 'World', 'Space', 'Spanish', 'Life skills'];
  function render() {
    var x = gather(), mx = Math.max.apply(null, x.days.map(function (d) { return d.s; }).concat(60)), h = '';
    h += '<div class="pg-two"><div class="pg-card"><h3>Time played, last 7 days</h3><p class="pg-big">' + (x.all ? mins(x.all) : 'Nothing yet') + '</p><div class="pg-bars">' +
      x.days.map(function (d) { return '<div class="' + (d.now ? 'now' : '') + '"><span>' + (d.s ? mins(d.s).replace('under 1 min', '<1').replace(' min', '').replace(' hr', 'h') : '') + '</span><i style="height:' + (d.s ? Math.max(4, d.s / mx * 92) : 2) + 'px"></i><b>' + (d.now ? 'Today' : d.n) + '</b></div>'; }).join('') + '</div><p class="pg-note">Minutes each day. Only counted while a game is open on the screen.</p></div>' +
      '<div class="pg-card"><h3>Most played, last 7 days</h3>' + (x.top.length ? '<div class="pg-top">' + x.top.map(function (g) { return '<div><img src="img/games/' + g[0] + '.webp" alt=""><span>' + esc(G[g[0]].name) + '<small>' + mins(g[1]) + '</small></span></div>'; }).join('') + '</div>' : '<p>The games will show here once some have been played.</p>') + '</div></div>';
    if (!x.sk.length) h += '<div class="pg-card"><h3>Learning</h3><p>Nothing to show yet. Play a quiz or a number game, such as Clock Rocket, Animal Game or Dexter\'s Café, and the answers will start to show here.</p></div>';
    SUBS.forEach(function (sub) {
      var a = x.sk.filter(function (s) { return s.sub === sub; }).sort(function (p, q) { return p.lv[2] - q.lv[2] || q.s.d - p.s.d; }); if (!a.length) return;
      h += '<div class="pg-card"><h3>' + sub + '</h3><ul class="pg-sk">' + a.map(function (s) { var q = s.s.h, n = q.length, r = q.split('1').length - 1; return '<li><span class="nm">' + esc(s.name) + '<small>' + (n < s.s.n ? 'Last ' + n + ' questions' : n === 1 ? '1 question' : n + ' questions') + ': ' + r + ' right first time. Played ' + when(s.s.d) + '.</small></span><span class="lv ' + s.lv[0] + '">' + s.lv[1] + '</span></li>'; }).join('') + '</ul></div>';
    });
    function list(a, n, f) { return '<ul class="pg-li">' + a.slice(0, n).map(f).join('') + '</ul>' + (a.length > n ? '<p class="pg-note">And ' + (a.length - n) + ' more.</p>' : ''); }
    if (x.sk.length) h += '<div class="pg-two"><div class="pg-card"><h3>Coming up again soon</h3>' + (x.miss.length ? '<p>These were missed. The games bring each one back until it has been right first time twice.</p>' + list(x.miss, 14, function (m) { return '<li>' + esc(m.l) + '<small>' + esc(m.k) + (m.once ? '. Right once so far' : '') + '</small></li>'; }) : '<p>Nothing waiting. Every missed question has been put right.</p>') + '</div>' +
      '<div class="pg-card"><h3>Missed before, knows it now</h3>' + (x.got.length ? list(x.got, 14, function (m) { return '<li>' + esc(m.l) + '<small>' + esc(m.k) + '</small></li>'; }) : '<p>Questions move here once they have been put right twice.</p>') + '</div></div>';
    if (x.sk.length || x.all) h += '<div class="vrow" style="margin-top:6px"><button class="btn navy" id="pgShare">Share this summary</button><button class="btn plain" id="pgReset">Clear this page</button></div><p class="pg-note">Clearing starts the learning record and the time played again. Scores, planets and songs are kept.</p>';
    $('pgBody').innerHTML = h;
    if ($('pgShare')) $('pgShare').onclick = function () { share(x); };
    var arm = 0, b = $('pgReset'); if (b) b.onclick = function () { if (!arm) { arm = 1; b.textContent = 'Tap again to clear it'; setTimeout(function () { arm = 0; if (b.isConnected) b.textContent = 'Clear this page'; }, 4000); return; } L.reset(); try { localStorage.removeItem('dg_time'); } catch (e) {} render(); toast('Cleared'); };
  }
  function share(x) {
    var o = ["Dexter's Games: how it's going", 'Time played in the last 7 days: ' + (x.all ? mins(x.all) : 'none')];
    /* the favourites, over the whole time that is kept */
    var tt = get('dg_time', {}) || {}, sum = {}; Object.keys(tt).forEach(function (d) { Object.keys(tt[d] || {}).forEach(function (k) { if (G[k]) sum[k] = (sum[k] || 0) + tt[d][k]; }); });
    var fav = Object.keys(sum).sort(function (a, b) { return sum[b] - sum[a]; }).slice(0, 12); if (fav.length) o.push('Most played, last ' + KEEP + ' days: ' + fav.map(function (k) { return G[k].name + ' (' + mins(sum[k]) + ')'; }).join(', '));
    o.push('');
    [['yes', 'Knows well'], ['mid', 'Getting there'], ['go', 'Needs more practice'], ['new', 'Just started']].forEach(function (c) { var a = x.sk.filter(function (s) { return s.lv[0] === c[0]; }); if (a.length) o.push(c[1] + ': ' + a.map(function (s) { return s.name; }).join(', ')); });
    if (x.miss.length) o.push('', 'Coming up again: ' + x.miss.slice(0, 14).map(function (m) { return m.l; }).join('; '));
    var t = o.join('\n'); if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(t); }); else copy(t);
  }
  function copy(t) { copyText(t).then(function (ok) { toast(ok ? 'Summary copied' : 'Could not copy it'); }); }
  function open() { render(); $('pgsheet').classList.add('on'); $('pgsheet').scrollTop = 0; document.body.style.overflow = 'hidden'; }
  function close() { $('pgsheet').classList.remove('on'); document.body.style.overflow = ''; }

  /* ---------- backup: every saved score and setting, plus the recordings, songs and story books, in one file ---------- */
  var DBS = [{ n: 'dexters-voice-clips', s: 'clips', k: { keyPath: 'id', autoIncrement: true } }, { n: 'dexters-loop-rocket', s: 'state' }, { n: 'dexters-space-mix', s: 'state' }, { n: 'dg-books', s: 'b', k: { keyPath: 'id' }, book: true }];
  function db(c) { return new Promise(function (res, rej) { var r = indexedDB.open(c.n, 1); r.onupgradeneeded = function () { r.result.createObjectStore(c.s, c.k); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function rows(c) { return db(c).then(function (d) { return new Promise(function (res, rej) { var o = [], q = d.transaction(c.s, 'readonly').objectStore(c.s).openCursor(); q.onsuccess = function () { var u = q.result; if (u) { o.push([u.key, u.value]); u.continue(); } else { d.close(); res(o); } }; q.onerror = function () { d.close(); rej(q.error); }; }); }); }
  function b64(u) { var s = '', i; for (i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
  function un64(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  var ARR = { Int16Array: Int16Array, Float32Array: Float32Array, Uint8Array: Uint8Array };
  function pack(v) {
    if (v instanceof Blob) return v.arrayBuffer().then(function (b) { return { $blob: b64(new Uint8Array(b)), type: v.type }; });
    if (v instanceof ArrayBuffer) return Promise.resolve({ $buf: b64(new Uint8Array(v)) });
    if (ArrayBuffer.isView(v)) { var nm = Object.keys(ARR).filter(function (k) { return v instanceof ARR[k]; })[0]; return Promise.resolve(nm ? { $arr: nm, d: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) } : null); }
    if (Array.isArray(v)) return Promise.all(v.map(pack));
    if (v && typeof v === 'object') { var ks = Object.keys(v); return Promise.all(ks.map(function (k) { return pack(v[k]); })).then(function (a) { var o = {}; ks.forEach(function (k, i) { o[k] = a[i]; }); return o; }); }
    return Promise.resolve(v === undefined ? null : v);
  }
  function unpack(v) {
    if (Array.isArray(v)) return v.map(unpack); if (!v || typeof v !== 'object') return v;
    if (typeof v.$blob === 'string') return new Blob([un64(v.$blob)], { type: String(v.type || '') });
    if (typeof v.$buf === 'string') return un64(v.$buf).buffer;
    if (ARR[v.$arr]) return new ARR[v.$arr](un64(v.d).buffer);
    var o = {}; Object.keys(v).forEach(function (k) { o[k] = unpack(v[k]); }); return o;
  }
  function make() {
    flush(); var ls = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); ls[k] = localStorage.getItem(k); } delete ls.dg_backup;
    var out = { app: 'dexters-games', v: 1, made: new Date().toISOString(), ls: ls, db: {} };
    return (window.indexedDB ? DBS : []).reduce(function (p, c) { return p.then(function () { return rows(c).then(function (r) { return Promise.all(r.map(function (x) { return pack(x[1]).then(function (v) { return [x[0], v]; }); })); }).then(function (r) { out.db[c.n] = r; }); }); }, Promise.resolve()).then(function () { return out; });
  }
  function dayName(iso) { var d = new Date(iso); return isNaN(d) ? 'an unknown date' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function status(t) { $('bkMsg').textContent = t; }
  function lastLine() { var t = get('dg_backup', 0); status(t ? 'Last backup: ' + dayName(t) + '.' : 'No backup made on this device yet.'); }
  var ready = null;
  function makeClick() {
    var b = $('bkMake'); if (ready) return save(); b.disabled = true; status('Collecting everything…');
    make().then(function (o) {
      var d = new Date(), two = function (n) { return (n < 10 ? '0' : '') + n; };
      ready = new File([JSON.stringify(o)], 'Dexters Games backup ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.txt', { type: 'text/plain' });
      b.disabled = false; b.textContent = 'Save the file'; status('Ready. Tap Save the file, then choose Save to Files or send it to yourself.');
    }).catch(function () { b.disabled = false; status('Something went wrong, so no backup was made. Close the app, open it again and have another go.'); });
  }
  function save() {
    var f = ready, done = function () { ready = null; $('bkMake').textContent = 'Make a backup'; set('dg_backup', new Date().toISOString()); lastLine(); toast('Backup saved'); };
    if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(done, function (e) { if (!e || e.name !== 'AbortError') { down(f); done(); } }); else { down(f); done(); }
  }
  function down(f) { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }

  function check(o) {
    if (!o || o.app !== 'dexters-games' || o.v !== 1 || !o.ls || typeof o.ls !== 'object') return false;
    /* only plain saved values go back: anything that could be read as part of a web page is left out */
    var safe = function (v) { return JSON.stringify(v).indexOf('<') < 0; };
    Object.keys(o.ls).forEach(function (k) { if (typeof o.ls[k] !== 'string' || k.indexOf('<') >= 0) { delete o.ls[k]; return; } var v = o.ls[k]; try { v = JSON.parse(v); } catch (e) {} if (k !== 'vault_code' && (!safe(v) || !safe(o.ls[k]))) delete o.ls[k]; /* the vault's message is always shown as plain writing */ });
    ['dg_planets', 'dg_favs', 'dg_recent'].forEach(function (k) { if (!o.ls[k]) return; try { if (!Array.isArray(JSON.parse(o.ls[k]))) delete o.ls[k]; } catch (e) { delete o.ls[k]; } });
    if (!o.db || typeof o.db !== 'object') o.db = {}; DBS.forEach(function (c) { o.db[c.n] = Array.isArray(o.db[c.n]) ? o.db[c.n].filter(function (r) { return Array.isArray(r) && r.length === 2 && r[1] && typeof r[1] === 'object' && (c.book || safe(r)); /* a story can have any words in it: the game only ever shows them as plain writing */ }) : []; });
    return true;
  }
  function pickFile(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; status('Reading the file…');
    f.text().then(function (t) {
      var o = null; try { o = JSON.parse(t); } catch (x) {} if (!check(o)) { status("That isn't a Dexter's Games backup, so nothing was changed."); return; }
      var pl = []; try { pl = JSON.parse(o.ls.dg_planets || '[]'); } catch (x) {} var songs = (o.db && o.db['dexters-voice-clips'] || []).length, books = (o.db && o.db['dg-books'] || []).length;
      status('This backup was made on ' + dayName(o.made) + ' and has ' + pl.length + ' space find' + (pl.length === 1 ? '' : 's') + ' and ' + songs + ' recording' + (songs === 1 ? '' : 's') + (books ? ' and ' + books + ' story book' + (books === 1 ? '' : 's') : '') + '. Its scores and unfinished songs will replace the ones on this device. Recordings already here are kept too, but the games only hold the newest 12.');
      $('bkYes').hidden = $('bkNo').hidden = false; $('bkMake').hidden = $('bkPick').hidden = true;
      $('bkYes').onclick = function () { $('bkYes').disabled = true; status('Putting it all back…'); restore(o).then(function () { status('All back. Reopening…'); setTimeout(function () { location.reload(); }, 900); }, function () { $('bkYes').disabled = false; ask(false); status('Some of it could not be put back. This device may be full. Your backup file is still fine.'); }); };
      $('bkNo').onclick = function () { ask(false); lastLine(); };
    }, function () { status('That file could not be opened.'); });
  }
  function ask(on) { $('bkYes').hidden = $('bkNo').hidden = !on; $('bkMake').hidden = $('bkPick').hidden = on; }
  function restore(o) {
    return (window.indexedDB ? DBS : []).reduce(function (p, c) {
      return p.then(function () {
        var r = o.db && Array.isArray(o.db[c.n]) ? o.db[c.n] : []; if (!r.length) return;
        return rows(c).then(function (have) {
          var all = null; /* recordings from both are put in date order, because the games let the oldest go when there are more than 12 */
          if (c.k && !c.book) { var seen = {}; have.forEach(function (x) { if (x[1] && x[1].t) seen[x[1].t] = 1; }); all = have.map(function (x) { return x[1]; }).concat(r.map(function (x) { return unpack(x[1]); }).filter(function (v) { return !v.t || !seen[v.t]; })).sort(function (p, q) { return (p.t || 0) - (q.t || 0); }); }
          return db(c).then(function (d) { return new Promise(function (res, rej) {
            var tx = d.transaction(c.s, 'readwrite'), s = tx.objectStore(c.s);
            if (all) { s.clear(); all.forEach(function (v) { delete v.id; s.add(v); }); } else if (c.book) { var mine = {}; have.forEach(function (x) { mine[x[0]] = +x[1].t || 0; }); r.forEach(function (x) { if (x[1].id === x[0] && !(mine[x[0]] >= (+x[1].t || 0))) s.put(unpack(x[1])); }); /* the newer copy of each book is kept */ } else r.forEach(function (x) { s.put(unpack(x[1]), x[0]); });
            tx.oncomplete = function () { d.close(); res(); }; tx.onerror = tx.onabort = function () { d.close(); rej(tx.error); };
          }); });
        });
      });
    }, Promise.resolve()).then(function () {
      ['dg_planets', 'dg_favs'].forEach(function (k) { if (!o.ls[k]) return; try { var a = JSON.parse(o.ls[k]), b = get(k, []); o.ls[k] = JSON.stringify(b.concat(a.filter(function (v) { return b.indexOf(v) < 0; }))); } catch (e) {} }); /* finds and favourites are added together */
      buf = {}; Object.keys(o.ls).forEach(function (k) { localStorage.setItem(k, o.ls[k]); });
    });
  }

  $('pgOpen').onclick = open; $('pgClose').onclick = close; $('bkMake').onclick = makeClick; $('bkPick').onclick = function () { $('bkFile').click(); }; $('bkFile').onchange = pickFile; lastLine();
  /* ask the browser not to clear the saved scores to make space (Safari decides quietly; Firefox would put up a question, so not there) */
  try { if (navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(function () {}); } catch (e) {}
  window.Progress = { tick: tick, flush: flush, open: open, close: close, make: make, restore: restore };
})();
