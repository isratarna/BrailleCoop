// Run: node tests/letters.test.js
// These are also the story's chapter rules, so if one fails, the story is wrong.
const assert = require('node:assert');
const { LETTERS, CONTRACTIONS, NUMBERS, BANGLA, SIGNS, CHAPTERS, WORDS, kindOf, growsFrom, twinOf } = require('../letters.js');
const { STORY, BANGLA_STORY, VOICES } = require('../story.js');

const plus = (letter, ...dots) => [...LETTERS[letter], ...dots].sort().join();
const all = [...'abcdefghijklmnopqrstuvwxyz'];

assert.deepEqual(Object.keys(LETTERS), all);
assert.deepEqual([...CHAPTERS.henhouse, ...CHAPTERS.barn, ...CHAPTERS.yard], all);
assert.equal(new Set(Object.values(LETTERS).map(String)).size, 26, 'patterns are unique');

for (const l of 'abcdefghij') assert(LETTERS[l].every(d => [1, 2, 4, 5].includes(d)), `${l} is in the Henhouse`);
[...'klmnopqrst'].forEach((l, i) => assert.equal(LETTERS[l].join(), plus('abcdefghij'[i], 3), `${l} is in the Barn`));
[...'uvxyz'].forEach((l, i) => {
  assert.equal(LETTERS[l].join(), plus('abcde'[i], 3, 6), `${l} is in the Yard`);
  assert.equal(LETTERS[l].join(), plus('klmno'[i], 6), `${l} grows from the Barn`);
});
assert.equal(LETTERS.w.join(), plus('j', 6), 'w is the late chick');

const pairs = { k: 'a', l: 'b', m: 'c', n: 'd', o: 'e', p: 'f', q: 'g', r: 'h', s: 'i', t: 'j', u: 'k', v: 'l', w: 'j', x: 'm', y: 'n', z: 'o' };
for (const l of all) assert.equal(growsFrom(l)?.base, pairs[l], `${l} grows from ${pairs[l]}`);
assert.equal(growsFrom('k').cup, 3);
assert.equal(growsFrom('u').cup, 6);

assert.equal(STORY.tell('g', LETTERS.g)[1], 'This is the letter G. Chicks in cups 1, 2, 4 and 5.');
assert.equal(STORY.tell('a', LETTERS.a)[1], 'This is the letter A. A chick in cup 1.');

// The Rooster's Shortcuts: a letter plus cup 6, like w
[...'abcdefghi', ...'pqrst'].forEach((l, i) => {
  const sign = Object.keys(CONTRACTIONS)[i];
  assert.equal(CONTRACTIONS[sign].join(), plus(l, 6), `${sign} is ${l} plus cup 6`);
  assert.deepEqual(growsFrom(sign), { base: l, cup: 6 });
});

// Every kind of sign
assert.equal(Object.keys(SIGNS).length, 26 + 14 + 10 + 10, 'no two kinds share a name');
assert.deepEqual(Object.values(CHAPTERS).flat().sort(), Object.keys(SIGNS).sort(), 'every sign has a place');
for (const table of [CONTRACTIONS, NUMBERS, BANGLA]) assert.equal(new Set(Object.values(table).map(String)).size, Object.keys(table).length);
assert.deepEqual([NUMBERS[1], NUMBERS[5], NUMBERS[0]], [LETTERS.a, LETTERS.e, LETTERS.j]);
for (const sign of [...Object.keys(NUMBERS), ...Object.keys(BANGLA)]) assert.equal(growsFrom(sign), null, `${sign} has no base`);
assert.deepEqual(['a', '5', 'the', 'আ'].map(kindOf), ['letter', 'number', 'contraction', 'bangla']);
for (const word of WORDS) assert([...word].every(l => l in LETTERS), word);

// Mirror twins
const twins = table => Object.keys(table).filter(s => twinOf(s)).map(s => s + twinOf(s)).join(' ');
assert.equal(twins(LETTERS), 'df ei fd hj ie jh rw wr');
assert.equal(twins(BANGLA), 'ইএ এই ওঔ ঔও');
for (const sign in SIGNS) if (twinOf(sign)) assert.equal(twinOf(twinOf(sign)), sign);

// Every line can be said for every sign, in both languages
for (const story of [STORY, BANGLA_STORY]) for (const sign in SIGNS) {
  if (story === BANGLA_STORY && kindOf(sign) !== 'bangla') continue;
  const cups = SIGNS[sign];
  for (const [voice, words] of [story.ask(sign), story.yes(sign), story.tell(sign, cups), story.introduce(sign, cups), story.dots(cups), story.found(cups.length),
    story.hatch(cups.length), story.hiding(cups), story.make(sign), story.made(sign), story.makeMissing(cups.length), story.makeExtra(cups.length)]) {
    assert(VOICES[voice] && !/undefined|null|NaN/.test(words), `${sign}: ${words}`);
  }
}
assert.equal(new Set([0, 1, 2].map(turn => STORY.hatch(2, turn)[1])).size, 3, 'rounds end with different hatching lines');
assert.equal(STORY.hatch(1, 5)[1], 'Peep! One more chick on the farm!');
assert.equal(STORY.yes('the')[1], 'Yes! The sign for "the"!');
assert.equal(STORY.yes('5')[1], 'Yes! The number 5!');
assert.equal(STORY.wasLetter('0')[1], "Without the number sign, it's the letter J.");
assert.equal(STORY.hiding([4, 5])[1], 'Two chicks are still hiding. Feel the right side.');
assert.equal(STORY.link('ch', 'a', 6)[1], "The letter A, plus the Rooster. That's the sign for C H, as in chick!");
assert.equal(BANGLA_STORY.tell('আ', BANGLA.আ)[1], 'এটা স্বরে আ। ছানা আছে তিন, চার আর পাঁচ নম্বর ঘরে।');

console.log('letters: ok');
