// Run: node tests/logic.test.js
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { CHAPTERS } = require('../letters.js');
const { knockOf, levelOf, lettersIn, planSession, cupAt, createTracker, heardIn, nextWords, teacherNote, nextPlace, signToMake } = require('../logic.js');

// Every cup knocks differently, by pitch and by rhythm
assert.equal(new Set([1, 2, 3, 4, 5, 6].map(n => JSON.stringify(knockOf(n)))).size, 6);
assert.deepEqual([knockOf(1), knockOf(6)], [{ hz: 900, twice: false }, { hz: 400, twice: true }]);

// Levels
assert.equal(levelOf(undefined), null);
assert.equal(levelOf({ yes: 0, streak: 0 }), 'Discovering');
assert.equal(levelOf({ yes: 5, streak: 2 }), 'Practicing');
assert.equal(levelOf({ yes: 3, streak: 3 }), 'Familiar');

// Session plans
const plan = (chapter, record) => planSession(CHAPTERS[chapter], record).sort().join('');
assert.equal(plan('henhouse', {}), 'abc', 'three new letters are six rounds');
const practised = Object.fromEntries([...'abcde'].map(l => [l, { yes: 1, streak: 1 }]));
assert.equal(plan('henhouse', practised), 'fgh', 'unseen letters come before practised ones');
assert.equal(plan('henhouse', { ...practised, b: { yes: 1, streak: 0 } }), 'bfg', 'a letter that needed help comes back next time');
assert.equal(plan('barn', {}), 'klm');
const met = Object.fromEntries([...'klm'].map(l => [l, { yes: 0, streak: 0 }]));
assert.equal(plan('barn', met), 'klmn', 'letters already met come back before new ones');
assert.equal(planSession([...'mina'], {}, 7).sort().join(''), 'aimn', 'a four-letter name fits in one session');

// Letters typed by the Farmer
for (const [typed, letters] of [['Mina', 'mina'], ['Anna', 'an'], ['c, d e', 'cde'], ['Zoë', 'zoe'], ['42', ''], ['মিনা', ''], ['', '']]) {
  assert.equal(lettersIn(typed).join(''), letters, typed);
}

// Cups
const centre = { 1: [25, 50], 2: [25, 150], 3: [25, 250], 4: [75, 50], 5: [75, 150], 6: [75, 250] };
for (const [cup, [x, y]] of Object.entries(centre)) assert.equal(cupAt(x, y, 100, 300), +cup);
assert.equal(cupAt(50, 300, 100, 300), null, 'the Farmer strip is below the carton');
assert.equal(cupAt(-1, 10, 100, 300), null);

// Finger tracking
const t = createTracker();
assert(t.move('palm', 100, 400, 0), 'the first touch is followed');
assert(!t.move('finger', 20, 20, 100), 'a second touch waits while the first is fresh');
assert(t.move('finger', 50, 20, 600), 'a moving finger takes over from a resting palm');
assert(!t.move('palm', 102, 401, 1200), 'palm jitter is ignored');
t.move('finger', 70, 20, 1300);
assert(!t.move('palm', 130, 400, 1400), 'a palm sliding along with the finger is ignored');
assert(!t.up('palm'));
assert(t.up('finger'), 'lifting the followed finger stops the cue');
assert(t.move('finger', 20, 20, 2000));

// A real palm wobbles all the time (seen on a Samsung A34).
const wobble = (tracker, from, to) => {
  for (let time = from, i = 0; time < to; time += 50, i++) tracker.move('palm', 100 + (i % 2) * 16, 400 + (i % 3) * 6, time);
};
const w = createTracker();
wobble(w, 0, 1000);
assert(w.move('finger', 20, 20, 1000), 'a finger that lands takes over from a wobbling palm');
wobble(w, 1050, 4000);
assert(w.move('finger', 21, 20, 4000), 'and keeps it while resting on a chick');
assert(w.up('finger'));
wobble(w, 4050, 5000);
assert(w.move('finger', 80, 20, 5000), 'the next tap works too');

const both = createTracker();
both.move('palm', 100, 400, 0);
assert(!both.move('finger', 20, 20, 50));
for (let i = 1; i <= 20; i++) {
  wobble(both, i * 50, i * 50 + 50);
  both.move('finger', 20, 20 + i * 6, i * 50 + 25);
}
assert(both.move('finger', 20, 141, 1100), 'a whole hand put down at once: the finger that explores is followed');

for (const step of [1, 5, 13, 20]) { // pixels per frame, slow to fast
  const slide = createTracker();
  slide.move('finger', 20, 20, 0);
  for (let i = 1; i < 40; i++) {
    assert(!slide.move('palm', 100, 400 + i * step, i * 16), `a hand sliding as a whole stays on the finger, ${step} px`);
    assert(slide.move('finger', 20, 20 + i * step, i * 16 + 1));
  }
}

// Spoken answers
for (const letter of 'abcdefghijklmnopqrstuvwxyz') assert.equal(heardIn([letter.toUpperCase()]), letter);
for (const [words, heard] of [
  ['Bee', 'b'], ["It's a B.", 'b'], ['the letter see', 'c'], ['B for ball', 'b'], ['b b b', 'b'], ['double you', 'w'], ['a', 'a'], ['is it a', 'a'],
  ['I', 'i'], ['I think I', 'i'], ['cup three', '3'], ['6', '6'], ['Cup 4', '4'], ["I don't know", null], ['banana', null], ['', null],
  ['seven', '7'], ['eight', '8'], ['ate', '8'], ['nine', '9'], ['zero', '0'], ['Oh', 'o'], ['0', '0'],
]) assert.equal(heardIn([words]), heard, words);
assert.equal(heardIn(['banana', 'dee', 'b']), 'd', 'the best guess that names a letter wins');
for (const digit of '1234567890') assert.equal(heardIn([digit]), digit);

// Words: the ones with the fewest letters still unknown come first
const known = { b: { yes: 1 }, e: { yes: 1 }, d: { yes: 1 } };
assert.equal(nextWords(['cab', 'bed', 'dig'], known, 1)[0], 'bed', 'a word with every letter known comes first');
assert.equal(nextWords(['cab', 'bed', 'dig', 'hen'], {}, 2).length, 2, 'two words per session');

// Teacher's note: single events are left out
const note = teacherNote(
  { a: { yes: 3, streak: 3 }, b: { yes: 1, streak: 0 }, c: { yes: 0, streak: 0 } },
  { cups: { 5: 4, 2: 1 }, twins: { 'd f': 3, 'e i': 1 } },
);
assert.equal(note, [
  'Braille Coop practice note', 'Familiar: a', 'Practicing: b', 'Discovering: c',
  'Mixed up: D and F (mirror twins), 3 times', 'Often missed: cup 5 (4 times)',
  "This shows what the finger did and what the phone heard. It isn't a test.",
].join('\n'));
assert.equal(teacherNote({}, { cups: {}, twins: {} }).split('\n').length, 2, 'an empty note has only its title and footer');

// The offline cache must list every file the page loads, and only files that exist.
const root = path.join(__dirname, '..');
const cached = [...fs.readFileSync(path.join(root, 'sw.js'), 'utf8').matchAll(/'\.\/([^']*)'/g)].map(m => m[1]);
for (const file of cached.filter(Boolean)) assert(fs.existsSync(path.join(root, file)), `${file} exists`);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)) assert(cached.includes(file), `${file} is cached`);

// The suggested place, and the sign to make
const yesTo = signs => Object.fromEntries([...signs].map(sign => [sign, { yes: 1, streak: 0 }]));
assert.equal(nextPlace({}, false), 'henhouse');
assert.equal(nextPlace({ ...yesTo('abcdefghij'), j: { yes: 0, streak: 0 } }, false), 'henhouse', 'a letter only met is not finished');
assert.equal(nextPlace(yesTo('abcdefghij'), false), 'barn');
assert.equal(nextPlace(yesTo('abcdefghijklmnopqrstuvwxyz'), false), 'words');
assert.equal(nextPlace(yesTo('abcdefghijklmnopqrstuvwxyz'), true), 'numbers');
assert.equal(nextPlace(yesTo('abcdefghijklmnopqrstuvwxyz1234567890'), true), 'shortcuts');
assert.equal(nextPlace(yesTo([...'abcdefghijklmnopqrstuvwxyz1234567890', ...CHAPTERS.shortcuts]), true), null);
assert.equal(signToMake({ a: 3, b: 1 }, yesTo('b')), 'b', 'never a sign without a Yes');
assert.equal(signToMake({ a: 1, b: 2 }, yesTo('ab')), 'b');
assert.equal(signToMake({ a: 1 }, {}), null);

console.log('logic: ok');
