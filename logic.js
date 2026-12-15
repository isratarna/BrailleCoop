'use strict';
// Rules with no screen in them, so node can test them.

// Imports under other names: letters.js and story.js already declare these globals in the browser.
const { CHAPTERS: PLACE_SIGNS } = typeof module === 'object' ? require('./letters.js') : { CHAPTERS };

// A record entry is { yes: rounds answered Yes, streak: Yes rounds in a row with no Again or Tell me }.
function levelOf(entry) {
  if (!entry) return null;
  return entry.streak >= 3 ? 'Familiar' : entry.yes ? 'Practicing' : 'Discovering';
}

// The a–z letters in what the Farmer typed, each once. Accents are dropped, so é counts as e.
const lettersIn = text => [...new Set(text.toLowerCase().normalize('NFD').match(/[a-z]/g))];

const PRIORITY = ['Discovering', null, 'Practicing', 'Familiar'];

// Shuffled in place, so the alphabet or the word list doesn't give the answer away.
function shuffle(list, random = Math.random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Picks the letters for a session. Letters with no streak come first (met but not named yet, or last
// named with help), then new ones, then practised ones. A new letter is taught before it is asked for,
// which takes two rounds, so it counts double.
function planSession(letters, record, most = 5, random = Math.random) {
  const rank = l => record[l]?.streak === 0 ? 0 : PRIORITY.indexOf(levelOf(record[l]));
  const yes = l => record[l]?.yes ?? 0;
  const sorted = [...letters].sort((a, b) => rank(a) - rank(b) || yes(a) - yes(b));
  const plan = [];
  for (let rounds = 0; rounds < most && sorted.length;) {
    const letter = sorted.shift();
    plan.push(letter);
    rounds += record[letter] ? 1 : 2;
  }
  return shuffle(plan, random);
}

// Words for a session: the ones with the fewest letters not yet answered Yes come first. Shuffled before
// the sort, so words with the same count don't always come in the same order.
function nextWords(words, record, most = 2, random = Math.random) {
  const unknown = word => new Set([...word].filter(l => !(record[l]?.yes > 0))).size;
  return shuffle([...words], random).sort((a, b) => unknown(a) - unknown(b)).slice(0, most);
}

const known = (sign, record) => record[sign]?.yes > 0;

// The place to suggest: the first one, in the order of the levels, with a sign not yet answered Yes.
// Words has no signs of its own, so it is finished after one whole session. Null when all are finished.
function nextPlace(record, spelled) {
  const finished = place => place === 'words' ? spelled : PLACE_SIGNS[place].every(sign => known(sign, record));
  return ['henhouse', 'barn', 'yard', 'words', 'numbers', 'shortcuts'].find(place => !finished(place)) ?? null;
}

// The sign to make in the last round: the one said most in this session. Only a sign the child knows, or null.
const signToMake = (tally, record) =>
  Object.keys(tally).filter(sign => known(sign, record)).sort((a, b) => tally[b] - tally[a])[0] ?? null;

// Which cup (1–6) is under a point in the carton, or null outside it.
function cupAt(x, y, width, height) {
  if (x < 0 || y < 0 || x >= width || y >= height) return null;
  return (x < width / 2 ? 0 : 3) + Math.floor(3 * y / height) + 1;
}

// How an empty cup knocks in a make round: pitch tells the row (1 to 3 are the left column, 4 to 6 the right), and the right column clicks twice.
const knockOf = n => ({ hz: [900, 600, 400][(n - 1) % 3], twice: n > 3 });

// Follows the finger that is exploring and ignores a resting palm. A real palm is never quite still,
// so only a touch that travels counts as exploring. Another touch takes over when:
// - it lands while the followed one hasn't travelled for a while, or
// - it travels while the followed one moves less than half as far. A hand that slides as a whole moves
//   both, so the buzz doesn't jump between finger and palm.
function createTracker(travel = 24, still = 500) {
  const touches = new Map(); // where each touch is, and where and when it last finished travelling
  let active = null;
  const offset = t => Math.hypot(t.x - t.from.x, t.y - t.from.y);
  return {
    get count() { return touches.size; },
    // Returns true if this touch is the one to follow.
    move(id, x, y, time) {
      const followed = touches.get(active);
      const touch = touches.get(id);
      if (!touch) {
        touches.set(id, { x, y, from: { x, y, time } });
        if (!followed || time - followed.from.time > still) active = id;
        return id === active;
      }
      Object.assign(touch, { x, y });
      if (offset(touch) > travel) {
        if (!followed || (followed.from.time <= touch.from.time && offset(followed) < offset(touch) / 2)) active = id;
        touch.from = { x, y, time };
      }
      return id === active;
    },
    // Returns true if the followed touch lifted.
    up(id) {
      touches.delete(id);
      if (id !== active) return false;
      active = null;
      return true;
    },
    clear() { touches.clear(); active = null; },
  };
}

// How speech recognition tends to write a letter's name, or a cup's number.
const SOUNDS_LIKE = {
  a: 'a|ay|hey|eh', b: 'b|be|bee', c: 'c|see|sea', d: 'd|dee', e: 'e', f: 'f|ef|eff', g: 'g|gee', h: 'h|aitch',
  i: 'i|eye|aye', j: 'j|jay', k: 'k|kay|ok|okay', l: 'l|el|ell', m: 'm|em', n: 'n|en', o: 'o|oh|owe', p: 'p|pea|pee',
  q: 'q|cue|queue', r: 'r|are|our', s: 's|es|ess', t: 't|tea|tee', u: 'u|you', v: 'v|vee', w: 'w|double u|double you',
  x: 'x|ex', y: 'y|why', z: 'z|zee|zed',
  1: '1|one|won', 2: '2|two|to|too', 3: '3|three|tree|free', 4: '4|four|for', 5: '5|five', 6: '6|six|sics',
  7: '7|seven', 8: '8|eight|ate', 9: '9|nine', 0: '0|zero',
};
const LEAD_IN = "(?:(?:um|uh|is|it|it's|its|i think|that's|the|a|an|letter|cup|number) )*";

// The letter or cup number in what was heard, or null. The guesses come best first, and the first one
// that names something wins: taking any that fits the answer would confirm a D as a B.
function heardIn(guesses) {
  for (const guess of guesses) {
    const words = guess.toLowerCase().replace(/[^a-z0-9']+/g, ' ').trim();
    for (const name in SOUNDS_LIKE) {
      // "b", "b b", "it's the letter b" and "b for ball", but not the "i" in "i don't know"
      if (new RegExp(`^${LEAD_IN}(?:${SOUNDS_LIKE[name]})(?: (?:${SOUNDS_LIKE[name]}))*(?: (?:for|as in) [a-z]+)?$`).test(words)) return name;
    }
  }
  return null;
}

// The note for a teacher: what the child knows, and what the finger and the phone did. Events seen only
// once are left out, so the note never reads as a test score.
function teacherNote(record, notes) {
  const at = level => Object.values(PLACE_SIGNS).flat().filter(sign => levelOf(record[sign]) === level);
  const levels = ['Familiar', 'Practicing', 'Discovering'].map(level => at(level).length && `${level}: ${at(level).join(', ')}`);
  const twins = Object.entries(notes.twins).filter(([, n]) => n >= 2)
    .map(([pair, n]) => `Mixed up: ${pair.split(' ').map(s => s.toUpperCase()).join(' and ')} (mirror twins), ${n} times`);
  const cups = Object.entries(notes.cups).filter(([, n]) => n >= 2).map(([cup, n]) => `cup ${cup} (${n} times)`);
  return ['Braille Coop practice note', ...levels, ...twins, cups.length && `Often missed: ${cups.join(', ')}`,
    "This shows what the finger did and what the phone heard. It isn't a test."].filter(Boolean).join('\n');
}

if (typeof module === 'object') module.exports = { knockOf, nextPlace, signToMake, levelOf, lettersIn, planSession, cupAt, createTracker, heardIn, nextWords, teacherNote };
