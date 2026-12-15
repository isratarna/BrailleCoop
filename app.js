'use strict';
const $ = id => document.getElementById(id);
const LAB = new URLSearchParams(location.search).has('lab'); // the vibration test bench: ?lab

// ---------- Saved on this device only ----------

const KEY = 'braille-coop'; // github.io sites share one localStorage, so the name must be ours
const fresh = () => ({
  farm: 0,
  record: {},
  spelled: false, // a whole Words session was played
  notes: { cups: {}, twins: {} }, // for the teacher: cups felt late, and twins the phone heard
  set: {
    ready: false, mode: 'buzz', chapter: 'henhouse', letters: '', hide: false, quiet: false, mute: false, voice: false,
    pattern: 'entry', gap: '100',
  },
});

const CHOICES = {
  mode: ['buzz', 'sound'],
  chapter: PLACES,
  pattern: ['continuous', 'entry', 'pulse'],
  gap: ['50', '100', '150'],
};

// Takes only what still makes sense, so data from an older version can't break practice.
function load() {
  const start = fresh();
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable: start again */ }
  if (Number.isFinite(saved?.farm)) start.farm = saved.farm;
  start.spelled = saved?.spelled === true;
  for (const sign in SIGNS) {
    const { yes, streak } = saved?.record?.[sign] ?? {};
    if (Number.isFinite(yes) && Number.isFinite(streak)) start.record[sign] = { yes, streak };
  }
  for (const n of [1, 2, 3, 4, 5, 6]) {
    if (Number.isFinite(saved?.notes?.cups?.[n])) start.notes.cups[n] = saved.notes.cups[n];
  }
  for (const pair in saved?.notes?.twins ?? {}) {
    const [a, b] = pair.split(' ');
    if (Object.hasOwn(SIGNS, a) && twinOf(a) === b && Number.isFinite(saved.notes.twins[pair])) start.notes.twins[pair] = saved.notes.twins[pair];
  }
  for (const key in start.set) {
    const value = saved?.set?.[key];
    if (CHOICES[key] ? CHOICES[key].includes(value) : typeof value === typeof start.set[key]) start.set[key] = value;
  }
  return start;
}
function save() {
  const kept = LAB ? { ...load(), set } : data; // the lab keeps its settings, not its chicks
  try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private mode: play without saving */ }
}

const data = load();
const set = data.set;

// A laptop can't buzz and has no TalkBack, so it always cheeps and skips the screens about both.
// Both checks must match: a phone taken for a laptop would lose its buzz. Same query as in style.css.
const LAPTOP = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (LAPTOP) set.mode = 'sound';

// ---------- Pictures ----------


document.body.insertAdjacentHTML('afterbegin', Art.CLIPS);
for (const el of document.querySelectorAll('[data-art]')) el.insertAdjacentHTML('beforeend', Art.picture(el.dataset.art));

// ---------- Speech ----------

const synth = window.speechSynthesis;
synth?.getVoices(); // the first call starts loading the voice list
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let talk = 0;        // goes up when talking is cut off, so the rest of the lines are dropped
let endLine = null;
let utterance;       // kept here because Chrome drops the events of garbage-collected utterances
let lines = STORY;   // the words the Farmer's story uses: BANGLA_STORY when a Bangla voice reads them

function hush() {
  stopListening();
  talk++;
  const cut = synth && (synth.speaking || synth.pending);
  if (cut) synth.cancel();
  endLine?.();
  return cut;
}

// Says the lines one by one. Resolves when they end, are skipped, or had time to be read.
async function say(...spoken) {
  const cut = hush();
  const mine = talk;
  $('caption').textContent = spoken[0][1];
  if (cut) await wait(60); // Chrome on Android drops speech queued right after a cancel
  for (const line of spoken) {
    if (talk !== mine) return;
    if (CALLS[line[0]]) {
      playNotes(CALLS[line[0]]);
      await wait(1100);
      if (talk !== mine) return;
    }
    await sayLine(line);
  }
}

// Windows starts with a man's voice, which is wrong for Mother Hen. Where no name matches, she keeps the phone's own voice.
const henVoice = () => synth.getVoices().find(v => v.localService && v.lang.startsWith('en') && /zira|jenny|aria|samantha|karen|female/i.test(v.name));
// A Bangladeshi voice first, then any other Bangla one (bn-IN), and English only if the phone has none.
// Within each, a woman's (Nabanita, in Edge) if there is one. Android may write bn_BD.
const bnVoice = () => {
  const all = synth?.getVoices().filter(v => /^bn([-_]|$)/i.test(v.lang)) ?? [];
  const pick = list => list.find(v => /nabanita|female/i.test(v.name)) ?? list[0];
  return pick(all.filter(v => /^bn[-_]BD/i.test(v.lang))) ?? pick(all) ?? null;
};

function sayLine([voice, words]) {
  $('caption').textContent = words;
  setCaptionLive(); // a spoken line is read by speech, so the caption stays quiet for screen readers
  return new Promise(resolve => {
    const readTime = 1000 + 60 * words.length;
    let timer;
    const finish = endLine = () => {
      clearTimeout(timer);
      if (endLine === finish) endLine = null;
      resolve();
    };
    const finishIn = ms => { clearTimeout(timer); timer = setTimeout(finish, ms); };
    if (set.mute || !synth) return finishIn(readTime);

    finishIn(3000 + 150 * words.length); // Chrome sometimes never fires onend
    utterance = Object.assign(new SpeechSynthesisUtterance(words), { lang: 'en-US' }, VOICES[voice], { volume: set.quiet ? 0.6 : 1 });
    if (voice === 'hen') utterance.voice = henVoice() ?? null;
    if (voice === 'bangla') {
      utterance.voice = bnVoice();
      if (utterance.voice) utterance.lang = utterance.voice.lang; // a bn-IN voice must not be asked for bn-BD
    }
    utterance.onend = finish;
    utterance.onerror = () => { if (endLine === finish) finishIn(readTime); }; // no voice: leave time to read
    synth.speak(utterance);
  });
}

// ---------- Voice answers ----------

// shortcut: Chrome sends the audio to Google. Set processLocally once Chrome on Android supports it.
const Ear = window.SpeechRecognition ?? window.webkitSpeechRecognition; // missing in Firefox
let ear = null; // set while the phone is listening

function stopListening() {
  if (!ear) return;
  const old = ear;
  ear = null; // first, so the events it still sends are ignored
  old.abort();
  $('reply').classList.remove('listening');
  $('caption').textContent = '';
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
}

function listen() {
  hush(); // or the phone hears itself
  round.hushable = false;
  if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; // iPhone: 'playback' blocks the microphone
  const mine = ear = Object.assign(new Ear(), { lang: 'en-US', maxAlternatives: 5 });
  $('caption').textContent = 'Getting ready to listen…';
  mine.onstart = () => {
    if (ear !== mine) return;
    tone(880, 880, 0, 0.12, 0.25); // the child can't see that it's their turn
    $('reply').classList.add('listening');
    $('caption').textContent = 'Listening… say it now!';
  };
  mine.onresult = e => {
    if (ear !== mine) return;
    const heard = heardIn([...e.results[0]].map(guess => guess.transcript));
    if (round.hear && heard === round.hear) {
      hush();
      return round.answered();
    }
    return heard ? heardOther(heard) : say(lines.unheard);
  };
  mine.onerror = e => {
    if (ear !== mine || e.error === 'no-speech' || e.error === 'aborted') return; // onend follows
    setVoice(false); // no permission, no internet or no microphone
    say(lines.noEar);
  };
  mine.onend = () => { if (ear === mine) say(lines.unheard); };
  mine.start();
}

function setVoice(on) {
  set.voice = on;
  save();
  showSettings();
}

// ---------- Sounds ----------

let audio;
function unlockAudio() { // browsers allow sound only after a tap
  if (!audio && window.AudioContext) {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: play in silent mode too
    audio = new AudioContext();
  }
  audio?.resume();
}

function tone(from, to, at, length, volume, type = 'sine') {
  if (!audio) return;
  if (audio.state !== 'running') audio.resume();
  const start = audio.currentTime + at;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume * (set.quiet ? 0.4 : 1), start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

const tap = () => tone(700, 300, 0, 0.07, 0.35, 'triangle');
// In a make round every cup is empty, so each one knocks differently: pitch is the row, and the right column clicks twice.
// Pitch and rhythm work on a single phone speaker, where left and right panning would not.
function knock(n) {
  const { hz, twice } = knockOf(n);
  if (twice) for (const at of [0, 0.07]) tone(hz, hz, at, 0.03, 0.3, 'square');
  else tone(hz, hz * 0.6, 0, 0.09, 0.5);
}
// The first cheep in a cup is louder, so two chicks side by side can be told apart.
const cheep = first => tone(1900, 1500, 0, 0.1, first ? 0.4 : 0.15);
function hatchSound() {
  if (!set.quiet) for (const at of [0, 0.09, 0.15]) tone(1200, 120, at, 0.04, 0.4, 'square');
  tone(2500, 3800, 0.4, 0.13, 0.35);
  tone(2500, 3800, 0.6, 0.13, 0.35);
}

// Story sounds, as [from Hz, to Hz, start, length, volume, wave].
const playNotes = notes => notes.forEach(note => tone(...note));
const foundSound = () => playNotes([[660, 660, 0, 0.15, 0.25], [880, 880, 0.12, 0.3, 0.25]]);
const lullaby = () => playNotes([784, 659, 587, 523].map((hz, i) => [hz, hz, i * 0.4, 0.7, 0.2]));
// Mother Hen clucks and the Rooster crows before they speak.
const CALLS = {
  hen: [[480, 360, 0, 0.09, 0.4, 'triangle'], [480, 360, 0.18, 0.09, 0.4, 'triangle'], [480, 360, 0.36, 0.09, 0.4, 'triangle'], [420, 760, 0.54, 0.3, 0.4, 'triangle']],
  rooster: [[620, 820, 0, 0.16, 0.35, 'triangle'], [820, 740, 0.2, 0.14, 0.35, 'triangle'], [760, 980, 0.38, 0.22, 0.35, 'triangle'], [1050, 520, 0.64, 0.7, 0.35, 'triangle']],
};

// ---------- The cue for a chick: a buzz or a cheep ----------

// A Samsung A34 kept buzzing after vibrate(0), so a buzz is stopped by playing a 1 ms one over it.
// In case a phone ignores that too, no buzz lasts over a second. Renewing more often feels choppy.
const STOP = 1;
const BUZZ = {
  continuous: { play: 1000, every: 900 },
  entry: { play: 300 },
  pulse: { play: 120, every: 250 },
};
let cueTimer;

function startCue() {
  if (set.mode === 'sound') {
    cheep(true);
    cueTimer = setInterval(cheep, 350);
    return;
  }
  const { play, every } = BUZZ[set.pattern];
  navigator.vibrate?.(play);
  if (every) cueTimer = setInterval(() => navigator.vibrate(play), every);
}
function stopCue() {
  clearTimeout(cueTimer); // also clears the interval
  if (set.mode === 'buzz') navigator.vibrate?.(STOP);
}

// ---------- The egg carton ----------

const carton = $('carton');
const cups = [1, 2, 3, 4, 5, 6].map(n => {
  const el = document.createElement('div');
  el.innerHTML = `<span class="egg"></span><span class="number">${n}</span>`;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `Cup ${n}`);
  el.tabIndex = -1; // reached by touch or by a screen reader's own gestures, not by Tab
  carton.append(el);
  return el;
});

const tracker = createTracker();
let round = null; // the letter being felt; null while the story is talking between letters
let cup = null;   // the cup the finger is in
let press = null; // where a finger or key went down, while it has not slid to another cup
let sideways = false;
let dwellTimer;   // a cup counts as felt only after the finger stays in it; the buzz itself is never delayed
const DWELL = 150;

// In a make round a cup holds a chick the child built; otherwise it holds the sign's dots.
const holds = n => round.make ? round.built.has(n) : round.dots.includes(n);

function enterCup(next) {
  if (next === cup) return;
  const last = cup;
  cup = next;
  press = null;
  stopCue();
  clearTimeout(dwellTimer); // leaving a cup, lifting, or ending the round all come through here
  cups.forEach((el, i) => el.classList.toggle('here', i + 1 === cup));
  if (!cup || !round) return;

  if (round.hushable) { hush(); round.hushable = false; } // no talking while the child explores
  if (round.letter) meet(round.letter);
  if (!holds(cup)) return round.make ? knock(cup) : tap();

  // Break the buzz between two chicks side by side, so they don't feel like one.
  if (holds(last)) cueTimer = setTimeout(startCue, +set.gap);
  else startCue();

  if (round.make || round.found.size === round.dots.length) return;
  const [mine, here] = [round, cup];
  dwellTimer = setTimeout(() => {
    mine.found.add(here);
    if (mine.found.size === mine.dots.length) {
      foundSound();
      say(lines.found(mine.dots.length), mine.ask);
    }
  }, DWELL);
}

function letGo() {
  tracker.clear();
  enterCup(null);
}

// A quick tap (under 400 ms, no slide) in a make round puts a chick in or takes it out. Returns the cup
// to toggle, or null. Read before the finger leaves, as leaving clears the cup.
function tapped() {
  const quick = round?.make && press?.cup === cup && performance.now() - press.at < 400;
  press = null;
  return quick ? cup : null;
}

function onTouch(e) {
  if (sideways) return;
  // Hit-test by position: the browser keeps sending a touch to the element where it started.
  const box = carton.getBoundingClientRect();
  if (tracker.move(e.pointerId, e.clientX, e.clientY, e.timeStamp)) {
    const next = cupAt(e.clientX - box.left, e.clientY - box.top, box.width, box.height);
    enterCup(next);
    if (e.type === 'pointerdown') press = next && { cup: next, at: performance.now() };
  }
}
function onLift(e) {
  if (e.type === 'pointerup' && e.pointerType === 'mouse') { // a mouse still hovers after a click
    const n = tapped();
    if (n) toggle(n);
    return;
  }
  if (!tracker.up(e.pointerId)) return;
  const n = e.type === 'pointerup' ? tapped() : null;
  enterCup(null); // first, so the cue for a chick isn't cut off by the stop
  if (n) toggle(n);
}

// A screen reader's activation of a cup has no pointer, so its click has detail 0. Touches and mouse
// clicks are handled by their pointer events, so they are skipped here.
carton.addEventListener('click', e => {
  const el = e.target.closest('#carton > div');
  if (!el || e.detail) return;
  const n = cups.indexOf(el) + 1;
  if (round?.make) return toggle(n);
  enterCup(n);
  setTimeout(() => { if (cup === n) enterCup(null); }, 600);
});
carton.addEventListener('pointerdown', onTouch);
carton.addEventListener('pointermove', onTouch);
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) carton.addEventListener(type, onLift);
$('practice').addEventListener('contextmenu', e => e.preventDefault()); // long presses are part of play
// Android's own long press can cancel a touch or cut off the buzz, so it must never start.
for (const el of [carton, ...document.querySelectorAll('.hold')]) {
  el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
}

if (LAB) { // shows what the phone really sends, such as a cancel in the middle of a hold
  let events = 0, downAt = 0, trail = [];
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'contextmenu']) {
    $('practice').addEventListener(type, e => {
      if (type === 'pointerdown' && tracker.count < 2) { downAt = e.timeStamp; trail = []; }
      if (type !== 'pointermove') trail.push(`${type.replace('pointer', '')} ${Math.round(e.timeStamp - downAt)} (${Math.round(e.width)}px)`);
      $('log').textContent = `cup ${cup ?? 'none'} · touches ${tracker.count} · events ${++events} · ${trail.join(', ')}`;
    });
  }
}

function draw() {
  cups.forEach((el, i) => {
    const full = !set.hide && holds(i + 1);
    el.firstChild.innerHTML = full ? Art.cup(i + 1, set.chapter) : '';
    el.classList.toggle('empty', !full);
  });
  carton.classList.remove('hatched');
  $('verb').textContent = round.make ? 'can they make' : 'did they say';
  peek(false);
  setReply();
  showFarm();
}

const showFarm = () => { $('farm').textContent = `Hatched: ${data.farm}`; };

// ---------- The Farmer's strip ----------

function peek(on) {
  $('peek').hidden = !set.hide;
  $('hint').hidden = set.hide;
  $('answer').textContent = round ? (set.hide && !on ? '•••' : round.answer) : '';
}
$('peek').addEventListener('pointerdown', () => peek(true));
$('peek').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') peek(true); });
for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur']) {
  $('peek').addEventListener(type, () => peek(false));
}

function act(what) {
  if (sideways) return;
  if (what === 'bed') return bedtime();
  if (what === 'toggle') {
    hush();
    setVoice(!set.voice);
    $('caption').textContent = set.voice
      ? "Voice is on. Your browser may send your child's voice to Google or Apple."
      : 'Voice is off. Hold Yes when your child says it.';
    return;
  }
  if (!round) return;
  if (what === 'yes') return round.make ? checkMake() : round.answered();
  if (what === 'voice') return round.hear && Ear && listen(); // a round the phone can't hear has no Speak
  if (round.make && what === 'again') return makeAgain();
  round.helped = true;
  round.hushable = false;
  if (round.letter) { meet(round.letter).streak = 0; save(); }
  if (what === 'tell') return say(...round.tell);
  againStuck();
}

// Why the child got stuck: the cups not felt yet, or the twin. The child hears the first line, and the
// Farmer's hint follows once it ends. Hide mode names no cup or letter.
function stuckReason(heard) {
  const missed = round.dots.filter(n => !round.found.has(n));
  const twin = round.sign && twinOf(round.sign);
  if (missed.length && missed.length < round.dots.length) {
    return { missed, child: lines.hiding(missed), farmer: set.hide ? lines.farmerMissedHidden : lines.farmerMissed(missed) };
  }
  if (!missed.length && twin && (!heard || heard === twin)) {
    return { child: lines.leftFirst, farmer: set.hide ? lines.farmerTwinHidden : lines.farmerTwin(round.sign, twin) };
  }
  return { child: lines.again, farmer: missed.length ? null : lines.farmerName };
}

// Counts for the teacher's note: cups missed, and twins the phone heard in place of the sign.
function countStuck(why, heard) {
  for (const n of why.missed ?? []) data.notes.cups[n] = (data.notes.cups[n] ?? 0) + 1;
  if (heard && round.sign && heard === twinOf(round.sign)) {
    const pair = [round.sign, heard].sort().join(' ');
    data.notes.twins[pair] = (data.notes.twins[pair] ?? 0) + 1;
  }
  save();
}

function againStuck() {
  const why = stuckReason(null);
  countStuck(why, null);
  round.found.clear();
  hintAfter(say(why.child), why.child[1], () => why.farmer);
}

// The phone heard another sign: the child hears that, and the Farmer's hint follows.
function heardOther(heard) {
  const why = stuckReason(heard);
  countStuck(why, heard);
  const what = /^\d$/.test(heard) && set.chapter !== 'numbers' ? `cup ${heard}` : nameOf(heard); // a digit is a cup, outside Numbers
  const line = lines.heard(what);
  hintAfter(say(line), line[1], () => why.farmer);
}

// The Farmer's hint shows in the caption once the child's line has ended. It is never spoken, and it
// waits for nothing newer: the round must still be on and the caption must still show the last line.
async function hintAfter(spoken, last, hint) {
  const mine = round;
  await spoken;
  const text = mine && round === mine && $('caption').textContent === last && hint();
  if (!text) return;
  $('caption').setAttribute('aria-live', 'off');
  $('caption').textContent = text;
}

const HOLD = 500; // must match the fill time in style.css
// Finish changes the screen under the finger, so lifting it would tap what is there now: Reset progress.
let held = false;
addEventListener('pointerdown', () => { held = false; }, true);
addEventListener('click', e => { if (held && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
for (const button of document.querySelectorAll('.hold')) {
  let timer, pointer;
  const release = () => { clearTimeout(timer); button.classList.remove('holding'); };
  button.addEventListener('pointerdown', e => {
    release();
    pointer = e.pointerType;
    if (pointer === 'mouse') return;
    button.classList.add('holding');
    timer = setTimeout(() => { release(); held = true; act(button.dataset.act); }, HOLD);
  });
  button.addEventListener('pointermove', e => { // a hand brushing across the strip isn't a hold
    const box = button.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) release();
  });
  button.addEventListener('pointerup', () => { // let go too early; shown, not spoken, as it may be the child's hand
    if (button.classList.contains('holding')) $('caption').textContent = 'Keep holding the button until it fills up.';
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, release);
  // The hold protects against a child's hand. A mouse, a key press or a screen reader acts at once.
  button.addEventListener('click', e => { if (e.detail === 0 || pointer === 'mouse') act(button.dataset.act); });
}
$('strip').addEventListener('pointerdown', hush); // a tap skips the talking
// A mouse click leaves the keyboard focus alone, so Enter still means Yes afterwards.
$('strip').addEventListener('mousedown', e => { if (e.target.matches('button')) e.preventDefault(); });

// Laptop fallback: 1–6 touch a cup while the key is down.
const KEYS = { y: 'yes', enter: 'yes', a: 'again', t: 'tell', v: 'voice' };
addEventListener('keydown', e => {
  if ($('practice').hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('select')) return;
  if (/^[1-6]$/.test(e.key)) {
    enterCup(+e.key);
    press = { cup: +e.key, at: performance.now() }; // a key pressed and released quickly is a tap
    return;
  }
  const what = KEYS[e.key.toLowerCase()];
  if (!what || (e.key === 'Enter' && e.target.matches('button'))) return; // the button handles its own Enter
  act(what);
});
addEventListener('keyup', e => {
  if (+e.key !== cup) return;
  const n = tapped();
  enterCup(null);
  if (n) toggle(n);
});

// ---------- Story and progress ----------

function meet(letter) {
  if (!data.record[letter]) {
    data.record[letter] = { yes: 0, streak: 0 };
    save();
  }
  return data.record[letter];
}

let session = 0; // goes up when a session starts or ends, so an old one knows to stop
let tally = {};  // Yes answers per sign in this session: the make round practises the most-said one
let rounds = 0;  // rounds played in this session

// Plays one carton until the Farmer says Yes or the phone hears the answer. Returns false if the session ended meanwhile.
async function play(next, ...intro) {
  const mine = session;
  // Exploring cuts off the start reminder, but never a chapter intro or "Something changed!"
  round = { found: new Set(), hushable: intro.length === 0, ...next };
  enterCup(null);
  draw();
  // A make round starts with its own intro, and the Farmer's list of what is missing follows it.
  const turn = rounds++;
  const spoken = [...intro, ...(round.make || turn ? [] : [lines.start])];
  // The child knows where to begin after the first round, so the reminder is only shown, for the Farmer.
  if (!spoken.length) { $('caption').textContent = lines.start[1]; setCaptionLive(); }
  const told = spoken.length ? say(...spoken) : Promise.resolve();
  if (round.make) hintAfter(told, intro.at(-1)[1], makeHint);
  await new Promise(resolve => { round.answered = resolve; });
  const { letter, helped, reveal = [lines.yes(letter)], sign } = round;
  const n = round.dots.length;
  round = null;
  enterCup(null);

  if (letter) {
    const entry = meet(letter);
    entry.yes++;
    entry.streak = helped ? 0 : entry.streak + 1;
  }
  if (sign) tally[sign] = (tally[sign] ?? 0) + 1;
  data.farm += n;
  save();
  hush();
  hatchSound();
  carton.classList.add('hatched');
  showFarm();
  await wait(800);
  if (session !== mine) return false;
  await say(...reveal, lines.hatch(n, turn));
  return session === mine;
}

// Everything a sign needs to be felt: its dots, its name, and the line that says the dots.
const feelLetter = sign => ({
  letter: sign, sign, dots: SIGNS[sign], answer: sign, ask: lines.ask(sign),
  tell: [lines.tell(sign, SIGNS[sign]), lines.dots(SIGNS[sign])],
  hear: SOUNDS_LIKE[sign] ? sign : null, // the phone can only hear letters and digits
});

// A new sign: the child feels it, then hears its name and repeats it. Repeating isn't knowing, so
// this Yes stays out of the record. A number also shows its letter.
async function introduce(sign, ...intro) {
  const reveal = [lines.yes(sign), ...(kindOf(sign) === 'number' ? [lines.wasLetter(sign)] : [])];
  const done = await play({
    ...feelLetter(sign), letter: null, ask: lines.introduce(sign, SIGNS[sign]), reveal,
  }, ...intro);
  if (done) meet(sign);
  return done;
}

// A letter the child has met gains one cup, and the child finds which.
async function playChallenge(letter, ...intro) {
  const { base, cup: added } = growsFrom(letter);
  const first = data.record[base] ? play(feelLetter(base), ...intro, lines.challenge) : introduce(base, ...intro);
  if (!await first) return false;
  const done = await play({
    dots: SIGNS[letter], answer: `cup ${added}`, hear: String(added), ask: lines.askNew, tell: [lines.tellNew(added)],
    reveal: [lines.reveal[added], lines.link(letter, base, added)],
  }, lines.changed);
  if (done) meet(letter); // met, but the Farmer hasn't said Yes to the letter itself
  return done;
}

// ---------- The make round: the child tucks the chicks in by making the sign with the carton ----------

// What the carton still needs, for the Farmer. Not in hide mode, as it names cups.
const makeHint = () => set.hide ? '' : lines.farmerMake(
  round.dots.filter(n => !round.built.has(n)), [...round.built].filter(n => !round.dots.includes(n)));

// Check: the carton must match the sign. A near miss says what is wrong, never "wrong".
function checkMake() {
  const { dots, built, sign } = round;
  const missing = dots.filter(n => !built.has(n));
  const extra = [...built].filter(n => !dots.includes(n));
  if (!missing.length && !extra.length) return round.answered();
  const twin = SIGNS[twinOf(sign)] ?? [];
  const isTwin = twin.length === built.size && twin.every(n => built.has(n));
  const line = !built.size ? lines.makeHow
    : isTwin ? lines.leftFirst
      : extra.length ? lines.makeExtra(extra.length) : lines.makeMissing(missing.length);
  hintAfter(say(line), line[1], makeHint);
}

// Again: the carton is empty, and the child starts again. Records and notes are not touched.
function makeAgain() {
  round.built.clear();
  draw();
  hintAfter(say(lines.make(round.sign), lines.makeHow), lines.makeHow[1], makeHint);
}

// A chick goes in an empty cup, or out of a full one. The line that follows can be cut off by exploring.
function toggle(n) {
  const on = !round.built.has(n);
  if (on) round.built.add(n);
  else round.built.delete(n);
  round.hushable = true;
  draw();
  if (on) {
    if (set.mode === 'sound') cheep(true);
    else navigator.vibrate?.(300);
  }
  const line = on ? lines.chickIn(n) : lines.chickOut(n);
  hintAfter(say(line), line[1], makeHint);
}

// The last round of a session, unless it was ended with Finish.
function makeRound(sign) {
  return play({
    ...feelLetter(sign), letter: null, make: true, built: new Set(), hear: null, reveal: [lines.made(sign)],
  }, lines.make(sign), lines.makeHow);
}

async function practise() {
  const mine = ++session;
  show('practice');
  if (matchMedia('(pointer: coarse)').matches) {
    // Fullscreen keeps Android's edge swipes and notification bar away from cup 1 and allows the portrait lock.
    document.documentElement.requestFullscreen?.()
      .then(() => screen.orientation.lock('portrait')).catch(() => {});
  }
  stayAwake();
  if (LAB) {
    while (session === mine) await play(feelLetter($('lab-letter').value));
    return;
  }

  const { chapter } = set;
  const own = lettersIn(set.letters); // typed by the Farmer; they replace the place's letters
  // Bangla is said in Bangla only with a Bangla voice to say it; typed letters are always English.
  lines = chapter === 'bangla' && !own.length && bnVoice() ? BANGLA_STORY : STORY;
  tally = {};
  rounds = 0;
  const words = chapter === 'words' && !own.length; // spelled, not felt one sign at a time
  // Typed letters get the two extra rounds that the Henhouse spends on k, so a four-letter name fits.
  const plan = words ? [] : own.length ? planSession(own, data.record, 7) : planSession(CHAPTERS[chapter], data.record);
  // New Barn and Yard letters are taught as a change to another letter. Typed ones only if the child
  // knows that other letter, so a name isn't taught through letters that aren't in it.
  const isChange = letter => {
    const grows = growsFrom(letter);
    return grows && !data.record[letter] && (!own.length || data.record[grows.base]?.yes > 0);
  };
  const firstLesson = Object.keys(data.record).length === 0;
  // With new letters today, the child should find the rule before hearing it. No rule fits typed letters.
  const welcome = lines.welcome[chapter];
  let intro = own.length ? [] : [plan.some(isChange) && welcome ? welcome : lines[chapter]];
  if (firstLesson) intro.push(lines.firstLesson);

  if (words) {
    if (!await practiseWords(mine, intro)) return;
    data.spelled = true;
    save();
  } else {
    // Numbers start with the number sign, the first time the child meets numbers.
    if (chapter === 'numbers' && !own.length && !Object.keys(NUMBERS).some(n => data.record[n])) {
      if (!await play({ dots: NUMBER_SIGN, answer: 'number', hear: null, ask: lines.numberSign, tell: [lines.numberSign], reveal: [lines.numberSignYes] }, ...intro)) return;
      intro = [];
    }
    const introduced = []; // asked for by name once the others are done
    for (const letter of plan) {
      let next;
      if (isChange(letter)) next = playChallenge(letter, ...intro);
      else if (data.record[letter]) next = play(feelLetter(letter), ...intro);
      else {
        next = introduce(letter, ...intro);
        introduced.push(letter);
      }
      if (!await next) return;
      intro = [];
    }
    for (const letter of planSession(introduced, data.record)) if (!await play(feelLetter(letter))) return;
    if (!own.length && chapter === 'henhouse' && data.record.a?.yes && !await playChallenge('k')) return;
  }
  const sign = firstLesson ? null : signToMake(tally, data.record);
  if (sign && !await makeRound(sign)) return;
  bedtime();
}

// Words: each word is felt letter by letter, then the Farmer spells it and the child guesses it.
async function practiseWords(mine, intro) {
  for (const word of nextWords(WORDS, data.record)) {
    for (const [i, letter] of [...word].entries()) {
      const lead = i === 0 ? [...intro, lines.newWord(word)] : [];
      intro = [];
      const done = data.record[letter] ? await play(feelLetter(letter), ...lead) : await introduce(letter, ...lead);
      if (!done) return false;
    }
    await say(lines.spell(word));
    if (session !== mine) return false;
    await wait(2500); // time to guess
    if (session !== mine) return false;
    await say(lines.spelled(word));
    if (session !== mine) return false;
  }
  return true;
}

// The screen must not switch off while a child is thinking. The browser lets go of the lock
// whenever the page is hidden, so it is asked for again on return.
let awake;
function stayAwake() {
  navigator.wakeLock?.request('screen').then(lock => {
    awake?.release();
    awake = lock;
    if ($('practice').hidden) lock.release();
  }).catch(() => {});
}

function bedtime() {
  session++;
  round = null;
  letGo();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  awake?.release();
  showRecord();
  lullaby();
  say(lines.bedtime, ...(LAPTOP ? [] : [lines.resume]));
  lines = STORY; // the goodnight is queued; the rest of the talk is English again
}

function showRecord() {
  $('farm-total').textContent = STORY.farm(data.farm);
  const met = Object.values(CHAPTERS).flat().filter(sign => data.record[sign]);
  $('record').replaceChildren(...met.map(sign => {
    const row = document.createElement('tr');
    const lang = kindOf(sign) === 'bangla' ? ' lang="bn"' : '';
    row.innerHTML = `<th scope="row"${lang}>${sign}</th><td><span class="cell" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(n => `<i class="${SIGNS[sign].includes(n) ? 'on' : ''}"></i>`).join('')}</span>${SIGNS[sign].join(', ')}</td><td>${levelOf(data.record[sign])}</td>`;
    return row;
  }));
  const hasRecord = met.length > 0;
  $('teacher').hidden = !hasRecord;
  $('note-text').textContent = hasRecord ? teacherNote(data.record, data.notes) : '';
  show('summary');
}

// The teacher's note goes out by the share sheet where there is one, else it is copied. Cancelling
// the share sheet is not an error.
const shareNote = $('share-note');
shareNote.hidden = !(navigator.share || navigator.clipboard);
shareNote.textContent = navigator.share ? 'Share the note' : 'Copy the note';
shareNote.onclick = () => {
  const text = $('note-text').textContent;
  if (navigator.share) return navigator.share({ title: 'Braille Coop practice note', text }).catch(() => {});
  navigator.clipboard.writeText(text).then(() => { shareNote.textContent = 'Copied'; }, () => {});
};

// ---------- Screens ----------

function show(id) {
  const leavingPractice = document.body.dataset.screen === 'practice';
  if (id !== history.state?.id) history[leavingPractice ? 'replaceState' : 'pushState']({ id }, '');
  for (const section of document.querySelectorAll('section')) section.hidden = section.id !== id;
  showSettings();
  document.body.dataset.chapter = set.chapter; // its colours
  $('place').innerHTML = Art.picture(set.chapter);
  if (lettersIn(set.letters).length) $('place').querySelector('.sign + text').textContent = set.letters;
  document.body.dataset.screen = id;
  $(id).querySelector('h1').focus();
  scrollTo(0, 0);
}

// Android's Back goes to the previous screen. During practice it does nothing, because a child's
// finger sliding in from the edge triggers it too; the Farmer leaves with Finish.
history.replaceState({ id: 'welcome' }, '');
addEventListener('popstate', e => {
  if (document.body.dataset.screen === 'practice') return history.pushState({ id: 'practice' }, '');
  hush();
  const id = e.state?.id ?? 'welcome';
  if (id === 'welcome') showWelcome();
  show(id === 'practice' ? 'ready' : id);
});

function showWelcome() {
  const played = Object.keys(data.record).length > 0;
  $('farm-line').hidden = !played;
  $('farm-line').textContent = STORY.back(data.farm)[1];
  $('settings').hidden = !set.ready;
  $('see-record').hidden = !played;
}

function showWiggle(...greeting) {
  show(LAPTOP ? 'setup' : 'wiggle');
  say(...greeting, ...(LAPTOP ? [] : [STORY.place, STORY.wiggle]));
}
function showReady(...greeting) {
  if (LAPTOP) return practise();
  show('ready');
  say(...greeting, STORY.pause);
}

$('start').onclick = () => {
  unlockAudio();
  if (LAB) return practise();
  const greeting = data.farm ? STORY.back(data.farm) : STORY.morning;
  if (set.ready) showReady(greeting);
  else showWiggle(greeting);
};
$('settings').onclick = () => { unlockAudio(); show('setup'); };
$('see-record').onclick = () => { unlockAudio(); showRecord(); };

$('wiggle-now').onclick = () => {
  hush();
  navigator.vibrate?.(1500);
  $('wiggle-now').classList.remove('wiggling');
  void $('wiggle-now').offsetWidth; // restart the animation
  $('wiggle-now').classList.add('wiggling');
};
$('wiggle-yes').onclick = () => { set.mode = 'buzz'; save(); hush(); show('setup'); };
$('wiggle-no').onclick = () => { set.mode = 'sound'; save(); hush(); cheep(true); show('setup'); };
$('setup-done').onclick = () => {
  if (!$('letters').reportValidity()) return; // something was typed, but no letter
  set.ready = true;
  save();
  showReady();
};
$('practise').onclick = practise;
$('more').onclick = () => { unlockAudio(); hush(); show('setup'); };
$('reset').onclick = () => {
  if (!confirm('Clear the farm and the practice record? This cannot be undone.')) return;
  data.farm = 0;
  data.record = {};
  data.spelled = false;
  data.notes = fresh().notes;
  save();
  showRecord();
};

// Every input named after a setting shows it and saves it.
const inputs = [...document.querySelectorAll('[name]')].filter(el => el.name in set);
const NEXT = '<span class="next">Try this next</span> ';
const languages = [...document.querySelectorAll('[name="language"]')];
function showSettings() {
  for (const el of inputs) {
    if (el.type === 'checkbox') el.checked = set[el.name];
    else if (el.type === 'radio') el.checked = set[el.name] === el.value;
    else el.value = set[el.name];
  }
  const bangla = set.chapter === 'bangla';
  for (const el of languages) el.checked = (el.value === 'bangla') === bangla;
  $('levels').hidden = $('own-letters').hidden = bangla;
  $('bangla').hidden = !bangla;
  for (const el of document.querySelectorAll('.voice-only')) el.hidden = !Ear || bangla; // the phone can't hear Bangla answers well
  for (const el of document.querySelectorAll('.next')) el.remove();
  const next = document.querySelector(`[data-place="${nextPlace(data.record, data.spelled)}"]`);
  next?.querySelector('b').insertAdjacentHTML('beforebegin', NEXT);
  next?.closest('.level').querySelector('summary b').insertAdjacentHTML('beforebegin', NEXT);
  $('voice').setAttribute('aria-checked', Boolean(Ear && set.voice));
  setReply();
}

// The big button: Check in a make round; Speak when the voice can hear this round's answer; else Yes.
function setReply() {
  const speak = Boolean(Ear && set.voice) && (!round || round.hear);
  const check = Boolean(round?.make);
  $('reply').dataset.act = check ? 'yes' : speak ? 'voice' : 'yes';
  $('reply-name').textContent = check ? 'Check' : speak ? 'Speak' : 'Yes!';
}
showSettings();
for (const el of inputs) {
  el.addEventListener('change', () => {
    stopCue();
    set[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    save();
    setCaptionLive();
  });
}
for (const el of languages) {
  el.addEventListener('change', () => {
    set.chapter = el.value === 'bangla' ? 'bangla' : 'henhouse';
    set.letters = ''; // typed letters are English and would replace the vowels
    save();
    showSettings();
  });
}
// With the app's voice off, a screen reader should read the story lines instead.
function setCaptionLive() { $('caption').setAttribute('aria-live', set.mute ? 'polite' : 'off'); }
setCaptionLive();

// ---------- Interruptions: never leave the phone buzzing ----------

// Laptops are always wide, so only touch screens count as sideways.
const landscape = matchMedia('(orientation: landscape) and (pointer: coarse)');
function onTurn() {
  sideways = landscape.matches;
  if ($('practice').hidden) return;
  letGo();
  if (sideways) say(lines.upright);
  else if (round) say(lines.start);
}
landscape.addEventListener('change', onTurn);
sideways = landscape.matches;

document.addEventListener('visibilitychange', () => {
  letGo();
  if (document.hidden) return hush();
  if ($('practice').hidden) return;
  stayAwake();
  if (round) say(lines.start); // back from a call: tell the child where to begin
});
addEventListener('blur', letGo);

// ---------- Start ----------

if (LAB) {
  $('lab').hidden = false;
  $('lab-letter').append(...Object.keys(LETTERS).map(letter => new Option(letter, letter, false, letter === 'g')));
  $('lab-letter').onchange = practise;
}
showWelcome();
navigator.serviceWorker?.register('sw.js')
  .then(() => navigator.serviceWorker.ready)
  .then(() => { $('offline').textContent = 'Ready to use offline.'; })
  .catch(() => {}); // not on HTTPS: play online
