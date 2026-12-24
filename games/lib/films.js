/* Films: keeps the video clips that he chooses to put in a film, on this device only (IndexedDB "dg-films"), and adds the
   "Use in my film" button to every studio's video screen. Film Maker reads the clips from here.
     Films.add(blob, from)   keep a clip      Films.all()   the clips, newest first      Films.del(id)
   The sound and picture are kept as plain bytes, because some versions of Safari lose saved video files. */
(function () {
  'use strict';
  var DB = 'dg-films', ST = 'clips', MAX = 24;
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
  function add(blob, from) {
    return look(blob).then(function (i) { if (!i.dur) throw new Error('bad'); return blob.arrayBuffer().then(function (b) { return run('readonly', function (s) { return s.count(); }).then(function (n) { if (n >= MAX) throw new Error('full'); return run('readwrite', function (s) { return s.add({ t: Date.now(), from: from, type: (blob.type || 'video/mp4').split(';')[0], data: b, dur: i.dur, w: i.w, h: i.h, pic: i.pic }); }); }); }); });
  }
  function all() { return run('readonly', function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return y.t - x.t; }); }); }
  function del(id) { return run('readwrite', function (s) { return s.delete(id); }); }
  function why(e) { return e && e.message === 'full' ? 'Your clip shelf is full. Delete one in Film Maker first' : e && e.message === 'bad' ? 'That video could not be read' : e && e.name === 'QuotaExceededError' ? 'There is no room left on this device' : 'It could not be kept on this device'; }

  /* the button in the studios: getBlob gives the video that has just been made */
  function button(row, cls, getBlob, from, tell) {
    if (!row || !window.indexedDB) return; var b = document.createElement('button'), did = null, busy = false; b.className = cls; b.textContent = '🎬 Use in my film'; row.insertBefore(b, row.children[1] || null);
    b.onclick = function () { var v = getBlob(); if (!v || busy) return; if (did === v) { tell('It is already in Film Maker'); return; } busy = true; b.textContent = '🎬 Keeping it…'; add(v, from).then(function () { did = v; tell('Kept for Film Maker!'); }, function (e) { tell(why(e)); }).then(function () { busy = false; b.textContent = '🎬 Use in my film'; }); };
  }
  window.Films = { add: add, all: all, del: del, button: button, why: why, MAX: MAX };
})();
