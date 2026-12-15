'use strict';
// Character art for the UI mocks. Everything is built from circles, half circles and quarter circles,
// in five flat colours, with one thin black line. Every character fits a 200 x 200 box.
// Class "k" is the line; it stays the same thickness at every size.
const shape = (d, color = 'none') => `<path class="k" d="${d}" fill="${color}"/>`;
const ball = (x, y, r, color) => `<circle class="k" cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const mirror = art => art + `<g transform="matrix(-1 0 0 1 200 0)">${art}</g>`;
const at = (art, x, y, size, turn = 0) => `<g transform="translate(${x} ${y}) scale(${size / 200}) rotate(${turn} 100 100)">${art}</g>`;

const open = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="var(--ink)"/><circle cx="${x + 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
const happy = (x, y) => `<path d="M${x - 8} ${y + 3}a8 8 0 0 1 16 0" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
const asleep = (x, y) => `<path d="M${x - 8} ${y - 2}a8 8 0 0 0 16 0" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
const cheek = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--cheek)"/>`;
const feet = (a, b, top) => [a, b].map(x => shape(`M${x} ${top}V188M${x - 11} 195L${x} 188 ${x + 11} 195M${x} 188V197`)).join('');

// Eggs. The pattern is nearly the same colour as the shell.
const EGG = 'M100 12C142 12 168 72 168 116A68 70 0 0 1 32 116C32 72 58 12 100 12Z';
const SHELL = 'M26 118L44.5 134 63 118 81.5 134 100 119 118.5 134 137 118 155.5 134 174 118A74 74 0 0 1 26 118Z';
const CAP = 'M38 68A62 62 0 0 1 162 68L146.5 82 131 68 115.5 82 100 68 84.5 82 69 68 53.5 82Z';
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
  Object.entries({ egg: EGG, shell: SHELL, cap: CAP }).map(([id, d]) => `<clipPath id="in-${id}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`;
const PAINT = { white: ['#fff', '#f3eee3'], coral: ['var(--coral)', '#ff9361'], teal: ['var(--teal)', '#27c2ce'], yellow: ['var(--yellow)', '#ffdc45'] };
const SPOTS = [[58, 40], [100, 24], [142, 40], [78, 62], [122, 62], [58, 94], [100, 94], [142, 94], [40, 150], [78, 150], [122, 150], [160, 150], [58, 178], [100, 178], [142, 178], [78, 122], [122, 122]];
const painted = (d, id, [main, tone]) => `<path d="${d}" fill="${main}"/><g clip-path="url(#in-${id})" fill="${tone}">${
  SPOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>${shape(d)}`;

// Chicks: one circle, quarter-circle wings
const tuft = shape('M100 44V22M94 44Q92 32 82 28M106 44Q108 32 118 28');
const body = ball(100, 106, 63, 'var(--yellow)');
const face = (y, eye) => eye(76, y) + eye(124, y) + cheek(58, y + 15) + cheek(142, y + 15) + shape(`M88 ${y + 9}A12 10 0 0 1 112 ${y + 9}L100 ${y + 21}Z`, 'var(--coral)');
const wingsUp = mirror(shape('M44 114V76A38 38 0 0 0 6 114Z', 'var(--yellow)'));
const wingsDown = mirror(shape('M40 108A22 22 0 0 0 52 146Z', 'var(--yellow)'));
const chick = (eye, wings, legs) => (legs ? feet(82, 118, 166) : '') + wings + tuft + body + face(98, eye);
const peeking = p => mirror(shape('M42 122V94A30 30 0 0 0 12 122Z', 'var(--yellow)')) + body + face(93, open) + painted(SHELL, 'shell', p) +
  `<g transform="rotate(-5 100 40)">${painted(CAP, 'cap', p)}</g>`;
const hatched = (p, eye) => wingsUp + tuft + `<g transform="translate(0 -6)">${body}</g>` + face(82, eye) + painted(SHELL, 'shell', p);

// Grown-ups: an arch for the neck, a half circle for the body, a quarter circle for the tail
const scallop = shape('M38 104q7 10 14 0q7 10 14 0q7 10 14 0q7 10 14 0');
const headTop = ball(48, 45, 9, 'var(--red)') + ball(84, 45, 9, 'var(--red)') + ball(66, 37, 11, 'var(--red)');
const beak = ball(38, 88, 8, 'var(--red)') + shape('M42 57L16 69 42 80Z', 'var(--coral)');
const profile = eye => eye(60, 66) + cheek(76, 84);
const hen = (eye, legs) => (legs ? feet(92, 122, 168) : '') + headTop + beak +
  shape('M38 68A28 28 0 0 1 94 68V104H122A52 52 0 0 1 174 52V104A68 68 0 0 1 38 104Z', '#fff') + scallop + shape('M104 122H144A40 40 0 0 1 104 160Z') + profile(eye);
const rooster = legs => [[84, 'var(--teal)'], [62, 'var(--yellow)'], [40, 'var(--red)']].map(([r, c]) => shape(`M178 104V${104 - r}A${r} ${r} 0 0 0 ${178 - r} 104Z`, c)).join('') +
  (legs ? feet(92, 122, 168) : '') + ball(44, 42, 10, 'var(--red)') + ball(88, 42, 10, 'var(--red)') + ball(66, 30, 14, 'var(--red)') + beak +
  shape('M38 104A70 70 0 0 0 178 104Z', 'var(--coral)') + shape('M38 104V68A28 28 0 0 1 94 68V104q-7 10-14 0q-7 10-14 0q-7 10-14 0q-7 10-14 0Z', 'var(--yellow)') +
  shape('M106 122H146A40 40 0 0 1 106 160Z', '#fff') + profile(open);

const ART = {
  chick: chick(open, wingsDown, true), 'chick-nest': chick(open, wingsDown), cheer: chick(happy, wingsUp, true), sleeping: chick(asleep, wingsDown),
  hen: hen(open, true), 'hen-nest': hen(open), 'hen-asleep': hen(asleep), rooster: rooster(true),
  nest: shape('M14 146H186A86 46 0 0 1 14 146Z', 'var(--yellow)') + shape('M40 158l18 6M76 170l16-8M106 160l16 10M142 168l16-8'),
};
for (const [name, p] of Object.entries(PAINT)) {
  ART['egg-' + name] = painted(EGG, 'egg', p);
  ART['peek-' + name] = peeking(p);
  ART['hatch-' + name] = hatched(p, name === 'white' ? happy : open);
}

const svg = (name, extra = '') => `<svg class="art ${extra}" viewBox="0 0 200 200" aria-hidden="true">${ART[name]}</svg>`;
const put = (name, x, y, size, turn) => at(ART[name], x, y, size, turn);
