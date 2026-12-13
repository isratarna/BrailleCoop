'use strict';
// Rules with no screen in them, so node can test them.

// A record entry is { yes: rounds answered Yes, streak: Yes rounds in a row with no Again or Tell me }.
function levelOf(entry) {
  if (!entry) return null;
  return entry.streak >= 3 ? 'Familiar' : entry.yes ? 'Practicing' : 'Discovering';
}

// Letters already met but not yet answered come first, then new ones, then practised ones.
const PRIORITY = ['Discovering', null, 'Practicing', 'Familiar'];

// Picks 3–5 letters. A new Barn or Yard letter takes two rounds (the letter it grows from, then
// the change), so it counts double. Shuffled, so the alphabet doesn't give the answer away.
function planSession(letters, record, isTwoRounds, random = Math.random) {
  const rank = l => PRIORITY.indexOf(levelOf(record[l]));
  const yes = l => record[l]?.yes ?? 0;
  const sorted = [...letters].sort((a, b) => rank(a) - rank(b) || yes(a) - yes(b));
  const plan = [];
  for (let rounds = 0; rounds < 5 && sorted.length;) {
    const letter = sorted.shift();
    plan.push(letter);
    rounds += isTwoRounds(letter) ? 2 : 1;
  }
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  return plan;
}

// Which cup (1–6) is under a point in the carton, or null outside it.
function cupAt(x, y, width, height) {
  if (x < 0 || y < 0 || x >= width || y >= height) return null;
  return (x < width / 2 ? 0 : 3) + Math.floor(3 * y / height) + 1;
}

// Follows the finger that is exploring and ignores a resting palm. Another touch takes over only
// when it lands or moves while the followed one has been still, so a hand that slides as a whole
// doesn't make the buzz jump between finger and palm.
function createTracker(slop = 6, still = 500) {
  const touches = new Map();
  let active = null;
  return {
    get count() { return touches.size; },
    // Returns true if this touch is the one to follow.
    move(id, x, y, time) {
      let touch = touches.get(id);
      const landed = !touch;
      if (landed) touches.set(id, touch = { x, y, time });
      const moved = Math.hypot(x - touch.x, y - touch.y) > slop;
      if (moved) Object.assign(touch, { x, y, time });
      if (id !== active && (landed || moved)) {
        const followed = touches.get(active);
        if (!followed || time - followed.time > still) active = id;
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

if (typeof module === 'object') module.exports = { levelOf, planSession, cupAt, createTracker };
