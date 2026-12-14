'use strict';
// Every picture in the app, as SVG text: soft flat shapes with a few darker contour lines.
// Characters fit a 200 x 200 box. The colours are the variables at the top of style.css.
const Art = (() => {
  const mirror = art => art + `<g transform="matrix(-1 0 0 1 200 0)">${art}</g>`;
  const line = (d, color = 'var(--line)', w = 3) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;

  // ---------- Faces: small features, set wide apart ----------

  const open = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="var(--ink)"/><circle cx="${x + 1.5}" cy="${y - 2.5}" r="2" fill="#fff"/>`;
  const happy = (x, y) => line(`M${x - 9} ${y + 3}q9-13 18 0`, 'var(--ink)', 4);
  const asleep = (x, y) => line(`M${x - 9} ${y - 1}q9 9 18 0`, 'var(--ink)', 4);
  const bill = y => fill(`M87 ${y}Q94 ${y - 9} 100 ${y - 9}T113 ${y}Q106 ${y + 13} 100 ${y + 13}T87 ${y}Z`, 'var(--orange)') + line(`M88 ${y}q12 7 24 0`, '#c9641c', 2.5);
  const eyes = (y, eye) => eye(70, y) + eye(130, y);
  const cheeks = y => [57, 143].map(x => `<ellipse cx="${x}" cy="${y + 14}" rx="10" ry="6" fill="var(--blush)"/>`).join('');
  const face = (y, eye, extra = '') => eyes(y, eye) + cheeks(y) + extra + bill(y + 9);

  // ---------- Eggs: one soft colour, with a faint pattern in almost the same colour ----------

  const EGG = 'M100 14C140 14 170 70 170 114 170 158 142 186 100 186S30 158 30 114C30 70 60 14 100 14Z';
  const SHELL = 'M26 112L47 131 71 113 98 143 123 119 147 134 174 110C180 158 148 192 100 192S20 158 26 112Z';
  const CAP = 'M36 72C44 30 72 8 100 8S156 30 164 72L141 57 123 77 99 58 77 74 59 57Z';
  // The page adds this once; the patterns are cut to shape by it.
  const CLIPS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
    Object.entries({ egg: EGG, shell: SHELL, cap: CAP }).map(([id, d]) => `<clipPath id="in-${id}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`;

  const dots = (color, ...list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
  const daisy = (petals, heart, ...list) => list.map(([x, y]) => `<g transform="translate(${x} ${y})">` +
    [0, 72, 144, 216, 288].map(a => `<circle cy="-7" r="5.5" transform="rotate(${a})" fill="${petals}"/>`).join('') + `<circle r="4.5" fill="${heart}"/></g>`).join('');
  const wave = (color, y) => line(`M6 ${y}q12-13 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0`, color, 6);
  // ends: on the cap and the bottom shell. middle: only on a whole egg.
  const PAINT = {
    white: { fill: '#fffaf0', rim: '#e6cfa8', ends: dots('#fbeacb', [54, 154, 7], [88, 170, 9], [124, 152, 7], [152, 164, 8], [70, 44, 7], [104, 28, 6], [136, 48, 8]), middle: dots('#fbeacb', [54, 96, 8], [102, 78, 7], [94, 122, 8], [144, 104, 8]) },
    coral: { fill: '#ffa285', rim: '#e08363', ends: daisy('#ffb7a0', '#ffc9b6', [56, 156], [94, 172], [128, 154], [158, 148], [66, 44], [102, 30], [138, 46]), middle: daisy('#ffb7a0', '#ffc9b6', [58, 98], [104, 84], [88, 126], [146, 102]) },
    teal: { fill: '#7cccd2', rim: '#4fa4ab', ends: dots('#95d8dd', [50, 150, 5], [76, 150, 5], [102, 156, 5], [128, 150, 5], [154, 150, 5], [72, 44, 5], [102, 30, 5], [132, 44, 5]) + wave('#95d8dd', 172), middle: '' },
  };
  const painted = (d, id, p, pattern) => `<path d="${d}" fill="${p.fill}" stroke="${p.fill}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#in-${id})">${pattern}</g>`;
  const egg = p => painted(EGG, 'egg', p, p.ends + p.middle);
  const shell = p => painted(SHELL, 'shell', p, p.ends);
  const cap = p => `<g transform="rotate(-5 100 40)">${painted(CAP, 'cap', p, p.ends)}</g>`;
  const rim = p => fill('M26 112Q100 96 174 110L156 146H44Z', p.rim);

  // ---------- Chicks ----------

  const tuft = fill('M80 42C70 39 67 30 74 28 79 27 84 30 87 33 79 23 79 9 90 9 100 10 106 22 108 32 108 23 114 18 119 22 125 28 123 37 121 43Z', 'var(--chick)') +
    line('M78 35q5 1 8 4M94 18q6 7 7 17M114 28q2 5 1 9');
  const body = fill('M100 34C137 34 156 60 160 90 165 122 160 178 100 178S35 122 40 90C44 60 63 34 100 34Z', 'var(--chick)');
  const wingsUp = mirror(fill('M58 94C48 80 41 64 32 53 25 45 13 49 15 61 16 67 18 72 20 76 12 71 3 77 6 87 8 93 11 98 15 102 7 100 1 106 5 114 14 130 34 140 58 142Z', 'var(--chick)') +
    line('M20 76C25 85 31 92 38 97M15 102C21 110 28 115 36 118'));
  const wingsDown = mirror(fill('M46 100C28 110 18 130 22 146 24 154 32 154 36 148 37 157 47 157 49 148 56 146 60 130 56 112Z', 'var(--chick)') + line('M47 102C29 112 18 130 22 146 24 154 32 154 36 148 37 157 47 157 49 148M36 148q2-6 3-12'));
  const wingsTucked = mirror(fill('M52 100C38 88 20 84 15 94 10 110 24 130 48 136Z', 'var(--chick)'));
  const sides = line('M42 96C39 110 39 122 42 134M158 96C161 110 161 122 158 134');
  const fluff = line('M122 140l4 6M130 136l2 7M72 148l-4 5', 'var(--line)', 2.5);
  const feet = (color, y = 0) => mirror(line(`M80 ${172 + y}v16M69 ${191 + y}l11-5 11 5`, color, 5));
  const hatched = (p, eye) => rim(p) + wingsUp + tuft + body + sides + face(84, eye) + shell(p);
  const peeking = p => rim(p) + wingsTucked + body + face(90, open) + shell(p) + cap(p);
  // In a cup: a whole egg until the Farmer says Yes. Then .hatched in style.css cracks it open.
  const inCup = p => `<g class="before">${egg(p)}</g><g class="after">${hatched(p, happy)}<g class="cap">${cap(p)}</g></g>`;

  // ---------- Mother Hen and the Rooster: the chicks' shape, bigger and rounder ----------

  const DOME = 'M100 36C141 36 161 70 166 108 172 154 148 180 100 180S28 154 34 108C39 70 59 36 100 36Z';
  const comb = fill('M66 48C56 38 60 22 73 24 74 8 96 2 102 16 112 4 130 12 126 28 139 28 141 42 132 50Z', 'var(--red)');
  const bigWings = (color, edge) => mirror(fill('M40 102C18 112 6 136 11 154 14 163 23 163 27 156 29 166 41 166 44 156 53 155 60 132 54 112Z', color) +
    line('M41 103C19 113 6 136 11 154 14 163 23 163 27 156 29 166 41 166 44 156M27 156q2-7 4-14', edge));
  const wattle = y => fill(`M100 ${y}C89 ${y + 8} 89 ${y + 23} 100 ${y + 23}S111 ${y + 8} 100 ${y}Z`, 'var(--red)');
  const bib = color => line('M80 142q5 8 10 0M110 142q5 8 10 0M95 157q5 8 10 0', color);
  const hen = eye => comb + fill(DOME, '#fff') + bib('var(--hen-line)') + bigWings('#fff', 'var(--hen-line)') + face(82, eye, wattle(94));
  const tail = [[-80, '#3f9aa3'], [-56, '#7cccd2'], [-32, 'var(--chick)'], [-8, '#3f9aa3']].map(([a, c]) =>
    `<path transform="translate(136 134) rotate(${a})" fill="${c}" d="M0 0C20-24 64-30 66 0S20 24 0 0Z"/>`).join('');
  const rooster = tail + feet('#e08a2e', 4) + `<g transform="translate(-15 -12) scale(1.15)">${comb}</g>` + fill(DOME, 'var(--rooster)') +
    fill('M100 36C141 36 160 70 165 103 160 121 146 123 138 111 130 131 110 131 100 115 90 131 70 131 62 111 54 123 40 121 35 103 40 70 59 36 100 36Z', 'var(--chick)') +
    bib('#cf5a38') + bigWings('var(--rooster)', '#c2502f') + face(80, open, wattle(92));
  const nest = fill('M12 144q88 20 176 0c6 32-30 50-88 50s-94-18-88-50z', 'var(--straw)') + line('M28 162l22 8M62 176l20-10M98 170l18 10M130 178l20-12M156 166l18-8', '#c48a35', 4);

  const CHARACTERS = {
    'egg-white': egg(PAINT.white), 'egg-coral': egg(PAINT.coral), 'egg-teal': egg(PAINT.teal),
    'peek-white': peeking(PAINT.white), 'peek-teal': peeking(PAINT.teal),
    'cup-white': inCup(PAINT.white), 'cup-coral': inCup(PAINT.coral), 'cup-teal': inCup(PAINT.teal),
    'hatch-white': hatched(PAINT.white, happy), 'hatch-coral': hatched(PAINT.coral, open), 'hatch-teal': hatched(PAINT.teal, open),
    chick: feet('var(--orange)') + tuft + body + fluff + wingsDown + face(84, open),
    'chick-nest': tuft + body + wingsDown + face(84, open),
    cheer: feet('var(--orange)') + wingsUp + tuft + body + sides + fluff + face(84, happy),
    sleeping: tuft + body + wingsDown + face(86, asleep),
    hen: feet('var(--orange)', 4) + hen(open), 'hen-nest': hen(open), 'hen-asleep': hen(asleep), rooster, nest,
  };
  const put = (name, x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 200})">${CHARACTERS[name]}</g>`;

  // ---------- Scenes. They are drawn far past their box, so any screen shape is filled. ----------

  const wide = (y, h, color) => `<rect x="-1000" y="${y}" width="2400" height="${h}" fill="${color}"/>`;
  const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${daisy('#fff', 'var(--yellow)', [0, 0])}</g>`;
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="22" cy="26" r="18"/><circle cx="48" cy="18" r="24"/><circle cx="76" cy="27" r="17"/><rect x="5" y="25" width="88" height="19" rx="9.5"/></g>`;
  const fence = (y, h) => `<g fill="#fff">${wide(y + 24, 11, '#fff')}${wide(y + 54, 11, '#fff')}` +
    Array.from({ length: 60 }, (_, i) => `<path d="M${i * 39 - 967} ${y + 10}l12-12 12 12v${h}h-24z"/>`).join('') + '</g>';
  const sign = (title, letters, y = 40) => `<rect x="85" y="${y}" width="220" height="82" rx="24" fill="#fff"/><g fill="var(--ink)" text-anchor="middle">` +
    `<text x="195" y="${y + 39}" class="sign">${title}</text><text x="195" y="${y + 65}" font-size="19" font-weight="600">letters ${letters}</text></g>`;
  const barn = (x, y, s, inside) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 110L34 38 100 0 166 38 200 110V240H0Z" fill="#c9544a"/>` +
    `<path d="M-8 112L28 34 100-8 172 34 208 112" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>${inside}</g>`;
  const nook = (x, y, bird) => `<path d="M${x} ${y + 88}V${y + 46}a52 46 0 0 1 104 0v42z" fill="#85503a"/>${bird ? put(bird, x + 6, y + 4, 92) : ''}` +
    fill(`M${x} ${y + 82}q13-9 26 0t26 0 26 0 26 0v8q0 8-8 8h-88q-8 0-8-8z`, 'var(--straw)');

  const SCENES = { // name: [viewBox, how it sits in its space, picture]
    welcome: ['0 250 390 345', 'xMidYMax meet', put('hen-nest', 67, 267, 256) + '<ellipse cx="195" cy="3450" rx="1200" ry="3012" fill="#fff"/>' +
      put('hatch-coral', 22, 462, 122) + put('cheer', 138, 476, 114) + put('hatch-teal', 246, 462, 122)],

    henhouse: ['0 0 390 450', 'xMidYMax meet', wide(-900, 2000, 'var(--yellow)') +
      fill('M195-42L1195 426V-900H-805V426Z', '#ffc526') + fill('M195 0L1195 468V426L195-42-805 426V468Z', 'var(--coral)') +
      '<rect x="66" y="138" width="258" height="400" rx="30" fill="var(--coral)"/>' +
      nook(82, 154, 'peek-white') + nook(204, 154, 'chick-nest') + nook(82, 262, 'chick-nest') + nook(204, 262, 'peek-teal') + nook(82, 370) + nook(204, 370) +
      put('egg-teal', 1, 362, 64) + put('egg-white', 326, 362, 64) + sign('The Henhouse', 'a to j')],
    barn: ['0 0 390 450', 'xMidYMax meet', wide(-900, 2000, 'var(--yellow)') + cloud(6, 150, .8) + cloud(306, 176, .8) +
      barn(45, 108, 1.5, '<circle cx="100" cy="62" r="25" fill="#fff"/><circle cx="100" cy="62" r="19" fill="#6b3a2a"/>') + put('peek-white', 168, 172, 54) +
      '<path d="M126 480V288H264V480Z" fill="#6b3a2a" stroke="#fff" stroke-width="10"/>' +
      '<path d="M50 288h70v180h-70zM270 288h70v180h-70zM50 288l70 136M120 288L50 424M270 288l70 136M340 288l-70 136" fill="#b5443a" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>' +
      '<rect x="282" y="366" width="100" height="90" rx="16" fill="var(--straw)"/>' + line('M298 388h26M338 388h28M306 404h40', '#c48a35', 4) + put('chick', 290, 284, 88) +
      put('hen-nest', 6, 232, 176) + put('nest', -2, 240, 192) + sign('The Barn', 'k to t', 26)],
    yard: ['0 0 390 450', 'xMidYMax meet', wide(-900, 2000, '#a9e0e4') + '<circle cx="66" cy="172" r="44" fill="var(--yellow)"/>' + cloud(276, 138) + cloud(120, 176, .7) +
      '<ellipse cx="195" cy="540" rx="1100" ry="240" fill="#79bb80"/><circle cx="90" cy="520" r="250" fill="#8fcb91"/>' + fence(286, 86) + wide(366, 500, '#5aa174') +
      put('chick', 18, 318, 92) + put('cheer', 100, 326, 88) + put('rooster', 194, 224, 190) + flower(19, 407, 1.65) + flower(198, 408, 1.5) + flower(372, 408, 1.8) + sign('The Yard', 'u to z')],

    'henhouse-card': ['0 0 350 172', 'xMaxYMax meet', '<circle cx="290" cy="196" r="110" fill="#ffc526"/><path d="M214 80h120v66h-120z" fill="#fff"/>' +
      fill('M198 86L274 30 350 86Z', 'var(--coral)') + '<path d="M228 144v28M320 144v28" stroke="#b8704a" stroke-width="10"/><path d="M250 146V118a24 24 0 0 1 48 0v28z" fill="#85503a"/>' +
      put('chick', 248, 94, 52) + put('peek-white', 150, 106, 60)],
    'barn-card': ['0 0 350 172', 'xMaxYMax meet', wide(152, 20, '#a33a30') + barn(212, 34, .6, '<path d="M62 240V140h76v100z" fill="#6b3a2a" stroke="#fff" stroke-width="10"/>') + put('hen', 126, 62, 104)],
    'yard-card': ['0 0 350 172', 'xMaxYMax meet', '<circle cx="316" cy="34" r="24" fill="var(--yellow)"/><ellipse cx="195" cy="250" rx="900" ry="135" fill="#8fcb91"/>' + fence(98, 60) + wide(152, 20, '#5aa174') + put('rooster', 208, 44, 120)],

    bedtime: ['0 30 390 350', 'xMidYMid meet', '<circle cx="306" cy="92" r="46" fill="var(--yellow)"/><circle cx="284" cy="80" r="40" fill="var(--night)"/>' +
      dots('#ffe58f', [50, 70, 6], [120, 120, 4], [196, 60, 6], [64, 168, 4], [346, 186, 6], [240, 150, 4]) +
      put('sleeping', 28, 246, 118) + put('sleeping', 246, 246, 118) + put('hen-asleep', 88, 158, 214) + `<g transform="translate(9 180) scale(1.86 1)">${nest}</g>`],

    hay: ['0 0 192 84', 'xMidYMax slice', fill('M-192 46q16-12 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0V90H-192z', 'var(--straw)')],
    grass: ['0 0 192 84', 'xMidYMax slice', fill('M0 52Q96 14 192 52V86H0Z', '#79bb80') + flower(17, 61, 1.65) + flower(174, 62, 1.5)],
  };

  function picture(name, className = 'art') {
    const [box, fit, art] = SCENES[name] ?? ['0 0 200 200', 'xMidYMid meet', CHARACTERS[name]];
    return `<svg class="${className}" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true">${art}</svg>`;
  }

  // What sits in a full cup: always Mother Hen in 3 and the Rooster in 6, as in the story.
  function cup(n, chapter) {
    const colour = n % 2 ? 'white' : chapter === 'henhouse' ? 'teal' : 'coral'; // stands out from the cup; it means nothing
    const bird = n === 3 ? 'hen-nest' : n === 6 ? 'rooster' : `cup-${colour}`;
    return picture(chapter === 'yard' ? 'grass' : 'hay', 'ground') + picture(bird, 'bird');
  }

  return { CLIPS, picture, cup };
})();
