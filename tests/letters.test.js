// Run: node tests/letters.test.js
// These are also the story's chapter rules, so if one fails, the story is wrong.
const assert = require('node:assert');
const { LETTERS, CHAPTERS, growsFrom } = require('../letters.js');
const { STORY } = require('../story.js');

const plus = (letter, ...dots) => [...LETTERS[letter], ...dots].sort().join();
const all = [...'abcdefghijklmnopqrstuvwxyz'];

assert.deepEqual(Object.keys(LETTERS), all);
assert.deepEqual(Object.values(CHAPTERS).flat(), all);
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

console.log('letters: ok');
