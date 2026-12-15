'use strict';
// Every sign the chicks can make. Dots (the story's cups) are numbered
// 1-2-3 down the left column and 4-5-6 down the right column.
const dotTable = text => Object.fromEntries(text.split(' ').map(entry => {
  const [, sign, dots] = entry.match(/^(\D+)(\d+)$/);
  return [sign, [...dots].map(Number)];
}));

// Braille letters a–z, uncontracted.
const LETTERS = dotTable('a1 b12 c14 d145 e15 f124 g1245 h125 i24 j245 ' +
  'k13 l123 m134 n1345 o135 p1234 q12345 r1235 s234 t2345 ' +
  'u136 v1236 w2456 x1346 y13456 z1356');

// The UEB contractions that are a letter plus cup 6, as w is j plus cup 6: a to i, then p to t.
const CONTRACTIONS = dotTable('ch16 gh126 sh146 th1456 wh156 ed1246 er12456 ou1256 ow246 ' +
  'and12346 for123456 of12356 the2346 with23456');

// A number is the number sign and then a letter from a to j.
const NUMBER_SIGN = [3, 4, 5, 6];
const NUMBERS = Object.fromEntries([...'1234567890'].map((n, i) => [n, LETTERS['abcdefghij'[i]]]));

// Bangla vowels, the same in Bangladesh and India. ঋ is missing because it takes two cells.
const BANGLA = dotTable('অ1 আ345 ই24 ঈ35 উ136 ঊ1256 এ15 ঐ34 ও135 ঔ246');

const KINDS = { letter: LETTERS, number: NUMBERS, contraction: CONTRACTIONS, bangla: BANGLA };
const SIGNS = Object.assign({}, ...Object.values(KINDS));
const kindOf = sign => Object.keys(KINDS).find(kind => sign in KINDS[kind]);

const CHAPTERS = {
  henhouse: [...'abcdefghij'],
  barn: [...'klmnopqrst'],
  yard: [...'uvwxyz'],
  numbers: [...'1234567890'],
  shortcuts: Object.keys(CONTRACTIONS),
  bangla: Object.keys(BANGLA),
};

// Words to spell. The place "words" has no signs of its own.
const WORDS = ['egg', 'bed', 'bag', 'cab', 'dad', 'bee', 'big', 'dig', 'hid', 'head', 'hide', 'cage',
  'hen', 'nest', 'milk', 'corn', 'barn', 'farm', 'yard', 'wing'];
const PLACES = [...Object.keys(CHAPTERS), 'words'];

// The letter a new sign grows from, and the cup that is added: k is a plus cup 3, u is k plus cup 6,
// ch is a plus cup 6. Henhouse letters, numbers and Bangla vowels have no base.
function growsFrom(sign) {
  const dots = LETTERS[sign] ?? CONTRACTIONS[sign];
  const cup = dots && [6, 3].find(n => dots.includes(n));
  if (!cup) return null;
  const rest = dots.filter(n => n !== cup).join();
  return { base: Object.keys(LETTERS).find(l => LETTERS[l].join() === rest), cup };
}

// The sign of the same kind that this one becomes when the carton is flipped left to right, or null.
// Children mix these up: d and f, e and i, h and j, r and w.
function twinOf(sign) {
  const table = KINDS[kindOf(sign)];
  const flipped = SIGNS[sign].map(n => (n > 3 ? n - 3 : n + 3)).sort().join();
  return Object.keys(table).find(other => other !== sign && table[other].join() === flipped) ?? null;
}

if (typeof module === 'object') {
  module.exports = { LETTERS, CONTRACTIONS, NUMBERS, NUMBER_SIGN, BANGLA, SIGNS, CHAPTERS, WORDS, PLACES, kindOf, growsFrom, twinOf };
}
