/* Songs: the song book for Sing-Along Stage. Old songs whose words and tunes are free for anyone to use, and new ones written for Dexter.
     n name   e picture   k group   bpm speed   bar beats in a bar   key 0 = C, 7 = G   by where it comes from
     m  the tune, one line at a time: NOTE:beats (1 beat if left out), R = rest
     w  the words for each verse, one line for each line of the tune, with a dash between the parts of a word: one part for each note
     q  what the words mean, or where they come from */
(function () {
  'use strict';
  window.SONGS = [
    { id: 'twinkle', n: 'Twinkle, Twinkle, Little Star', e: '⭐', k: 'old', bpm: 96, bar: 4, key: 0, by: 'Words by Jane Taylor, 1806',
      m: ['C4 C4 G4 G4 A4 A4 G4:2', 'F4 F4 E4 E4 D4 D4 C4:2', 'G4 G4 F4 F4 E4 E4 D4:2', 'G4 G4 F4 F4 E4 E4 D4:2', 'C4 C4 G4 G4 A4 A4 G4:2', 'F4 F4 E4 E4 D4 D4 C4:2'],
      w: [['Twin-kle, twin-kle, lit-tle star,', 'how I won-der what you are!', 'Up a-bove the world so high,', 'like a dia-mond in the sky.', 'Twin-kle, twin-kle, lit-tle star,', 'how I won-der what you are!']] },
    { id: 'row', n: 'Row, Row, Row Your Boat', e: '🚣', k: 'old', bpm: 190, bar: 6, key: 0,
      m: ['C4:3 C4:3 C4:2 D4 E4:3', 'E4:2 D4 E4:2 F4 G4:6', 'C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4', 'G4:2 F4 E4:2 D4 C4:6'],
      w: [['Row, row, row your boat,', 'gent-ly down the stream.', 'Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly,', 'life is but a dream.'],
        ['Fly, fly, fly your ship,', 'up a-bove the Moon.', 'Whiz-zi-ly, whiz-zi-ly, whiz-zi-ly, whiz-zi-ly,', 'we\'ll be land-ing soon.']] },
    { id: 'mary', n: 'Mary Had a Little Lamb', e: '🐑', k: 'old', bpm: 108, bar: 4, key: 0, by: 'Words by Sarah Josepha Hale, 1830',
      m: ['E4 D4 C4 D4 E4 E4 E4:2', 'D4 D4 D4:2 E4 G4 G4:2', 'E4 D4 C4 D4 E4 E4 E4 E4', 'D4 D4 E4 D4 C4:4'],
      w: [['Ma-ry had a lit-tle lamb,', 'lit-tle lamb, lit-tle lamb.', 'Ma-ry had a lit-tle lamb. Its', 'fleece was white as snow.'],
        ['Ev-ery-where that Ma-ry went,', 'Ma-ry went, Ma-ry went,', 'ev-ery-where that Ma-ry went, the', 'lamb was sure to go.']] },
    { id: 'macdonald', n: 'Old MacDonald Had a Farm', e: '🐮', k: 'old', bpm: 116, bar: 4, key: 7,
      m: ['G4 G4 G4 D4 E4 E4 D4:2', 'B4 B4 A4 A4 G4:3 D4', 'G4 G4 G4 D4 E4 E4 D4:2', 'B4 B4 A4 A4 G4:3 D4:0.5 D4:0.5', 'G4 G4 G4 D4:0.5 D4:0.5 G4 G4 G4:2', 'G4:0.5 G4:0.5 G4 G4:0.5 G4:0.5 G4 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4 G4', 'G4 G4 G4 D4 E4 E4 D4:2', 'B4 B4 A4 A4 G4:4'],
      w: [['cow', 'moo'], ['duck', 'quack'], ['pig', 'oink']].map(function (a) { return ['Old Mac-Don-ald had a farm,', 'E, I, E, I, O! And', 'on that farm he had a ' + a[0] + ',', 'E, I, E, I, O! With a', a[1] + ', ' + a[1] + ' here, and a ' + a[1] + ', ' + a[1] + ' there,', 'here a ' + a[1] + ', there a ' + a[1] + ', ev-ery-where a ' + a[1] + ', ' + a[1] + '.', 'Old Mac-Don-ald had a farm,', 'E, I, E, I, O!']; }) },
    { id: 'baa', n: 'Baa, Baa, Black Sheep', e: '🐏', k: 'old', bpm: 100, bar: 4, key: 0,
      m: ['C4 C4 G4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 G4:2', 'F4 F4 E4 E4 D4 D4 C4:2', 'G4 G4:0.5 G4:0.5 F4 F4 E4 E4:0.5 E4:0.5 D4:2', 'G4 G4:0.5 G4:0.5 F4:0.5 F4:0.5 F4:0.5 F4:0.5 E4 E4:0.5 E4:0.5 D4:2', 'C4 C4 G4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 G4:2', 'F4 F4 E4 E4 D4 D4 C4:2'],
      w: [['Baa, baa, black sheep, have you an-y wool?', 'Yes, sir, yes, sir, three bags full.', 'One for the mas-ter, one for the dame,', 'one for the lit-tle boy who lives down the lane.', 'Baa, baa, black sheep, have you an-y wool?', 'Yes, sir, yes, sir, three bags full.']] },
    { id: 'london', n: 'London Bridge', e: '🌉', k: 'old', bpm: 112, bar: 4, key: 0,
      m: ['G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2', 'D4 E4 F4:2 E4 F4 G4:2', 'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2', 'D4:2 G4:2 E4 C4:3'],
      w: [['Lon-don Bridge is fall-ing down,', 'fall-ing down, fall-ing down.', 'Lon-don Bridge is fall-ing down,', 'my fair la-dy!'],
        ['Build it up with wood and clay,', 'wood and clay, wood and clay.', 'Build it up with wood and clay,', 'my fair la-dy!']] },
    { id: 'jacques', n: 'Frère Jacques', e: '🔔', k: 'old', bpm: 108, bar: 4, key: 0, q: 'The first verse is French. The second is the same song in English.',
      m: ['C4 D4 E4 C4 C4 D4 E4 C4', 'E4 F4 G4:2 E4 F4 G4:2', 'G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4', 'C4 G3 C4:2 C4 G3 C4:2'],
      w: [['Frè-re Jac-ques, Frè-re Jac-ques,', 'dor-mez vous? Dor-mez vous?', 'Son-nez les ma-ti-nes! Son-nez les ma-ti-nes!', 'Din, dan, don! Din, dan, don!'],
        ['Are you sleep-ing? Are you sleep-ing,', 'Broth-er John? Broth-er John?', 'Morn-ing bells are ring-ing! Morn-ing bells are ring-ing!', 'Ding, dang, dong! Ding, dang, dong!']] },
    { id: 'jingle', n: 'Jingle Bells', e: '🎄', k: 'old', bpm: 176, bar: 4, key: 0, by: 'By James Lord Pierpont, 1857',
      m: ['E4 E4 E4:2 E4 E4 E4:2', 'E4 G4 C4:1.5 D4:0.5 E4:4', 'F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5', 'E4 D4 D4 E4 D4:2 G4:2', 'E4 E4 E4:2 E4 E4 E4:2', 'E4 G4 C4:1.5 D4:0.5 E4:4', 'F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5', 'G4 G4 F4 D4 C4:4'],
      w: [['Jin-gle bells, jin-gle bells,', 'jin-gle all the way!', 'Oh, what fun it is to ride in a', 'one-horse o-pen sleigh! Hey!', 'Jin-gle bells, jin-gle bells,', 'jin-gle all the way!', 'Oh, what fun it is to ride in a', 'one-horse o-pen sleigh!']] },
    { id: 'buns', n: 'Hot Cross Buns', e: '🥯', k: 'old', bpm: 96, bar: 4, key: 0,
      m: ['E4 D4 C4:2 E4 D4 C4:2', 'C4:0.5 C4:0.5 C4:0.5 C4:0.5 D4:0.5 D4:0.5 D4:0.5 D4:0.5 E4 D4 C4:2'],
      w: [['Hot cross buns! Hot cross buns!', 'One a pen-ny, two a pen-ny, hot cross buns!'], ['Hot cross buns! Hot cross buns!', 'Fresh and hot, and full of cur-rants, hot cross buns!']] },
    { id: 'oldman', n: 'This Old Man', e: '👴', k: 'old', bpm: 116, bar: 4, key: 0,
      m: ['G4 E4 G4:2 G4 E4 G4:2', 'A4 G4 F4 E4 D4 E4 F4 E4:0.5 F4:0.5', 'G4 C4 C4:0.5 C4:0.5 C4 C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:2', 'G4 D4 D4 F4 E4 D4 C4:2'],
      w: [['one', 'thumb'], ['two', 'shoe'], ['three', 'knee'], ['four', 'door'], ['five', 'hive']].map(function (a) { return ['This old man, he played ' + a[0] + ',', 'he played nick-nack on my ' + a[1] + '. With a', 'nick-nack, pad-dy-whack, give a dog a bone,', 'this old man came roll-ing home.']; }) },
    { id: 'saints', n: 'When the Saints Go Marching In', e: '🎺', k: 'old', bpm: 160, bar: 4, key: 0,
      m: ['R C4 E4 F4 G4:4', 'R C4 E4 F4 G4:4', 'R C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4', 'R E4 E4 D4 C4:3 C4 E4:2 G4 G4 G4 F4:3', 'R:2 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4'],
      w: [['Oh, when the Saints', 'go march-ing in,', 'oh, when the Saints go march-ing in,', 'oh, Lord, I want to be in that num-ber,', 'when the Saints go march-ing in!']] },
    { id: 'yankee', n: 'Yankee Doodle', e: '🎩', k: 'old', bpm: 132, bar: 4, key: 0,
      m: ['C4 C4 D4 E4 C4 E4 D4:2', 'C4 C4 D4 E4 C4:2 B3:2', 'C4 C4 D4 E4 F4 E4 D4 C4', 'B3 G3 A3 B3 C4:2 C4:2'],
      w: [['Yan-kee Doo-dle went to town,', 'rid-ing on a po-ny,', 'stuck a feath-er in his cap and', 'called it mac-a-ro-ni!']] },
    { id: 'bingo', n: 'Bingo', e: '🐶', k: 'old', bpm: 132, bar: 4, key: 0,
      m: ['R:3 G3 C4 C4 G3 G3 A3 A3 G3 G3', 'C4 C4 D4 D4 E4:2 C4:2', 'E4:2 E4:2 F4 F4 F4:2', 'D4:2 D4:2 E4 E4 E4:2', 'C4:2 C4:2 D4 D4 D4 C4', 'B3 G3 A3 B3 C4:2 C4:2'],
      w: [['There was a farm-er had a dog, and', 'Bin-go was his name, oh!', 'B, I, N, G, O!', 'B, I, N, G, O!', 'B, I, N, G, O! And', 'Bin-go was his name, oh!']] },
    { id: 'planets', n: 'Planet Parade', e: '🪐', k: 'new', bpm: 116, bar: 4, key: 0, by: 'Written for Dexter', q: 'All eight planets, in order from the Sun.',
      m: ['C4 E4 G4 E4 F4 D4 E4:2', 'D4 F4 A4 F4 E4 C4 D4:2', 'C4 E4 G4 E4 F4 A4 G4:2', 'G4 F4 E4 D4 D4 E4 C4:2', 'C5 C5 B4 A4 G4 E4 G4:2', 'A4 A4 G4 F4 E4 C4 E4:2', 'F4 F4 E4 D4 C4 E4 G4:2', 'A4 G4 F4 E4 D4 D4 C4:2'],
      w: [['Mer-cu-ry is near the Sun,', 'Ve-nus is the hot-test one.', 'Earth is home, and Mars is red,', 'Ju-pi-ter is next a-head.', 'Sat-urn wears its rings of ice,', 'U-ra-nus is tipped, how nice!', 'Nep-tune\'s winds are fast and cold,', 'eight big plan-ets, now you\'re told!']] },
    { id: 'uno', n: 'Uno, Dos, Tres', e: '🔟', k: 'new', bpm: 108, bar: 4, key: 0, by: 'Written for Dexter', q: 'Counting to ten in Spanish. "Cuenta otra vez" means "count again".',
      m: ['C4 D4 E4:2 G4:4', 'A4 A4 G4 G4 E4:4', 'F4 F4 E4 E4 D4 D4 G4:2', 'C5 A4 F4 D4 C4:4'],
      w: [['U-no, dos, tres,', 'cua-tro, cin-co, seis,', 'sie-te, o-cho, nue-ve, diez.', 'Cuen-ta o-tra vez!'], ['U-no, dos, tres,', 'cua-tro, cin-co, seis,', 'sie-te, o-cho, nue-ve, diez.', 'Cuen-ta o-tra vez!']] },
    { id: 'rocket', n: 'Rocket Ride', e: '🚀', k: 'new', bpm: 124, bar: 4, key: 0, by: 'Written for Dexter',
      m: ['G4 F4 E4 D4 C4 G4 C5:2', 'C4 D4 E4 F4 G4 E4 G4:2', 'A4 A4 G4 G4 F4 F4 E4:2', 'F4 E4 D4 E4 F4 D4 E4:2', 'C4 E4 G4 E4 A4 A4 G4:2', 'A4 G4 F4 E4 D4 D4 E4:2', 'C5 G4 E4 G4 A4 B4 C5:2'],
      w: [['Five, four, three, two, one, lift off!', 'Climb-ing up a-bove the trees,', 'past the clouds and past the blue,', 'space is black, and I can float.', 'Wave to all the peo-ple there,', 'Earth is just a lit-tle ball.', 'Off we go to see the stars!']] }
  ];
  var N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  window.SongTools = {
    midi: function (n) { return 12 * (+n[1] + 1) + N[n[0]]; },
    /* one line of the tune: [{m: midi or null, d: beats}, ...] */
    notes: function (s) { return s.split(' ').map(function (t) { var p = t.split(':'); return { m: p[0] === 'R' ? null : SongTools.midi(p[0]), d: p[1] ? +p[1] : 1 }; }); },
    /* one line of the words: [{t: the letters, end: 1 if a space comes after}, ...] */
    parts: function (s) { var o = []; s.split(' ').forEach(function (w) { var a = w.split('-'); a.forEach(function (p, i) { o.push({ t: p, end: i === a.length - 1 ? 1 : 0 }); }); }); return o; }
  };
})();
