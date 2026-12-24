/* Films: keeps the video clips that he chooses to put in a film, on this device only (IndexedDB "dg-films"), and adds the
   "Use in my film" button to every studio's video screen. Film Maker reads the clips from here.
     Films.add(blob, from)   keep a clip      Films.all()   the clips, newest first      Films.del(id)
     Films.fresh(blob)       a studio has just made a video: it goes on the shelf by itself, ready for Film Maker
     Films.gone(blob)        he deleted that video in the studio, so it comes off the shelf too
   When the shelf is full, the oldest clip that arrived by itself and is not in a film makes room for the new one.
   The sound and picture are kept as plain bytes, because some versions of Safari lose saved video files. */
(function () {
  'use strict';
  var DB = 'dg-films', ST = 'clips', MAX = 40;
  function open() { return new Promise(function (res, rej) { if (!window.indexedDB) return rej(new Error('none')); var r = indexedDB.open(DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore(ST, { keyPath: 'id', autoIncrement: true }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function run(m, f) { return open().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction(ST, m), q = f(t.objectStore(ST)); t.oncomplete = function () { d.close(); res(q && q.result); }; t.onerror = t.onabort = function () { d.close(); rej(t.error || new Error('stopped')); }; }); }); }
  /* a recording often doesn't know how long it is, so ask for the very end and see where that lands */
  function look(blob) {
    return new Promise(function (res) {
      var v = document.createElement('video'), u = URL.createObjectURL(blob), out = { dur: 0, w: 0, h: 0, pic: '' }, over = false;
      function end() { if (over) return; over = true; clearTimeout(tm); URL.revokeObjectURL(u); v.removeAttribute('src'); try { v.load(); } catch (e) {} res(out); }
      function snap() { try { var c = document.createElement('canvas'), k = 320 / Math.max(v.videoWidth, v.videoHeight, 1); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); out.pic = c.toDataURL('image/jpeg', .72); } catch (e) {} end(); }
      var tm = setTimeout(end, 9000); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.onerror = end;
      v.onloadeddata = function () { v.onloadeddata = null; out.w = v.videoWidth; out.h = v.videoHeight;
        function mid() { v.onseeked = snap; try { v.currentTime = Math.min(out.dur * .3, 2); } catch (e) { snap(); } }
        if (isFinite(v.duration) && v.duration > 0) { out.dur = v.duration; mid(); }
        else { v.ondurationchange = v.ontimeupdate = function () { if (isFinite(v.duration) && v.duration > 0) { out.dur = v.duration; v.ondurationchange = v.ontimeupdate = null; mid(); } }; try { v.currentTime = 1e7; } catch (e) { end(); } } };
      v.src = u; try { v.load(); } catch (e) {}
    });
  }
  function add(blob, from, auto) {
    return look(blob).then(function (i) { if (!i.dur) throw new Error('bad'); return blob.arrayBuffer().then(function (b) { return run('readonly', function (s) { return s.count(); }).then(function (n) { if (n >= MAX) throw new Error('full'); return run('readwrite', function (s) { return s.add({ t: Date.now(), from: from, auto: auto ? 1 : 0, type: (blob.type || 'video/mp4').split(';')[0], data: b, dur: i.dur, w: i.w, h: i.h, pic: i.pic }); }); }); }); });
  }
  function all() { return run('readonly', function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return y.t - x.t; }); }); }
  function del(id) { return run('readwrite', function (s) { return s.delete(id); }); }
  function why(e) { return e && e.message === 'full' ? 'Your clip shelf is full. Delete one in Film Maker first' : e && e.message === 'bad' ? 'That video could not be read' : e && e.name === 'QuotaExceededError' ? 'There is no room left on this device' : 'It could not be kept on this device'; }

  function inUse() { var o = {}; try { (JSON.parse(localStorage.getItem('films_list') || '[]')).forEach(function (m) { (m.sc || []).forEach(function (s) { if (s.k === 'clip') o[s.c] = 1; }); }); } catch (e) {} return o; }
  function room() { return all().then(function (a) { if (a.length < MAX) return; var u = inUse(), old = a.filter(function (c) { return c.auto && !u[c.id]; }).pop(); if (old) return del(old.id); }); }
  /* open another game: through the home page when there is one, so its Back button and its clock still work */
  function visit(id) { try { if (window.parent !== window && typeof window.parent.openGame === 'function') { window.parent.openGame(id); return; } } catch (e) {} location.href = id + '.html'; }

  /* the button in the studios: getBlob gives the video that has just been made; kept is told when it is safely on the shelf */
  var now = null;
  function button(row, cls, getBlob, from, tell, kept) {
    if (!row || !window.indexedDB) return; var b = document.createElement('button'), me = { blob: null, id: 0, ok: false, busy: false }; b.className = cls; b.textContent = '🎬 Use in my film'; row.insertBefore(b, row.children[1] || null);
    me.keep = function (v, auto) {
      if (!v) return; if (me.busy) { if (auto) me.next = v; return; } me.blob = v; me.ok = false; me.id = 0; me.busy = true; b.textContent = '🎬 Keeping it…';
      (auto ? room() : Promise.resolve()).then(function () { return add(v, from, auto); }).then(function (id) { me.id = id; if (me.dead === v) { del(id); return; } me.ok = true; if (kept) kept(); if (!auto) tell('Kept for Film Maker!'); }, function (e) { tell(why(e)); }).then(function () { me.busy = false; if (me.next) { var n = me.next; me.next = null; me.keep(n, true); return; } b.textContent = me.ok ? '🎬 Open Film Maker' : '🎬 Use in my film'; });
    };
    b.onclick = function () { var v = getBlob(); if (!v || me.busy) return; if (me.ok && me.blob === v) visit('film-maker'); else me.keep(v, false); };
    now = me;
  }
  function fresh(v) { if (now) now.keep(v, true); }
  function gone(v) { if (!now || !v || now.blob !== v) return; now.dead = v; if (now.ok && !inUse()[now.id]) del(now.id).catch(function () {}); now.ok = false; now.blob = null; }
  window.Films = { add: add, all: all, del: del, button: button, fresh: fresh, gone: gone, visit: visit, why: why, MAX: MAX };
})();
