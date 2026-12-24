/* Learn: remembers which questions he gets right first time, brings back the ones he missed, and steps up when he is ready.
   Everything stays on this device (localStorage dg_learn). Nothing is sent anywhere. Used by the quiz and number games and read by
   the "How it's going" page in index.html.
     Learn.log(skill, key, ok, label)   one question answered; ok = right first time; label = how a grown-up would name it
     Learn.weave(skill, list, keyOf, make, max)   put up to max missed questions back into a round
     Learn.due(skill, max)   the missed keys, longest wait first
     Learn.level(skill)      0 to 3: goes up after 9 of 10 right, down after 4 or fewer of 10
   A missed question keeps coming back until he has got it right twice. */
(function () {
  'use strict';
  var KEY = 'dg_learn', MAX = 40;
  var NAMES = {
    'animals-name': ['Animal names', 'World'], 'animals-legs': ['How many legs', 'World'], 'animals-type': ['Animal groups', 'World'],
    'countries-name': ['Flags', 'World'], 'countries-capital': ['Capital cities', 'World'], 'countries-continent': ['Continents', 'World'],
    'vehicles-name': ['Vehicle names', 'World'], 'vehicles-wheels': ['How many wheels', 'World'], 'vehicles-type': ['Vehicle types', 'World'],
    'uk-cities': ['UK cities on the map', 'World'], 'uk-counties': ['English counties', 'World'],
    'shapes-name': ['Names of flat shapes', 'Maths'], 'shapes-sides': ['Sides of shapes', 'Maths'], 'shapes-corners': ['Corners of shapes', 'Maths'], 'shapes-solid': ['3D shapes', 'Maths'],
    'clock-oclock': ["O'clock and half past", 'Maths'], 'clock-quarter': ['Quarter past and quarter to', 'Maths'], 'clock-find': ['Finding the right clock', 'Maths'], 'clock-five': ['Five-minute times', 'Maths'], 'clock-dig': ['Digital times', 'Maths'], 'clock-mixed': ['Mixed clock times', 'Maths'],
    'bonds-10': ['Pairs that make 10', 'Maths'], 'bonds-20': ['Pairs that make 20', 'Maths'], 'bonds-50': ['Fives that make 50', 'Maths'], 'bonds-100': ['Tens that make 100', 'Maths'], 'bonds-1000': ['Hundreds that make 1,000', 'Maths'], 'bonds-mix': ['Mystery number pairs', 'Maths'],
    'money-pay': ['Paying with coins', 'Maths'], 'money-change': ['Change from £1', 'Maths'], 'money-two': ['Adding two prices', 'Maths'],
    'fractions-cut': ['Cutting into halves and quarters', 'Maths'], 'fractions-serve': ['Serving a fraction', 'Maths'], 'fractions-fair': ['Are the pieces equal?', 'Maths'], 'fractions-name': ['Naming fractions', 'Maths'],
    'tables-2': ['The 2 times table', 'Maths'], 'tables-3': ['The 3 times table', 'Maths'], 'tables-4': ['The 4 times table', 'Maths'], 'tables-5': ['The 5 times table', 'Maths'], 'tables-6': ['The 6 times table', 'Maths'], 'tables-7': ['The 7 times table', 'Maths'], 'tables-8': ['The 8 times table', 'Maths'], 'tables-9': ['The 9 times table', 'Maths'], 'tables-10': ['The 10 times table', 'Maths'], 'tables-11': ['The 11 times table', 'Maths'], 'tables-12': ['The 12 times table', 'Maths'],
    'science-float': ['Float or sink', 'World'], 'sentences-order': ['Putting a sentence in order', 'Words'],
    'patterns-ab': ['Two-step patterns', 'Maths'], 'patterns-aab': ['Three-step patterns', 'Maths'], 'patterns-abc': ['Tricky patterns', 'Maths'], 'patterns-num': ['Number patterns', 'Maths'], 'patterns-brain': ['Brainy number patterns', 'Maths'],
    'fish-add': ['Adding two small numbers', 'Maths'], 'race-on': ['Counting on', 'Maths'], 'race-back': ['Counting back', 'Maths'],
    'words-cvc': ['Three-letter words', 'Words'], 'words-pairs': ['Words with sound buddies (sh, oo, igh)', 'Words'], 'words-big': ['Longer words', 'Words'], 'words-sup': ['Super words', 'Words'],
    'rail-people': ['People on and off the train', 'Maths'], 'rail-time': ['Trains leaving on time', 'Maths'],
    'shop-add': ['Adding up a shopping bill', 'Maths'], 'shop-times': ['Price times how many', 'Maths'], 'shop-weigh': ['Working out prices by weight', 'Maths'], 'shop-change': ['Giving change in a shop', 'Maths'],
    'garden-measure': ['Reading a ruler in the garden', 'Maths'], 'lab-length': ['Measuring in centimetres', 'Maths'], 'lab-weight': ['Reading weighing scales', 'Maths'], 'lab-jug': ['Reading a measuring jug', 'Maths'], 'lab-temp': ['Reading a thermometer', 'Maths'], 'lab-units': ['Choosing sensible units', 'Maths'],
    'bake-weigh': ['Weighing in grams', 'Maths'], 'bake-pour': ['Measuring in millilitres', 'Maths'], 'bake-rows': ['Rows and times tables', 'Maths'], 'bake-time': ['When will it be ready?', 'Maths'], 'bake-share': ['Sharing equally', 'Maths'],
    'spell-planets': ['Spelling planets', 'Words'], 'spell-moons': ['Spelling moons and dwarf planets', 'Words'], 'spell-space': ['Spelling space words', 'Words'], 'spell-y1': ['Spelling Year 1 words', 'Words'], 'spell-y2': ['Spelling Year 2 words', 'Words'], 'spell-y3': ['Spelling Year 3 and 4 words', 'Words'], 'spell-mine': ['Spelling your own list', 'Words'],
    'sum-add-a': ['Adding tens and ones', 'Maths'], 'sum-add-b': ['Adding over the ten', 'Maths'], 'sum-add-c': ['Adding past 100', 'Maths'], 'sum-take-a': ['Taking away tens and ones', 'Maths'], 'sum-take-b': ['Taking away over the ten', 'Maths'], 'sum-take-c': ['Taking away from bigger numbers', 'Maths'],
    'vault-sums': ['Sums in the Treasure Vault', 'Maths'], 'vault-time': ['Clocks in the Treasure Vault', 'Maths'], 'vault-place': ['Hundreds, tens and ones', 'Maths'], 'vault-think': ['Codes, patterns and odd ones out', 'Maths'], 'vault-map': ['Compass steps on a map', 'World'], 'vault-words': ['Missing letters', 'Words'],
    'body-food': ['Where your food goes', 'World'], 'body-bones': ['Where your bones are', 'World'], 'body-quiz': ['How your body works', 'World'],
    'fossils': ['Fossil and dinosaur facts', 'World'],
    'life-me': ['Looking after myself', 'Life skills'], 'life-food': ['Food and cooking', 'Life skills'], 'life-home': ['Jobs at home', 'Life skills'], 'life-money': ['Looking after money', 'Life skills'], 'life-safe': ['Staying safe', 'Life skills'],
    'life-people': ['People and feelings', 'Life skills'], 'life-out': ['Out and about', 'Life skills'], 'life-time': ['Time and planning', 'Life skills'], 'life-talk': ['Talking and writing', 'Life skills'], 'life-big': ['The grown-up world', 'Life skills'],
    'spanish': ['Spanish words', 'Spanish'],
    'sizes': ['Putting things in order of size', 'Space'],
    'space': ['Space facts', 'Space']
  };
  function day() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); }
  function read() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (obj(d) && obj(d.s)) { Object.keys(d.s).forEach(function (k) { skill(d, k); }); return d; } } catch (e) {} return { v: 1, s: {} }; }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function obj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function skill(d, id) {
    if (!has(d.s, id) || !obj(d.s[id])) d.s[id] = {}; var s = d.s[id];
    ['n', 'r', 'lv', 'd'].forEach(function (k) { s[k] = +s[k] || 0; }); ['h', 'w'].forEach(function (k) { if (typeof s[k] !== 'string') s[k] = ''; }); if (!obj(s.i)) s.i = {}; if (!Array.isArray(s.g)) s.g = []; return s;
  }

  function log(id, key, ok, label) {
    var d = read(), s = skill(d, id), k = String(key), t = day(); s.n++; if (ok) s.r++; s.d = t;
    s.h = (s.h + (ok ? '1' : '0')).slice(-20); s.w += ok ? '1' : '0';
    if (s.w.length >= 10) { var right = s.w.split('1').length - 1; if (right >= 9) s.lv = Math.min(3, s.lv + 1); else if (right <= 4) s.lv = Math.max(0, s.lv - 1); s.w = ''; }
    if (!ok) { s.i[k] = { w: (has(s.i, k) ? s.i[k].w : 0) + 1, k: 0, d: t, l: label || k }; s.g = s.g.filter(function (x) { return x[0] !== (label || k); }); }
    else if (has(s.i, k)) { s.i[k].k++; s.i[k].d = t; if (s.i[k].k >= 2) { s.g = [[s.i[k].l, t]].concat(s.g).slice(0, 12); delete s.i[k]; } }
    var ks = Object.keys(s.i); if (ks.length > MAX) { ks.sort(function (a, b) { return s.i[a].d - s.i[b].d; }); ks.slice(0, ks.length - MAX).forEach(function (x) { delete s.i[x]; }); }
    write(d);
  }
  function due(id, max) {
    var d = read(); if (!has(d.s, id)) return []; var it = d.s[id].i;
    return Object.keys(it).map(function (k) { return [k, it[k].d + it[k].k * 0.5 + Math.random() * 0.4]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, max || 3).map(function (x) { return x[0]; });
  }
  /* missed questions go in at places 2, 5 and 8, so a round never starts with a hard one */
  function weave(id, list, keyOf, make, max) {
    var back = []; due(id, MAX).forEach(function (k) { if (back.length >= (max || 3)) return; var q = null; try { q = make(k); } catch (e) {} if (q) back.push(q); }); /* one that doesn't suit this round is passed over, not counted */
    if (!back.length) return list; var keys = back.map(function (q) { return String(keyOf(q)); }), rest = list.filter(function (q) { return keys.indexOf(String(keyOf(q))) < 0; }), n = list.length;
    while (rest.length < n - back.length) rest.push(list[rest.length % list.length]);
    rest = rest.slice(0, n - back.length); back.forEach(function (q, i) { rest.splice(Math.min(1 + i * 3, rest.length), 0, q); }); return rest.slice(0, n);
  }
  function level(id) { var d = read(); return has(d.s, id) ? d.s[id].lv || 0 : 0; }
  window.Learn = { log: log, due: due, weave: weave, level: level, read: read, NAMES: NAMES, day: day, reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };
})();
