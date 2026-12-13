// Run: node tests/logic.test.js
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { CHAPTERS, growsFrom } = require('../letters.js');
const { levelOf, planSession, cupAt, createTracker } = require('../logic.js');

// Levels
assert.equal(levelOf(undefined), null);
assert.equal(levelOf({ yes: 0, streak: 0 }), 'Discovering');
assert.equal(levelOf({ yes: 5, streak: 2 }), 'Practicing');
assert.equal(levelOf({ yes: 3, streak: 3 }), 'Familiar');

// Session plans
const plan = (chapter, record) =>
  planSession(CHAPTERS[chapter], record, l => growsFrom(l) && !record[l]).sort().join('');
assert.equal(plan('henhouse', {}), 'abcde');
const practised = Object.fromEntries([...'abcde'].map(l => [l, { yes: 1, streak: 1 }]));
assert.equal(plan('henhouse', practised), 'fghij', 'unseen letters come before practised ones');
assert.equal(plan('barn', {}), 'klm', 'three new letters are six rounds');
const met = Object.fromEntries([...'klm'].map(l => [l, { yes: 0, streak: 0 }]));
assert.equal(plan('barn', met), 'klmn', 'letters already met come back before new ones');

// Cups
const centre = { 1: [25, 50], 2: [25, 150], 3: [25, 250], 4: [75, 50], 5: [75, 150], 6: [75, 250] };
for (const [cup, [x, y]] of Object.entries(centre)) assert.equal(cupAt(x, y, 100, 300), +cup);
assert.equal(cupAt(50, 300, 100, 300), null, 'the Farmer strip is below the carton');
assert.equal(cupAt(-1, 10, 100, 300), null);

// Finger tracking
const t = createTracker();
assert(t.move('palm', 100, 400, 0), 'the first touch is followed');
assert(!t.move('finger', 20, 20, 100), 'a second touch waits while the first is fresh');
assert(t.move('finger', 40, 20, 600), 'a moving finger takes over from a resting palm');
assert(!t.move('palm', 102, 401, 1200), 'palm jitter is ignored');
t.move('finger', 60, 20, 1300);
assert(!t.move('palm', 130, 400, 1400), 'a palm sliding along with the finger is ignored');
assert(!t.up('palm'));
assert(t.up('finger'), 'lifting the followed finger stops the cue');
assert(t.move('finger', 20, 20, 2000));

// The offline cache must list every file the page loads, and only files that exist.
const root = path.join(__dirname, '..');
const cached = [...fs.readFileSync(path.join(root, 'sw.js'), 'utf8').matchAll(/'\.\/([^']*)'/g)].map(m => m[1]);
for (const file of cached.filter(Boolean)) assert(fs.existsSync(path.join(root, file)), `${file} exists`);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)) assert(cached.includes(file), `${file} is cached`);

console.log('logic: ok');
