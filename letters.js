'use strict';
// Braille letters a–z, uncontracted. Dots (the story's cups) are numbered
// 1-2-3 down the left column and 4-5-6 down the right column.
const LETTERS = Object.fromEntries(
  ('a1 b12 c14 d145 e15 f124 g1245 h125 i24 j245 ' +
   'k13 l123 m134 n1345 o135 p1234 q12345 r1235 s234 t2345 ' +
   'u136 v1236 w2456 x1346 y13456 z1356')
    .split(' ').map(s => [s[0], [...s.slice(1)].map(Number)]));

const CHAPTERS = {
  henhouse: [...'abcdefghij'],
  barn: [...'klmnopqrst'],
  yard: [...'uvwxyz'],
};

// The letter a new one grows from, and the cup that is added: k is a plus cup 3, u is k plus cup 6.
// Henhouse letters have no base.
function growsFrom(letter) {
  const dots = LETTERS[letter];
  const cup = [6, 3].find(n => dots.includes(n));
  if (!cup) return null;
  const rest = dots.filter(n => n !== cup).join();
  return { base: Object.keys(LETTERS).find(l => LETTERS[l].join() === rest), cup };
}

if (typeof module === 'object') module.exports = { LETTERS, CHAPTERS, growsFrom };
