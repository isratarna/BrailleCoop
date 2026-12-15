'use strict';
// Character art for the UI mocks: soft flat shapes with a few darker contour lines, no black outline.
// Every character fits a 200 x 200 box.
const mirror = art => art + `<g transform="matrix(-1 0 0 1 200 0)">${art}</g>`;
const line = (d, color = 'var(--line)', w = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;

// Faces: small features, set wide apart
const open = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="var(--eye)"/><circle cx="${x + 1.5}" cy="${y - 2.5}" r="2" fill="#fff"/>`;
const happy = (x, y) => line(`M${x - 9} ${y + 3}q9-13 18 0`, 'var(--eye)', 4);
const asleep = (x, y) => line(`M${x - 9} ${y - 1}q9 9 18 0`, 'var(--eye)', 4);
const bill = y => fill(`M87 ${y}Q94 ${y - 9} 100 ${y - 9}T113 ${y}Q106 ${y + 13} 100 ${y + 13}T87 ${y}Z`, 'var(--orange)') + line(`M88 ${y}q12 7 24 0`, '#c9641c', 2.5);
const face = (y, eye, extra = '') => eye(70, y) + eye(130, y) +
  [57, 143].map(x => `<ellipse cx="${x}" cy="${y + 14}" rx="10" ry="6" fill="var(--blush)"/>`).join('') + extra + bill(y + 9);

// Eggs: one soft colour, with a faint pattern in almost the same colour
const EGG = 'M100 14C140 14 170 70 170 114 170 158 142 186 100 186S30 158 30 114C30 70 60 14 100 14Z';
const SHELL = 'M26 112L47 131 71 113 98 143 123 119 147 134 174 110C180 158 148 192 100 192S20 158 26 112Z';
const CAP = 'M36 72C44 30 72 8 100 8S156 30 164 72L141 57 123 77 99 58 77 74 59 57Z';
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
  Object.entries({ egg: EGG, shell: SHELL, cap: CAP }).map(([id, d]) => `<clipPath id="in-${id}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`;

const dots = (color, ...list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
const daisy = (petals, heart, ...list) => list.map(([x, y]) => `<g transform="translate(${x} ${y})">` +
  [0, 72, 144, 216, 288].map(a => `<circle cy="-7" r="5.5" transform="rotate(${a})" fill="${petals}"/>`).join('') + `<circle r="4.5" fill="${heart}"/></g>`).join('');
const wave = (color, y) => line(`M6 ${y}q12-13 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0`, color, 6);
// ends = shown on the cap and the bottom shell; middle = only on a whole egg
const PAINT = {
  white: { fill: '#fffaf0', rim: '#e6cfa8', ends: dots('#fbeacb', [54, 154, 7], [88, 170, 9], [124, 152, 7], [152, 164, 8], [70, 44, 7], [104, 28, 6], [136, 48, 8]), middle: dots('#fbeacb', [54, 96, 8], [102, 78, 7], [94, 122, 8], [144, 104, 8]) },
  coral: { fill: '#ffa285', rim: '#e08363', ends: daisy('#ffb7a0', '#ffc9b6', [56, 156], [94, 172], [128, 154], [158, 148], [66, 44], [102, 30], [138, 46]), middle: daisy('#ffb7a0', '#ffc9b6', [58, 98], [104, 84], [88, 126], [146, 102]) },
  teal: { fill: '#7cccd2', rim: '#4fa4ab', ends: dots('#95d8dd', [50, 150, 5], [76, 150, 5], [102, 156, 5], [128, 150, 5], [154, 150, 5], [72, 44, 5], [102, 30, 5], [132, 44, 5]) + wave('#95d8dd', 172), middle: dots('#95d8dd', [52, 112, 5], [84, 112, 5], [116, 112, 5], [148, 112, 5]) + wave('#95d8dd', 84) },
};
const painted = (d, id, p, art) => `<path d="${d}" fill="${p.fill}" stroke="${p.fill}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#in-${id})">${art}</g>`;
const egg = p => painted(EGG, 'egg', p, p.ends + p.middle);
const shell = p => painted(SHELL, 'shell', p, p.ends);
const rim = p => fill('M26 112Q100 96 174 110L156 146H44Z', p.rim);

// Chicks
const tuft = fill('M80 42C70 39 67 30 74 28 79 27 84 30 87 33 79 23 79 9 90 9 100 10 106 22 108 32 108 23 114 18 119 22 125 28 123 37 121 43Z', 'var(--chick)') +
  line('M78 35q5 1 8 4M94 18q6 7 7 17M114 28q2 5 1 9');
const chickBody = fill('M100 34C137 34 156 60 160 90 165 122 160 178 100 178S35 122 40 90C44 60 63 34 100 34Z', 'var(--chick)');
const wingsUp = mirror(fill('M58 94C48 80 41 64 32 53 25 45 13 49 15 61 16 67 18 72 20 76 12 71 3 77 6 87 8 93 11 98 15 102 7 100 1 106 5 114 14 130 34 140 58 142Z', 'var(--chick)') +
  line('M20 76C25 85 31 92 38 97M15 102C21 110 28 115 36 118'));
const wingsDown = mirror(fill('M46 100C28 110 18 130 22 146 24 154 32 154 36 148 37 157 47 157 49 148 56 146 60 130 56 112Z', 'var(--chick)') + line('M47 102C29 112 18 130 22 146 24 154 32 154 36 148 37 157 47 157 49 148M36 148q2-6 3-12'));
const sides = line('M42 96C39 110 39 122 42 134M158 96C161 110 161 122 158 134');
const fluff = line('M122 140l4 6M130 136l2 7M72 148l-4 5', 'var(--line)', 2.5);
const feet = (color, y = 0) => mirror(line(`M80 ${172 + y}v16M69 ${191 + y}l11-5 11 5`, color, 5));
const hatched = (p, eye = happy) => rim(p) + wingsUp + tuft + chickBody + sides + face(84, eye) + shell(p);
const peeking = p => rim(p) + mirror(fill('M52 100C38 88 20 84 15 94 10 110 24 130 48 136Z', 'var(--chick)') + line('M50 102Q43 112 45 124')) + chickBody + face(90, open) + shell(p) +
  `<g transform="rotate(-5 100 40)">${painted(CAP, 'cap', p, p.ends)}</g>`;

// Grown-ups: the chicks' own shape, bigger and rounder, so they look like one family.
const DOME = 'M100 36C141 36 161 70 166 108 172 154 148 180 100 180S28 154 34 108C39 70 59 36 100 36Z';
const comb = fill('M66 48C56 38 60 22 73 24 74 8 96 2 102 16 112 4 130 12 126 28 139 28 141 42 132 50Z', 'var(--red)');
const bigWings = (color, edge) => mirror(fill('M40 102C18 112 6 136 11 154 14 163 23 163 27 156 29 166 41 166 44 156 53 155 60 132 54 112Z', color) +
  line('M41 103C19 113 6 136 11 154 14 163 23 163 27 156 29 166 41 166 44 156M27 156q2-7 4-14', edge));
const wattle = y => fill(`M100 ${y}C89 ${y + 8} 89 ${y + 23} 100 ${y + 23}S111 ${y + 8} 100 ${y}Z`, 'var(--red)');
const bib = color => line('M80 142q5 8 10 0M110 142q5 8 10 0M95 157q5 8 10 0', color);
const hen = eye => comb + fill(DOME, 'var(--hen)') + bib('var(--hen-line)') + bigWings('var(--hen)', 'var(--hen-line)') + face(82, eye, wattle(94));
const tail = [[-80, '#3f9aa3'], [-56, '#7cccd2'], [-32, 'var(--chick)'], [-8, '#3f9aa3']].map(([a, c]) =>
  `<path transform="translate(136 134) rotate(${a})" fill="${c}" d="M0 0C20-24 64-30 66 0S20 24 0 0Z"/>`).join('');

// Mother Hen from the side, for the logo.
const henSide = fill('M52 50C43 40 48 27 59 29 60 13 81 9 86 22 96 13 112 22 108 36 112 44 110 50 106 54Z', 'var(--red)') +
  fill('M43 98C34 106 34 121 43 121S51 106 43 98Z', 'var(--red)') + fill('M42 72Q22 74 16 86 28 96 48 94Z', 'var(--orange)') + line('M17 86q14 1 22-1', '#c9641c', 2.5) +
  fill('M36 82C36 52 57 34 81 34S119 51 122 73C124 89 136 92 147 84 159 75 161 59 174 56 190 53 197 73 195 96 190 148 156 182 106 182 60 182 33 156 33 122 33 106 36 96 36 82Z', 'var(--hen)') +
  line('M94 122C91 138 98 150 110 152 115 160 125 159 130 151 137 154 146 150 148 141 157 142 163 136 164 126', 'var(--hen-line)', 4) +
  open(66, 80) + '<ellipse cx="80" cy="97" rx="11" ry="7" fill="var(--blush)"/>';

const at = (art, x, y, size, turn = 0) => `<g transform="translate(${x} ${y}) scale(${size / 200}) rotate(${turn} 100 100)">${art}</g>`;

const ART = {
  'egg-white': egg(PAINT.white), 'egg-coral': egg(PAINT.coral), 'egg-teal': egg(PAINT.teal),
  'peek-white': peeking(PAINT.white), 'peek-coral': peeking(PAINT.coral), 'peek-teal': peeking(PAINT.teal),
  'hatch-white': hatched(PAINT.white), 'hatch-coral': hatched(PAINT.coral, open), 'hatch-teal': hatched(PAINT.teal, open),
  chick: feet('var(--orange)') + tuft + chickBody + fluff + wingsDown + face(84, open),
  'chick-nest': tuft + chickBody + wingsDown + face(84, open),
  cheer: feet('var(--orange)') + wingsUp + tuft + chickBody + sides + fluff + face(84, happy),
  sleeping: tuft + chickBody + wingsDown + face(86, asleep),
  hen: feet('var(--orange)', 4) + hen(open),
  'hen-nest': hen(open),
  'hen-asleep': hen(asleep),
  'hen-side': `<g transform="translate(10 6)">${feet('var(--orange)')}</g>` + henSide,
  rooster: tail + feet('#e08a2e', 4) + `<g transform="translate(-15 -12) scale(1.15)">${comb}</g>` + fill(DOME, 'var(--rooster)') +
    fill('M100 36C141 36 160 70 165 103 160 121 146 123 138 111 130 131 110 131 100 115 90 131 70 131 62 111 54 123 40 121 35 103 40 70 59 36 100 36Z', 'var(--chick)') +
    bib('#cf5a38') + bigWings('var(--rooster)', '#c2502f') + face(80, open, wattle(92)),
  nest: fill('M12 144q88 20 176 0c6 32-30 50-88 50s-94-18-88-50z', 'var(--straw)') + line('M28 162l22 8M62 176l20-10M98 170l18 10M130 178l20-12M156 166l18-8', '#c48a35', 4),
  flower: at(daisy('#fff', 'var(--yellow)', [0, 0]), 100, 100, 1500),
};

const svg = (name, extra = '') => `<svg class="art ${extra}" viewBox="0 0 200 200" aria-hidden="true">${ART[name]}</svg>`;
const put = (name, x, y, size, turn) => at(ART[name], x, y, size, turn);
