/* Fossil Dig: the animals. Each one is described once (a line for the spine with a thickness, joints for the legs, a head) and both the
   skeleton and the living animal are drawn from it, so the bones always fit inside the body. Space: 1000 x 600, facing right, feet near y 540.
   Facts checked on 23/12/2026 against the Natural History Museum, AMNH, British Geological Survey, UCMP Berkeley and Hull Museums pages. */
(function () {
  'use strict';
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }; // older iPads
  var BONE = '#f7ecd2', DK = '#6b4a2a', TAU = Math.PI * 2;
  function el(g, x, y, a, b, c, r) { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fillStyle = c; g.fill(); }
  function path(g, d, fill, stroke, w) { var p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w || 4; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } }
  function cut(g, f) { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); }
  /* a smooth line through points [x,y,r] */
  function spline(P, n) {
    var o = [], i, k; n = n || 14;
    for (i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (k = 0; k < n; k++) { var t = k / n, q = [0, 1, 2].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); }); q[2] = Math.max(1.5, q[2]); q.push((i + t) / (P.length - 1)); o.push(q); } }
    var z = P[P.length - 1]; o.push([z[0], z[1], z[2], 1]); return o;
  }
  function tube(g, S, c) { // a body or limb with changing thickness
    var L = [], R = [], i; for (i = 0; i < S.length; i++) { var a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; L.push([S[i][0] - dy / m * S[i][2], S[i][1] + dx / m * S[i][2]]); R.push([S[i][0] + dy / m * S[i][2], S[i][1] - dx / m * S[i][2]]); }
    g.beginPath(); L.concat(R.reverse()).forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = c; g.fill();
    [S[0], S[S.length - 1]].forEach(function (p) { el(g, p[0], p[1], p[2], p[2], c); });
  }
  function bone(g, a, b, w) { // one long bone with knobbly ends
    var an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); g.save(); g.translate(a[0], a[1]); g.rotate(an);
    g.fillStyle = BONE; g.beginPath(); g.moveTo(0, -w * .62); g.quadraticCurveTo(l / 2, -w * .26, l, -w * .62); g.lineTo(l, w * .62); g.quadraticCurveTo(l / 2, w * .26, 0, w * .62); g.closePath(); g.fill();
    [[0, -.42], [0, .42], [l, -.42], [l, .42]].forEach(function (q) { el(g, q[0], q[1] * w, w * .52, w * .5, BONE); }); g.restore();
  }
  function verts(g, S, t0, t1, k) { // the backbone, one small bone after another
    var last = null, i; for (i = 1; i < S.length - 1; i++) {
      var s = S[i]; if (s[3] < t0 || s[3] > t1) continue; var h = Math.max(6, Math.min(22, s[2] * .24 * (k || 1) + 4)); if (last && Math.hypot(s[0] - last[0], s[1] - last[1]) < h * 1.32) continue; last = s;
      var a = Math.atan2(S[i + 1][1] - S[i - 1][1], S[i + 1][0] - S[i - 1][0]); g.save(); g.translate(s[0], s[1] - s[2] * .42); g.rotate(a); g.fillStyle = BONE; g.beginPath(); g.roundRect(-h * .55, -h * .5, h * 1.1, h, h * .32); g.fill(); g.beginPath(); g.moveTo(-h * .3, -h * .3); g.lineTo(-h * .45, -h * 1.35); g.lineTo(h * .02, -h * 1.35); g.lineTo(h * .32, -h * .3); g.fill(); g.restore();
    }
  }
  function ribs(g, S, t0, t1, n, len) {
    for (var i = 0; i < n; i++) { var t = t0 + (t1 - t0) * i / (n - 1), s = S.reduce(function (a, b) { return Math.abs(b[3] - t) < Math.abs(a[3] - t) ? b : a; }), k = Math.sin(Math.PI * (i + 1.2) / (n + 1.4)), L = s[2] * len * (.55 + .45 * k), y = s[1] - s[2] * .36; g.strokeStyle = BONE; g.lineWidth = Math.max(6, s[2] * .1); g.lineCap = 'round'; g.beginPath(); g.moveTo(s[0], y); g.bezierCurveTo(s[0] + s[2] * .26, y + L * .3, s[0] + s[2] * .2, y + L * .8, s[0] - s[2] * .16, y + L); g.stroke(); }
  }
  function foot(g, J, kind, c) { // toes at the end of a leg
    var e = J[J.length - 1], n = c ? 0 : 1, r = e[2];
    if (kind === 'claw') [[1.5, .1], [1.2, .55], [.2, .7]].forEach(function (q) { var p = [e[0] + r * 2.1 * q[0], e[1] + r * 1.1 * q[1] + r * .3]; if (n) bone(g, e, p, r * .62); else { tube(g, [[e[0], e[1], r], [p[0], p[1], r * .5]], c); el(g, p[0] + r * .4, p[1] + 1, r * .45, r * .26, '#2b2233'); } });
    else if (kind === 'pad') { if (n) [-.7, 0, .7].forEach(function (q) { bone(g, [e[0] + q * r * .5, e[1]], [e[0] + r * (.35 + q * .8), e[1] + r * .62], r * .36); }); else { el(g, e[0] + r * .16, e[1] + r * .3, r * 1.16, r * .62, c); [-.55, .1, .75].forEach(function (q) { el(g, e[0] + r * (.25 + q * .9), e[1] + r * .66, r * .22, r * .16, '#fff6e0'); }); } }
    else if (kind === 'hand') [[.9, .3], [.6, .9]].forEach(function (q) { var p = [e[0] + r * 2.4 * q[0], e[1] + r * 2 * q[1]]; if (n) bone(g, e, p, r * .7); else tube(g, [[e[0], e[1], r], [p[0], p[1], r * .4]], c); });
  }
  function legBones(g, l) { for (var i = 0; i < l.j.length - 1; i++) bone(g, l.j[i], l.j[i + 1], Math.max(8, Math.min(24, (l.j[i][2] + l.j[i + 1][2]) * .24 + 4))); foot(g, l.j.map(function (p, i) { return i === l.j.length - 1 ? [p[0], p[1], Math.max(8, p[2])] : p; }), l.f); }
  function legFlesh(g, l, c) { tube(g, spline(l.j, 10), c); foot(g, l.j, l.f, c); }
  function eye(g, x, y, r, iris) { el(g, x, y, r, r, '#fff'); el(g, x + r * .12, y, r * .72, r * .72, iris || '#ffb400'); el(g, x + r * .18, y, r * .4, r * .5, '#1a1020'); el(g, x + r * .36, y - r * .3, r * .2, r * .2, '#fff'); }
  function teeth(g, x0, y0, x1, y1, n, h, up) { g.fillStyle = '#fffdf2'; for (var i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n, X = function (t) { return x0 + (x1 - x0) * t; }, Y = function (t) { return y0 + (y1 - y0) * t; }; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X((a + b) / 2) - h * .15, Y((a + b) / 2) + (up ? -h : h)); g.lineTo(X(b), Y(b)); g.fill(); } }
  function at(g, x, y, s, r, f) { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s); f(g); g.restore(); }

  /* ---------- heads: skull(g) in bone, head(g) alive ---------- */
  var therSkull = function (g) {
    path(g, 'M-34 -34Q-20 -72 40 -80Q92 -88 120 -70L200 -52Q228 -40 224 -6L200 0L92 2Q40 6 6 -4Q-26 -8 -34 -34Z', BONE);
    path(g, 'M2 10Q60 16 100 14L206 12Q208 34 180 40L78 46Q20 44 2 10Z', BONE);
    cut(g, function () { el(g, 84, -52, 15, 18, '#000'); el(g, 34, -44, 17, 21, '#000', .2); path(g, 'M112 -52L158 -46Q160 -26 142 -22L116 -22Z', '#000'); el(g, 196, -36, 10, 6, '#000'); el(g, 56, 28, 16, 6, '#000'); });
    teeth(g, 94, 0, 216, -4, 9, 19); teeth(g, 104, 15, 200, 13, 8, 13, true);
  };
  var therHead = function (c, d, belly, feather) { return function (g) {
    path(g, 'M-6 18Q60 30 100 22L206 14Q216 38 184 48L78 56Q10 58 -34 40Z', d); path(g, 'M20 10L214 -2L206 20L90 26Z', '#8a2238'); teeth(g, 104, 19, 200, 15, 8, 12, true);
    path(g, 'M-50 30Q-60 -46 30 -84Q80 -102 122 -80L206 -58Q238 -44 232 -4Q170 8 92 8Q60 18 20 40Q-20 52 -50 30Z', c); teeth(g, 100, 6, 218, 0, 9, 14);
    path(g, 'M64 -78Q92 -92 116 -74L108 -64Q88 -72 66 -64Z', d); eye(g, 86, -52, 13); el(g, 206, -40, 6, 4, '#2b1a2a'); if (feather) feather(g);
  }; };

  var A = [
    { id: 'trex', name: 'Tyrannosaurus rex', short: 'T. rex', em: '🦖', dino: true, land: 'fern', col: '#7a9a4a', dk: '#56732f', belly: '#dbe0a4', mark: 'stripe',
      spine: [[36, 262, 5], [150, 262, 18], [280, 246, 40], [410, 236, 78], [530, 240, 84], [630, 206, 64], [700, 160, 46]], hip: .5, chest: .84, ribs: [.56, .83, 8, 1.6], head: [722, 142, 1], skull: therSkull,
      legs: [{ far: 1, back: 1, f: 'claw', j: [[470, 262, 56], [560, 360, 34], [500, 446, 18], [540, 516, 14]] }, { back: 1, f: 'claw', j: [[420, 262, 66], [480, 374, 40], [402, 456, 20], [440, 522, 16]] }, { f: 'hand', j: [[640, 250, 17], [676, 292, 11], [706, 276, 8]] }],
      facts: ['It was about 12 metres long. That is about as long as a bus!', 'It had 60 pointed teeth, strong enough to crush bone.', 'Its name means tyrant lizard.'],
      q: [['What did Tyrannosaurus rex eat?', ['Other animals', 'Leaves', 'Grass']], ['How many legs did Tyrannosaurus rex walk on?', ['Two', 'Four', 'Six']]] },
    { id: 'triceratops', name: 'Triceratops', em: '🦕', dino: true, land: 'fern', col: '#d98a4a', dk: '#a9602c', belly: '#ffe0b0', mark: 'spot',
      spine: [[90, 372, 8], [190, 336, 30], [300, 290, 84], [430, 272, 104], [560, 284, 92], [650, 300, 66]], hip: .36, chest: 1, ribs: [.44, .88, 8, 1.55], head: [690, 300, 1],
      skull: function (g) {
        path(g, 'M-20 40Q-110 30 -120 -60Q-116 -150 -40 -168Q30 -160 40 -80L60 0Z', BONE); for (var i = 0; i < 7; i++) { var a = Math.PI * (.62 + i * .125); el(g, -40 + Math.cos(a) * 92, -66 + Math.sin(a) * 102, 14, 14, BONE); }
        path(g, 'M-20 -50Q40 -76 96 -30L160 24Q184 48 164 78L138 62L60 66Q0 60 -20 20Z', BONE); path(g, 'M0 74Q60 84 122 72L142 92Q90 108 30 100Z', BONE);
        path(g, 'M22 -52Q70 -108 152 -126Q104 -76 62 -34Z', BONE); path(g, 'M-6 -56Q30 -120 104 -150Q64 -96 34 -46Z', BONE); path(g, 'M112 -16Q126 -46 142 -54Q144 -24 138 6Z', BONE);
        cut(g, function () { el(g, 48, -12, 14, 15, '#000'); el(g, 118, 26, 13, 9, '#000', .5); el(g, -58, -70, 18, 28, '#000', .3); el(g, 10, 20, 10, 15, '#000'); }); },
      headF: function (g, c) {
        for (var i = 0; i < 9; i++) { var a = Math.PI * (.55 + i * .115); el(g, -40 + Math.cos(a) * 104, -62 + Math.sin(a) * 112, 17, 17, '#ffd9a0'); }
        el(g, -40, -62, 102, 112, '#c9662e'); el(g, -36, -60, 76, 86, '#ef9f56'); [[-70, -100], [-86, -50], [-60, -8], [-20, -120]].forEach(function (p) { el(g, p[0], p[1], 13, 15, '#c9662e'); });
        path(g, 'M-6 -56Q34 -130 116 -162Q72 -98 34 -46Z', '#e9dcc0');
        path(g, 'M-40 -40Q40 -84 100 -34L166 22Q180 44 164 60Q130 92 60 100Q-10 108 -40 60Z', c); path(g, 'M140 4Q190 24 186 62Q176 88 158 92Q160 66 134 58Z', '#6b5a4a'); path(g, 'M62 76Q110 78 150 64', null, '#7a3f1c', 5);
        path(g, 'M22 -52Q74 -116 166 -138Q112 -80 64 -32Z', '#fff3da'); path(g, 'M110 -16Q126 -52 146 -62Q148 -26 140 8Z', '#fff3da'); eye(g, 54, -10, 13, '#7a4a1a'); el(g, 146, 26, 6, 5, '#3a2616'); },
      legs: [{ far: 1, back: 1, f: 'pad', j: [[350, 330, 52], [368, 420, 32], [352, 508, 27]] }, { far: 1, f: 'pad', j: [[610, 344, 38], [628, 430, 27], [616, 508, 25]] }, { back: 1, f: 'pad', j: [[284, 326, 62], [308, 424, 38], [286, 516, 31]] }, { f: 'pad', j: [[546, 344, 46], [530, 436, 31], [548, 516, 28]] }],
      facts: ['Its name means three-horned face.', 'It had a beak like a parrot and ate tough plants.', 'It was about 9 metres long.'],
      q: [['What does the name Triceratops mean?', ['Three-horned face', 'Big foot', 'Fast runner']], ['What did Triceratops eat?', ['Plants', 'Fish', 'Other dinosaurs']]] },
    { id: 'stegosaurus', name: 'Stegosaurus', em: '🦕', dino: true, land: 'fern', col: '#5fa58a', dk: '#3b7a63', belly: '#d6f0c8', mark: 'spot',
      spine: [[40, 300, 6], [150, 306, 20], [270, 280, 56], [400, 230, 96], [530, 256, 90], [640, 330, 56], [740, 372, 32]], hip: .4, chest: .76, ribs: [.46, .74, 7, 1.7], head: [762, 372, .72],
      skull: function (g) { path(g, 'M-24 -20Q20 -46 70 -34L140 -6Q156 6 146 20L60 22Q0 24 -24 -20Z', BONE); path(g, 'M0 30Q60 34 132 28L134 42Q70 54 14 46Z', BONE); cut(g, function () { el(g, 48, -12, 12, 11, '#000'); el(g, 12, -8, 11, 12, '#000'); el(g, 118, -2, 9, 6, '#000', .4); }); },
      headF: function (g, c) { path(g, 'M-50 -14Q0 -56 70 -42L146 -10Q168 8 154 30Q110 54 40 54Q-30 56 -50 -14Z', c); path(g, 'M146 -10Q168 8 154 30L132 34Q140 8 124 -18Z', '#4a5a4a'); path(g, 'M60 28Q100 30 140 22', null, '#23523f', 5); eye(g, 52, -14, 13, '#c98a12'); el(g, 134, -2, 5, 4, '#1c3a2c'); },
      plates: [[.2, 34], [.29, 52], [.38, 74], [.47, 92], [.56, 96], [.65, 84], [.74, 62], [.83, 44], [.91, 30]], spikes: [[84, 300], [122, 302]],
      legs: [{ far: 1, back: 1, f: 'pad', j: [[430, 300, 50], [452, 410, 30], [430, 508, 25]] }, { far: 1, f: 'pad', j: [[630, 362, 32], [650, 440, 22], [636, 510, 22]] }, { back: 1, f: 'pad', j: [[362, 292, 62], [394, 412, 36], [362, 516, 29]] }, { f: 'pad', j: [[576, 360, 38], [560, 444, 25], [576, 518, 25]] }],
      facts: ['Its name means roof lizard.', 'Bony plates stood up along its back. Nobody is quite sure what they were for.', 'It used the spikes on its tail to fight off meat-eaters.'],
      q: [['What did Stegosaurus have on its tail?', ['Spikes', 'Feathers', 'A fin']], ['What did Stegosaurus eat?', ['Plants', 'Meat', 'Fish']]] },
    { id: 'diplodocus', name: 'Diplodocus', em: '🦕', dino: true, land: 'fern', col: '#6f8fc9', dk: '#4a669c', belly: '#d9e6ff', mark: 'stripe',
      spine: [[14, 420, 3], [90, 400, 7], [190, 356, 16], [300, 312, 44], [400, 290, 80], [510, 288, 82], [610, 262, 46], [710, 186, 26], [800, 116, 20], [866, 96, 17]], hip: .42, chest: .62, ribs: [.45, .61, 7, 1.75], head: [876, 96, .5],
      skull: function (g) { path(g, 'M-30 -24Q10 -56 60 -40L150 4Q166 22 146 34L60 26Q-10 24 -30 -24Z', BONE); path(g, 'M0 36Q70 40 146 44L140 58Q70 62 12 52Z', BONE); cut(g, function () { el(g, 40, -14, 14, 14, '#000'); el(g, 2, -10, 10, 11, '#000'); el(g, 78, -8, 10, 7, '#000'); }); teeth(g, 106, 33, 152, 32, 6, 12); },
      headF: function (g, c) { path(g, 'M-40 -30Q0 -66 64 -48L160 -2Q184 22 160 48Q110 66 40 60Q-40 60 -40 -30Z', c); path(g, 'M70 36Q120 42 164 30', null, '#2b4470', 7); eye(g, 44, -14, 16, '#7a4a1a'); el(g, 140, 6, 7, 5, '#23365c'); },
      legs: [{ far: 1, back: 1, f: 'pad', j: [[432, 330, 46], [448, 430, 30], [436, 512, 26]] }, { far: 1, f: 'pad', j: [[576, 320, 40], [592, 424, 27], [582, 512, 25]] }, { back: 1, f: 'pad', j: [[374, 330, 52], [392, 434, 34], [372, 518, 29]] }, { f: 'pad', j: [[528, 330, 44], [516, 430, 30], [530, 518, 28]] }],
      facts: ['It was about 26 metres long. That is longer than two buses!', 'Its tail was very long and thin, like a whip.', 'It ate soft plants and leaves from trees.'],
      q: [['What was the tail of Diplodocus like?', ['Long, like a whip', 'Short and round', 'Like a fish tail']], ['How long was Diplodocus?', ['Longer than two buses', 'As long as a car', 'As long as a cat']]] },
    { id: 'velociraptor', name: 'Velociraptor', em: '🦖', dino: true, land: 'desert', col: '#b9824a', dk: '#7d5228', belly: '#f4deb8', mark: 'feather',
      spine: [[40, 232, 6], [160, 236, 13], [300, 246, 26], [430, 256, 60], [540, 262, 62], [630, 222, 38], [690, 160, 28]], hip: .5, chest: .8, ribs: [.55, .79, 7, 1.6], head: [706, 142, .74],
      skull: function (g) { g.save(); g.scale(1, .82); therSkull(g); g.restore(); },
      headF: function (g, c, d) { g.save(); g.scale(1, .84); therHead(c, d, '', function (q) { [[-46, 6, 2.7], [-44, -26, 3], [-24, -56, 3.5], [4, -78, 4]].forEach(function (p) { q.save(); q.translate(p[0], p[1]); q.rotate(p[2]); el(q, 24, 0, 30, 10, '#e0503a'); q.restore(); }); })(g); g.restore(); },
      legs: [{ far: 1, back: 1, f: 'claw', j: [[480, 276, 44], [560, 362, 25], [500, 440, 12], [534, 516, 10]] }, { back: 1, f: 'claw', sick: 1, j: [[432, 276, 50], [496, 372, 29], [424, 450, 14], [460, 522, 12]] }, { f: 'hand', wing: 1, j: [[610, 268, 18], [580, 330, 12], [650, 350, 9]] }],
      facts: ['It was only about as big as a turkey.', 'Scientists think it was covered in feathers.', 'It had a big curved claw on each foot to grip its food.'],
      q: [['How big was Velociraptor?', ['About as big as a turkey', 'As big as a bus', 'As big as a house']], ['What do scientists think covered Velociraptor?', ['Feathers', 'A shell', 'Wool']]] },
    { id: 'pteranodon', name: 'Pteranodon', em: '🦎', dino: false, land: 'sky', col: '#c98a6a', dk: '#8f5a44', belly: '#ffe6cf', mark: '',
      spine: [[372, 400, 5], [430, 372, 20], [520, 336, 44], [600, 330, 30], [660, 350, 20]], hip: .3, chest: .72, ribs: [.36, .7, 6, 1.7], head: [672, 352, .92],
      skull: function (g) { path(g, 'M-14 -14Q20 -36 60 -22L250 44L60 26Q0 26 -14 -14Z', BONE); path(g, 'M4 32L226 54L60 48Q20 48 4 32Z', BONE); path(g, 'M6 -18Q-60 -46 -160 -92Q-80 -28 -2 8Z', BONE); cut(g, function () { el(g, 28, -4, 12, 11, '#000'); path(g, 'M56 -6L120 16L62 16Z', '#000'); }); },
      headF: function (g, c) { path(g, 'M10 -20Q-60 -54 -176 -104Q-90 -26 -10 14Z', '#ff8c42'); path(g, 'M-24 -10Q20 -46 64 -28L262 46L70 40Q0 44 -24 -10Z', c); path(g, 'M60 -24L262 46L72 24Z', '#ffcf6b'); path(g, 'M6 38L236 58L60 58Q10 62 -10 36Z', '#ffcf6b'); eye(g, 30, -4, 12, '#ffcf3a'); },
      wings: [{ far: 1, j: [[566, 312], [624, 210], [700, 150], [960, 36]], hip: [600, 356] }, { j: [[500, 316], [424, 214], [338, 158], [40, 84]], hip: [420, 388] }],
      legs: [{ back: 1, f: 'claw', j: [[440, 384, 18], [392, 440, 11], [336, 462, 7]] }],
      facts: ['It was not a dinosaur. It was a flying reptile that lived at the time of the dinosaurs.', 'Its wings could be up to 6 metres across.', 'It had no teeth at all, and it ate fish.'],
      q: [['Was Pteranodon a dinosaur?', ['No, a flying reptile', 'Yes, a dinosaur', 'No, a bird']], ['How many teeth did Pteranodon have?', ['None', 'Sixty', 'A thousand']]] },
    { id: 'ichthyosaurus', name: 'Ichthyosaurus', em: '🐬', dino: false, land: 'sea', col: '#3f7fae', dk: '#28597f', belly: '#dff3ff', mark: '',
      spine: [[84, 440, 5], [140, 352, 11], [230, 300, 24], [370, 276, 62], [520, 280, 90], [660, 296, 76], [752, 308, 54]], hip: .36, chest: 1, ribs: [.42, .93, 11, 1.65], head: [748, 308, 1],
      skull: function (g) { path(g, 'M-20 -36Q24 -56 70 -36L236 -4L236 6L60 14Q0 24 -20 -36Z', BONE); path(g, 'M0 24L228 14L224 26L60 40Q20 42 0 24Z', BONE); cut(g, function () { el(g, 34, -12, 22, 21, '#000'); el(g, 78, -16, 9, 5, '#000', .2); }); el(g, 34, -12, 17, 16, BONE); cut(g, function () { el(g, 34, -12, 8, 8, '#000'); }); teeth(g, 84, 11, 230, 5, 14, 9); teeth(g, 90, 22, 224, 16, 13, 8, true); },
      headF: function (g, c) { path(g, 'M-10 44Q70 48 240 22L236 6L60 6Z', '#cfe9f7'); path(g, 'M-40 -44Q24 -72 80 -44L246 -6Q250 6 240 10L64 22Q0 40 -40 40Z', c); path(g, 'M66 20L240 10', null, '#1d4260', 4); teeth(g, 90, 18, 232, 10, 13, 6); eye(g, 34, -12, 21, '#ffd23f'); el(g, 82, -18, 6, 3, '#1d4260'); },
      fins: [[[640, 358], [566, 470], 46, 5], [[384, 326], [340, 392], 24, 4]], legs: [],
      facts: ['It was not a dinosaur. It swam in the sea at the time of the dinosaurs.', 'It had to come up for air, and its babies were born alive.', 'Mary Anning and her brother found a sea reptile like this at Lyme Regis in Dorset, over 200 years ago.'],
      q: [['Where did Ichthyosaurus live?', ['In the sea', 'In the trees', 'In the desert']], ['How did Ichthyosaurus breathe?', ['It came up for air', 'It had gills, like a fish', 'It did not breathe']]] },
    { id: 'mammoth', name: 'Woolly mammoth', em: '🦣', dino: false, land: 'snow', col: '#8a5a34', dk: '#5f3a1e', belly: '#a8744a', mark: 'hair',
      spine: [[196, 300, 9], [240, 270, 62], [350, 248, 106], [480, 224, 118], [590, 200, 112], [670, 204, 84]], hip: .28, chest: 1, ribs: [.4, .86, 9, 1.65], head: [700, 200, 1],
      skull: function (g) { path(g, 'M-40 -30Q-30 -116 34 -118Q88 -104 92 -40L108 40Q100 78 70 74L20 60Q-34 50 -40 -30Z', BONE); path(g, 'M-6 66Q30 92 74 84L70 108Q20 112 -10 88Z', BONE); path(g, 'M84 40Q96 150 170 162Q262 160 268 52Q244 120 178 118Q136 108 118 28Z', '#fffdf2'); path(g, 'M60 48Q70 160 140 184Q226 190 246 96', null, '#fffdf2', 17); cut(g, function () { el(g, 60, -20, 14, 16, '#000'); el(g, 86, -52, 12, 17, '#000', .2); el(g, 6, -10, 13, 18, '#000'); }); },
      headF: function (g, c, d) { path(g, 'M58 48Q70 160 140 184Q226 190 246 96', null, '#e9e0c8', 17); tube(g, spline([[92, 0, 40], [128, 90, 28], [120, 190, 21], [150, 268, 15], [190, 262, 11]], 10), c); for (var i = 0; i < 7; i++) path(g, 'M' + (112 + i) + ' ' + (92 + i * 22) + 'q14 6 26 -2', null, d, 4);
        path(g, 'M-70 -10Q-60 -140 30 -144Q104 -134 116 -40Q120 50 84 92Q20 118 -40 90Q-74 60 -70 -10Z', c); path(g, 'M-30 -120Q30 -172 78 -116Q30 -126 -30 -120Z', d); path(g, 'M84 48Q96 154 170 166Q262 164 270 52Q244 122 178 122Q136 112 120 36Z', '#fffdf2'); el(g, -24, -14, 28, 36, d, .2); eye(g, 66, -22, 11, '#5a3a1a'); },
      legs: [{ far: 1, back: 1, f: 'pad', j: [[330, 330, 50], [340, 430, 38], [330, 508, 34]] }, { far: 1, f: 'pad', j: [[626, 306, 46], [634, 420, 34], [626, 508, 33]] }, { back: 1, f: 'pad', j: [[268, 320, 58], [280, 430, 42], [264, 516, 37]] }, { f: 'pad', j: [[556, 312, 54], [544, 424, 40], [556, 516, 37]] }],
      facts: ['It was not a dinosaur. It was a kind of elephant that lived in the Ice Age.', 'Its long shaggy hair kept it warm.', 'It ate grass, and may have used its tusks to sweep the snow away.'],
      q: [['Why did the woolly mammoth have long hair?', ['To keep warm', 'To swim fast', 'To fly']], ['Which animal is most like a woolly mammoth?', ['An elephant', 'A shark', 'A parrot']]] }
  ];
  A[0].headF = function (g, c, d) { therHead(c, d)(g); };
  A.forEach(function (a) { a.S = spline(a.spine); });
  function near(a, t) { return a.S.reduce(function (p, q) { return Math.abs(q[3] - t) < Math.abs(p[3] - t) ? q : p; }); }

  /* ---------- the bones, in pieces ---------- */
  function plate(g, s, h, i, c, d) { var y = s[1] - s[2] * (d ? .86 : .9); g.save(); g.translate(s[0], y); g.rotate((s[3] - .56) * 1.1); path(g, 'M' + -h * .3 + ' 6L' + -h * .42 + ' ' + -h * .5 + 'L0 ' + -h + 'L' + h * .42 + ' ' + -h * .5 + 'L' + h * .3 + ' 6Z', c); if (d) path(g, 'M0 -4V' + -h * .72 + 'M' + -h * .14 + ' -4L' + -h * .22 + ' ' + -h * .48 + 'M' + h * .14 + ' -4L' + h * .22 + ' ' + -h * .48, null, d, 3); g.restore(); }
  function spike(g, p, c) { path(g, 'M' + (p[0] - 9) + ' ' + (p[1] - 4) + 'L' + (p[0] - 46) + ' ' + (p[1] - 66) + 'L' + (p[0] + 9) + ' ' + (p[1] - 8) + 'Z', c); }
  function finBones(g, f) { var a = f[0], b = f[1], w = f[2], n = f[3], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; bone(g, a, [a[0] + dx * .2, a[1] + dy * .2], w * .4); for (var r = 0; r < Math.round(l / 17) - 1; r++) { var t = .28 + r * 17 / l, k = Math.sin(Math.min(1, t * 1.25) * Math.PI * .72 + .3) * (1.12 - t * .6); for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) / n * w * 1.7 * k; el(g, a[0] + dx * t - uy * o, a[1] + dy * t + ux * o, 7.4 * (1.15 - t * .5), 6.2 * (1.15 - t * .5), BONE); } } }
  function wingBones(g, w) { bone(g, w.j[0], w.j[1], 19); bone(g, w.j[1], w.j[2], 16); var a = w.j[2], b = w.j[3]; for (var i = 0; i < 3; i++) bone(g, [a[0] + (b[0] - a[0]) * i / 3, a[1] + (b[1] - a[1]) * i / 3], [a[0] + (b[0] - a[0]) * (i + 1) / 3 - (b[0] > a[0] ? 6 : -6), a[1] + (b[1] - a[1]) * (i + 1) / 3], 12 - i * 2.4); [[-.5, -30], [.1, -36]].forEach(function (q) { bone(g, a, [a[0] + q[0] * 26, a[1] + q[1]], 6); }); }
  function parts(a) {
    var P = [], add = function (id, name, f) { P.push({ id: id, name: name, draw: f }); }, lg = a.legs, hd = a.head;
    add('tail', 'tail', function (g) { verts(g, a.S, 0, a.hip); if (a.spikes) a.spikes.forEach(function (p) { spike(g, p, BONE); }); if (a.id === 'pteranodon') verts(g, a.S, 0, a.hip, 1.2); });
    if (a.wings) a.wings.forEach(function (w) { add(w.far ? 'wingB' : 'wingA', 'wing', function (g) { wingBones(g, w); }); });
    var back = lg.filter(function (l) { return l.back; }), front = lg.filter(function (l) { return !l.back; });
    if (back.length) add('back', back[0].f === 'claw' ? 'legs' : 'back legs', function (g) { back.forEach(function (l) { legBones(g, l); if (l.sick) { var e = l.j[l.j.length - 1]; path(g, 'M' + (e[0] + 6) + ' ' + (e[1] - 10) + 'q26 -34 44 0q-20 -12 -30 14z', BONE); } }); el(g, back[back.length - 1].j[0][0] + 8, back[back.length - 1].j[0][1] - 22, 40, 24, BONE, -.3); });
    add('ribs', 'ribs', function (g) { ribs(g, a.S, a.ribs[0], a.ribs[1], a.ribs[2], a.ribs[3]); verts(g, a.S, a.hip, a.chest); });
    if (a.plates) add('plates', 'plates', function (g) { a.plates.forEach(function (q, i) { plate(g, near(a, q[0]), q[1], i, BONE); }); });
    if (front.length) add('front', front[0].f === 'hand' ? 'arm' : 'front legs', function (g) { front.forEach(function (l) { legBones(g, l); }); });
    if (a.fins) a.fins.forEach(function (f, i) { add('fin' + i, i ? 'back flipper' : 'front flipper', function (g) { finBones(g, f); }); });
    if (a.chest < 1) add('neck', 'neck', function (g) { verts(g, a.S, a.chest, 1, a.id === 'diplodocus' ? 1.5 : 1.1); });
    add('skull', 'skull', function (g) { at(g, hd[0], hd[1], hd[2], 0, a.skull); });
    return P;
  }
  /* bone colour, a dark edge and a little shading, made once for each piece at the size asked for: {c, x, y, w, h} in animal space */
  var cache = {};
  function pieces(a, s) {
    var key = a.id + '@' + s.toFixed(3); if (cache[key]) return cache[key];
    var W = Math.ceil(1060 * s), H = Math.ceil(660 * s), list = parts(a).map(function (p) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(s, 0, 0, s, 30 * s, 40 * s); p.draw(g); g.setTransform(1, 0, 0, 1, 0, 0);
      var d = g.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = 0, y1 = 0, x, y; for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      var m = Math.ceil(5 * s) + 2, w = x1 - x0 + 1 + m * 2, h = y1 - y0 + 1 + m * 2, dark = document.createElement('canvas'), o = document.createElement('canvas'); dark.width = o.width = w; dark.height = o.height = h;
      var dg = dark.getContext('2d'), og = o.getContext('2d', { willReadFrequently: true }); dg.drawImage(c, m - x0, m - y0); dg.globalCompositeOperation = 'source-in'; dg.fillStyle = DK; dg.fillRect(0, 0, w, h);
      var e = Math.max(1.4, 3 * s); for (var i = 0; i < 12; i++) og.drawImage(dark, Math.cos(i / 12 * TAU) * e, Math.sin(i / 12 * TAU) * e); og.drawImage(c, m - x0, m - y0);
      og.globalCompositeOperation = 'source-atop'; var gr = og.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(120,70,20,.3)'); og.fillStyle = gr; og.fillRect(0, 0, w, h);
      return { id: p.id, name: p.name, c: o, x: (x0 - m) / s - 30, y: (y0 - m) / s - 40, w: w / s, h: h / s };
    });
    var ks = Object.keys(cache); if (ks.length > 14) delete cache[ks[0]]; return (cache[key] = list);
  }
  function skeleton(g, a, s) { pieces(a, s).forEach(function (p) { g.drawImage(p.c, p.x, p.y, p.w, p.h); }); }

  /* ---------- the living animal ---------- */
  function membrane(g, w, c, d) { var j = w.j, h = w.hip, m = [(j[3][0] + h[0]) / 2 + (j[3][0] < h[0] ? 60 : -60), (j[3][1] + h[1]) / 2 - 6]; path(g, 'M' + j[0] + 'L' + j[1] + 'L' + j[2] + 'L' + j[3] + 'Q' + m + ' ' + h + 'Z', c); tube(g, spline([[j[0][0], j[0][1], 22], [j[1][0], j[1][1], 15], [j[2][0], j[2][1], 11], [j[3][0], j[3][1], 4]], 10), d); }
  function alive(g, a, t) {
    var c = a.col, d = a.dk, far = a.legs.filter(function (l) { return l.far; }), nr = a.legs.filter(function (l) { return !l.far; }), S = a.S, sw = Math.sin((t || 0) * 2.2);
    if (a.wings) a.wings.filter(function (w) { return w.far; }).forEach(function (w) { membrane(g, w, '#a9694e', d); });
    far.forEach(function (l) { legFlesh(g, l, d); });
    if (a.plates) a.plates.forEach(function (q, i) { plate(g, near(a, q[0]), q[1] * 1.12, i, i % 2 ? '#ff9a4a' : '#f0703a', '#ffd08a'); });
    if (a.spikes) a.spikes.forEach(function (p) { spike(g, p, '#fff3da'); });
    if (a.fins) { path(g, 'M470 206Q520 90 590 118Q560 160 590 214Z', d); path(g, 'M150 340Q70 330 24 214Q110 236 176 300Q150 380 66 476Q60 400 150 340Z', d); a.fins.slice(1).forEach(function (f) { fin(g, f, d); }); }
    g.save(); tube(g, S, c); g.save(); var b = new Path2D(); // belly and markings stay inside the body
    (function () { var L = [], R = []; for (var i = 0; i < S.length; i++) { var p = S[Math.max(0, i - 1)], q = S[Math.min(S.length - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1; L.push([S[i][0] - dy / m * S[i][2], S[i][1] + dx / m * S[i][2]]); R.push([S[i][0] + dy / m * S[i][2], S[i][1] - dx / m * S[i][2]]); } L.concat(R.reverse()).forEach(function (p, i) { i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1]); }); b.closePath(); })();
    g.clip(b); g.fillStyle = a.belly; g.beginPath(); S.forEach(function (s, i) { var y = s[1] + s[2] * .42; i ? g.lineTo(s[0], y) : g.moveTo(s[0], y); }); g.lineTo(S[S.length - 1][0], 640); g.lineTo(S[0][0], 640); g.closePath(); g.globalAlpha = .85; g.fill(); g.globalAlpha = 1;
    if (a.mark === 'stripe' || a.mark === 'feather') for (var i = 6; i < S.length - 4; i += 5) { var s = S[i]; path(g, 'M' + (s[0] - s[2] * .14 - 4) + ' ' + (s[1] - s[2] * 1.1) + 'Q' + (s[0] + 6) + ' ' + (s[1] - s[2] * .5) + ' ' + (s[0] - 2) + ' ' + (s[1] + s[2] * .12) + 'Q' + (s[0] + s[2] * .3 + 5) + ' ' + (s[1] - s[2] * .5) + ' ' + (s[0] + s[2] * .2 + 6) + ' ' + (s[1] - s[2] * 1.1) + 'Z', d); }
    if (a.mark === 'spot') for (i = 12; i < S.length - 6; i += 6) { s = S[i]; el(g, s[0], s[1] - s[2] * .5, s[2] * .17 + 3, s[2] * .13 + 3, d); el(g, s[0] + 22, s[1] - s[2] * .1, s[2] * .11 + 2, s[2] * .09 + 2, d); }
    if (a.mark === 'hair') for (i = 0; i < 150; i++) { var u = S[Math.floor((i * 37 % 100) / 100 * (S.length - 1))], v = ((i * 61) % 100) / 50 - 1; path(g, 'M' + u[0] + ' ' + (u[1] + u[2] * v) + 'q-5 16 3 34', null, i % 3 ? d : '#a8744a', 4); }
    g.restore(); g.restore();
    nr.forEach(function (l) { if (l.wing) { [0, 1, 2, 3, 4].forEach(function (k) { var x = l.j[1][0] + (l.j[2][0] - l.j[1][0]) * k / 4, y = l.j[1][1] + (l.j[2][1] - l.j[1][1]) * k / 4; g.save(); g.translate(x, y); g.rotate(1.9 - k * .14); el(g, 30, 0, 36, 10, k % 2 ? '#e0503a' : d); g.restore(); }); } legFlesh(g, l, c); if (l.sick) { var e = l.j[l.j.length - 1]; path(g, 'M' + (e[0] + 2) + ' ' + (e[1] - 10) + 'q26 -36 46 0q-20 -12 -34 14z', '#2b2233'); } });
    if (a.mark === 'hair') for (i = 0; i < 26; i++) { var x = 226 + i * 18, yy = 330 + Math.sin(i * 2.1) * 8; path(g, 'M' + x + ' ' + (yy - 26) + 'q' + (sw * 3 - 4) + ' 30 ' + (sw * 5 - 2) + ' ' + (58 + (i % 3) * 12) + 'q14 -26 18 -56z', i % 2 ? d : c); }
    if (a.id === 'velociraptor') [0, 1, 2, 3, 4].forEach(function (k) { g.save(); g.translate(112 + k * 24, 236); g.rotate(3.4 - k * .05); el(g, 26, 0, 42, 9, k % 2 ? '#e0503a' : d); g.rotate(-.55); el(g, 26, 0, 42, 9, k % 2 ? d : '#e0503a'); g.restore(); });
    if (a.wings) a.wings.filter(function (w) { return !w.far; }).forEach(function (w) { membrane(g, w, '#dda184', d); });
    if (a.fins) fin(g, a.fins[0], d);
    at(g, a.head[0], a.head[1], a.head[2], 0, function (q) { a.headF(q, c, d); });
  }
  function fin(g, f, c) { var a = f[0], b = f[1], w = f[2] * 1.15; tube(g, spline([[a[0], a[1], w * .5], [a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5, w * .8], [b[0], b[1], w * .22]], 10), c); }

  /* ---------- the small finds ---------- */
  var F = [
    { id: 'ammonite', name: 'Ammonite', fact: 'A sea creature with a curly shell. It was related to squid and octopuses.', draw: function (g) { for (var i = 0; i < 90; i++) { var a = i * .2, r = 6 + i * .92; el(g, Math.cos(a) * r, Math.sin(a) * r, 7 + i * .19, 7 + i * .19, i % 2 ? '#c99a5a' : '#8a5f2e'); } for (i = 30; i < 90; i++) { a = i * .2; r = 6 + i * .92; el(g, Math.cos(a) * r - 3, Math.sin(a) * r - 4, 3 + i * .06, 3 + i * .06, '#ecc88c'); } } },
    { id: 'tooth', name: 'Shark tooth', fact: 'Some sharks lose thousands of teeth in their lives, so shark teeth are easy fossils to find.', draw: function (g) { path(g, 'M-70 -46Q-40 -84 0 -58Q40 -84 70 -46L62 -20H-62Z', '#6b5a4c'); path(g, 'M-62 -22Q0 -4 62 -22Q34 30 2 96Q-34 30 -62 -22Z', '#dfe6ee'); path(g, 'M-34 -8Q-14 40 2 84Q-2 30 -8 -6Z', '#ffffff'); } },
    { id: 'amber', name: 'Amber', fact: 'Sticky tree resin that went hard. Sometimes an insect got stuck inside!', draw: function (g) { path(g, 'M-74 8Q-80 -52 -20 -68Q50 -80 76 -26Q90 36 34 64Q-50 80 -74 8Z', '#f29a1f'); path(g, 'M-58 0Q-58 -42 -14 -54Q30 -60 46 -44Q-20 -40 -58 0Z', '#ffd37a'); el(g, 6, 8, 8, 17, '#4a2208', .5); el(g, 15, -9, 7, 7, '#4a2208'); path(g, 'M0 0L-22 -12M2 10L-24 12M4 20L-14 34M12 4L32 -4M12 14L34 20M8 24L20 40', null, '#4a2208', 3); path(g, 'M8 2Q-20 -34 -30 -6Q-14 8 8 8ZM12 4Q46 -30 48 2Q30 16 12 12Z', 'rgba(255,240,210,.55)'); } },
    { id: 'footprint', name: 'Dinosaur footprint', fact: 'A dinosaur stepped in the mud, and the mud turned to rock.', draw: function (g) { path(g, 'M-86 -80H84Q98 -10 86 82H-84Q-98 10 -86 -80Z', '#b59a78'); path(g, 'M-14 66Q-34 40 -24 16L-64 -22Q-70 -44 -50 -40L-12 -8L-10 -62Q0 -82 12 -62L14 -8L50 -40Q70 -42 62 -22L26 16Q34 44 14 66Z', '#7d6448'); path(g, 'M-8 56Q-22 38 -14 16L-54 -26L-6 4L-2 -56Q4 -20 6 4L50 -28L18 16Q20 40 8 56Z', '#64503a'); } },
    { id: 'poo', name: 'Fossil poo', fact: 'Real poo that turned to rock! Its proper name is coprolite, and it shows what animals ate.', draw: function (g) { el(g, 0, 50, 72, 30, '#b08a5e'); el(g, -4, 14, 54, 27, '#c49d6e'); el(g, 4, -20, 36, 22, '#d6b283'); path(g, 'M-22 -34Q-6 -46 6 -78Q30 -56 30 -28Z', '#d6b283'); [[-36, 44], [20, 52], [-14, 14], [24, 10], [4, -22]].forEach(function (p, i) { el(g, p[0], p[1], 7, 4, i % 2 ? '#8a6238' : '#94703f', i); }); path(g, 'M-50 40Q-30 28 -6 32M-34 6Q-16 -4 6 0', null, '#94703f', 5); } },
    { id: 'leaf', name: 'Fossil leaf', fact: 'Plants can be fossils too. This leaf was pressed into mud that turned to rock.', draw: function (g) { path(g, 'M-84 -74Q0 -92 86 -72Q96 0 82 76Q0 90 -82 78Q-96 0 -84 -74Z', '#a7a294'); path(g, 'M-50 62L46 -58', null, '#4a4438', 6); for (var i = 0; i < 8; i++) { var t = i / 8, x = -40 + 84 * t, y = 50 - 104 * t, l = 44 * Math.sin((t * .8 + .22) * Math.PI) + 8; g.save(); g.translate(x, y); g.rotate(-.05); el(g, l * .6, l * .1, l * .6, 6, '#4a4438', .15); el(g, -l * .16, -l * .55, 6, l * .58, '#4a4438', -.12); g.restore(); } } }
  ];
  window.FOSSILS = { animals: A, finds: F, pieces: pieces, skeleton: skeleton, alive: alive };
})();
