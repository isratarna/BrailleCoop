'use strict';
const $ = id => document.getElementById(id);
const LAB = new URLSearchParams(location.search).has('lab'); // the vibration test bench: ?lab

// ---------- Saved on this device only ----------

const KEY = 'braille-coop'; // github.io sites share one localStorage, so the name must be ours
const fresh = () => ({
  farm: 0,
  record: {},
  set: {
    ready: false, mode: 'buzz', chapter: 'henhouse', hide: false, quiet: false, mute: false,
    pattern: 'continuous', gap: '100', full: true,
  },
});

const CHOICES = {
  mode: ['buzz', 'sound'],
  chapter: Object.keys(CHAPTERS),
  pattern: ['continuous', 'entry', 'pulse'],
  gap: ['50', '100', '150'],
};

// Takes only what still makes sense, so data from an older version can't break practice.
function load() {
  const start = fresh();
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable: start again */ }
  if (Number.isFinite(saved?.farm)) start.farm = saved.farm;
  for (const letter in LETTERS) {
    const { yes, streak } = saved?.record?.[letter] ?? {};
    if (Number.isFinite(yes) && Number.isFinite(streak)) start.record[letter] = { yes, streak };
  }
  for (const key in start.set) {
    const value = saved?.set?.[key];
    if (CHOICES[key] ? CHOICES[key].includes(value) : typeof value === 'boolean') start.set[key] = value;
  }
  return start;
}
function save() {
  const kept = LAB ? { ...load(), set } : data; // the lab keeps its settings, not its chicks
  try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private mode: play without saving */ }
}

const data = load();
const set = data.set;

// ---------- Speech ----------

const synth = window.speechSynthesis;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let talk = 0;        // goes up when talking is cut off, so the rest of the lines are dropped
let endLine = null;
let utterance;       // kept here because Chrome drops the events of garbage-collected utterances

function hush() {
  talk++;
  const cut = synth && (synth.speaking || synth.pending);
  if (cut) synth.cancel();
  endLine?.();
  return cut;
}

// Says the lines one by one. Resolves when they end, are skipped, or had time to be read.
async function say(...lines) {
  const cut = hush();
  const mine = talk;
  $('caption').textContent = lines[0][1];
  if (cut) await wait(60); // Chrome on Android drops speech queued right after a cancel
  for (const line of lines) {
    if (talk !== mine) return;
    if (CALLS[line[0]]) {
      playNotes(CALLS[line[0]]);
      await wait(1100);
      if (talk !== mine) return;
    }
    await sayLine(line);
  }
}

function sayLine([voice, words]) {
  $('caption').textContent = words;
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
    utterance = Object.assign(new SpeechSynthesisUtterance(words), VOICES[voice], { lang: 'en-US', volume: set.quiet ? 0.6 : 1 });
    utterance.onend = finish;
    utterance.onerror = () => { if (endLine === finish) finishIn(readTime); }; // no voice: leave time to read
    synth.speak(utterance);
  });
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

const BUZZ = {
  continuous: { play: 5000, every: 4000 }, // one long buzz runs out, so renew it
  entry: { play: 200 },
  pulse: { play: Array(20).fill([120, 80]).flat(), every: 4000 },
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
  if (set.mode === 'buzz') navigator.vibrate?.(0);
}

// ---------- The egg carton ----------

const carton = $('carton');
const cups = [1, 2, 3, 4, 5, 6].map(n => {
  const el = document.createElement('div');
  el.innerHTML = `<span class="egg"></span><span class="number">${n}</span>`;
  carton.append(el);
  return el;
});

const tracker = createTracker();
let round = null; // the letter being felt; null while the story is talking between letters
let cup = null;   // the cup the finger is in
let sideways = false;

function enterCup(next) {
  if (next === cup) return;
  const last = cup;
  cup = next;
  stopCue();
  cups.forEach((el, i) => el.classList.toggle('here', i + 1 === cup));
  if (!cup || !round) return;

  if (round.hushable) { hush(); round.hushable = false; } // no talking while the child explores
  if (round.letter) meet(round.letter);
  if (!round.dots.includes(cup)) return tap();

  // Break the buzz between two chicks side by side, so they don't feel like one.
  if (round.dots.includes(last)) cueTimer = setTimeout(startCue, +set.gap);
  else startCue();

  if (round.found.size === round.dots.length) return;
  round.found.add(cup);
  if (round.found.size === round.dots.length) {
    foundSound();
    say(STORY.found(round.dots.length), round.ask);
  }
}

function letGo() {
  tracker.clear();
  enterCup(null);
}

let events = 0;
function onTouch(e) {
  if (sideways) return;
  // Hit-test by position: the browser keeps sending a touch to the element where it started.
  const box = carton.getBoundingClientRect();
  if (tracker.move(e.pointerId, e.clientX, e.clientY, e.timeStamp)) {
    enterCup(cupAt(e.clientX - box.left, e.clientY - box.top, box.width, box.height));
  }
  if (LAB) $('log').textContent = `${e.type} · cup ${cup ?? 'none'} · touches ${tracker.count} · events ${++events}`;
}
function onLift(e) {
  if (e.type === 'pointerup' && e.pointerType === 'mouse') return; // a mouse still hovers after a click
  if (tracker.up(e.pointerId)) enterCup(null);
}
carton.addEventListener('pointerdown', onTouch);
carton.addEventListener('pointermove', onTouch);
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) carton.addEventListener(type, onLift);
$('practice').addEventListener('contextmenu', e => e.preventDefault()); // long presses are part of play

function draw() {
  const bird = n => $(n === 3 ? 'hen' : n === 6 ? 'rooster' : 'chick').content.cloneNode(true);
  cups.forEach((el, i) => {
    const full = !set.hide && round.dots.includes(i + 1);
    el.firstChild.replaceChildren(...(full ? [bird(i + 1)] : []));
    el.classList.toggle('empty', !full);
  });
  carton.classList.remove('hatched');
  peek(false);
  showFarm();
}

const showFarm = () => { $('farm').textContent = `Farm: ${data.farm}`; };

// ---------- The Farmer's strip ----------

function peek(on) {
  $('peek').hidden = !set.hide;
  $('hint').hidden = set.hide;
  $('answer').textContent = round ? (set.hide && !on ? '•••' : `“${round.answer}”`) : '';
}
$('peek').addEventListener('pointerdown', () => peek(true));
$('peek').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') peek(true); });
for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur']) {
  $('peek').addEventListener(type, () => peek(false));
}

function act(what) {
  if (sideways) return;
  if (what === 'bed') return bedtime();
  if (!round) return;
  if (what === 'yes') return round.answered();
  round.helped = true;
  round.hushable = false;
  if (round.letter) { meet(round.letter).streak = 0; save(); }
  if (what === 'tell') return say(round.tell);
  round.found.clear();
  say(STORY.again);
}

const HOLD = 500; // must match the fill time in style.css
for (const button of document.querySelectorAll('.hold')) {
  let timer, pointer;
  const release = () => { clearTimeout(timer); button.classList.remove('holding'); };
  button.addEventListener('pointerdown', e => {
    release();
    pointer = e.pointerType;
    if (pointer === 'mouse') return;
    button.classList.add('holding');
    timer = setTimeout(() => { release(); act(button.dataset.act); }, HOLD);
  });
  button.addEventListener('pointermove', e => { // a hand brushing across the strip isn't a hold
    const box = button.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) release();
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, release);
  // The hold protects against a child's hand. A mouse, a key press or a screen reader acts at once.
  button.addEventListener('click', e => { if (e.detail === 0 || pointer === 'mouse') act(button.dataset.act); });
}
$('strip').addEventListener('pointerdown', hush); // a tap skips the talking
// A mouse click leaves the keyboard focus alone, so Enter still means Yes afterwards.
$('strip').addEventListener('mousedown', e => { if (e.target.matches('button')) e.preventDefault(); });

// Laptop fallback: 1–6 touch a cup while the key is down.
const KEYS = { y: 'yes', enter: 'yes', a: 'again', t: 'tell' };
addEventListener('keydown', e => {
  if ($('practice').hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('select')) return;
  if (/^[1-6]$/.test(e.key)) return enterCup(+e.key);
  const what = KEYS[e.key.toLowerCase()];
  if (!what || (e.key === 'Enter' && e.target.matches('button'))) return; // the button handles its own Enter
  act(what);
});
addEventListener('keyup', e => { if (+e.key === cup) enterCup(null); });

// ---------- Story and progress ----------

function meet(letter) {
  if (!data.record[letter]) {
    data.record[letter] = { yes: 0, streak: 0 };
    save();
  }
  return data.record[letter];
}

let session = 0; // goes up when a session starts or ends, so an old one knows to stop

// Plays one carton until the Farmer says Yes. Returns false if the session ended meanwhile.
async function play(next, ...intro) {
  const mine = session;
  // Exploring cuts off the start reminder, but never a chapter intro or "Something changed!"
  round = { found: new Set(), hushable: intro.length === 0, ...next };
  enterCup(null);
  draw();
  say(...intro, STORY.start);
  await new Promise(resolve => { round.answered = resolve; });
  const { letter, helped, reveal = [] } = round;
  const n = round.dots.length;
  round = null;
  enterCup(null);

  if (letter) {
    const entry = meet(letter);
    entry.yes++;
    entry.streak = helped ? 0 : entry.streak + 1;
  }
  data.farm += n;
  save();
  hush();
  hatchSound();
  carton.classList.add('hatched');
  showFarm();
  await wait(800);
  if (session !== mine) return false;
  await say(...reveal, STORY.hatch(n));
  return session === mine;
}

const feelLetter = letter => ({
  letter, dots: LETTERS[letter], answer: letter, ask: STORY.ask, tell: STORY.tell(letter, LETTERS[letter]),
});

// A letter the child knows gains one cup, and the child finds which.
async function playChallenge(letter, ...intro) {
  const { base, cup: added } = growsFrom(letter);
  if (!await play(feelLetter(base), ...intro, STORY.challenge)) return false;
  const done = await play({
    dots: LETTERS[letter], answer: `cup ${added}`, ask: STORY.askNew, tell: STORY.tellNew(added),
    reveal: [STORY.reveal[added], STORY.link(letter, base, added)],
  }, STORY.changed);
  if (done) meet(letter); // met, but the Farmer hasn't said Yes to the letter itself
  return done;
}

async function practise() {
  const mine = ++session;
  show('practice');
  if (set.full && matchMedia('(pointer: coarse)').matches) {
    // Fullscreen keeps Android's edge swipes away from cup 1 and allows the portrait lock.
    document.documentElement.requestFullscreen?.()
      .then(() => screen.orientation.lock('portrait')).catch(() => {});
  } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  stayAwake();
  if (LAB) {
    while (session === mine) await play(feelLetter($('lab-letter').value));
    return;
  }

  const { chapter } = set;
  const isNew = letter => growsFrom(letter) && !data.record[letter];
  const plan = planSession(CHAPTERS[chapter], data.record, isNew);
  const firstLesson = Object.keys(data.record).length === 0;
  // With new letters today, the child should find the rule before hearing it.
  let intro = [plan.some(isNew) ? STORY.welcome[chapter] : STORY[chapter]];
  if (firstLesson) intro.push(STORY.firstLesson);

  for (const letter of plan) {
    const next = isNew(letter) ? playChallenge(letter, ...intro) : play(feelLetter(letter), ...intro);
    if (!await next) return;
    intro = [];
  }
  if (chapter === 'henhouse' && data.record.a?.yes && !await playChallenge('k')) return;
  bedtime();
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
  say(STORY.bedtime, STORY.resume);
}

function showRecord() {
  $('farm-total').textContent = STORY.farm(data.farm);
  const met = Object.keys(LETTERS).filter(letter => data.record[letter]);
  $('record').replaceChildren(...met.map(letter => {
    const row = document.createElement('tr');
    row.innerHTML = `<th scope="row">${letter}</th><td><span class="cell" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(n => `<i class="${LETTERS[letter].includes(n) ? 'on' : ''}"></i>`).join('')}</span>${LETTERS[letter].join(', ')}</td><td>${levelOf(data.record[letter])}</td>`;
    return row;
  }));
  show('summary');
}

// ---------- Screens ----------

function show(id) {
  const leavingPractice = document.body.dataset.screen === 'practice';
  if (id !== history.state?.id) history[leavingPractice ? 'replaceState' : 'pushState']({ id }, '');
  for (const section of document.querySelectorAll('section')) section.hidden = section.id !== id;
  document.body.dataset.screen = id;
  $(id).querySelector('h1').focus();
  scrollTo(0, 0);
}

// Android's Back goes to the previous screen. During practice it does nothing, because a child's
// finger sliding in from the edge triggers it too; the Farmer leaves with Bedtime.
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
  $('change').hidden = !set.ready;
  $('see-record').hidden = !played;
}

function showWiggle(...greeting) { show('wiggle'); say(...greeting, STORY.place, STORY.wiggle); }
function showReady(...greeting) { show('ready'); say(...greeting, STORY.pause); }

$('start').onclick = () => {
  unlockAudio();
  if (LAB) return practise();
  const greeting = data.farm ? STORY.back(data.farm) : STORY.morning;
  if (set.ready) showReady(greeting);
  else showWiggle(greeting);
};
$('change').onclick = () => { unlockAudio(); showWiggle(); };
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
$('setup-done').onclick = () => { set.ready = true; save(); showReady(); };
$('practise').onclick = practise;
$('more').onclick = () => { unlockAudio(); hush(); show('setup'); };
$('reset').onclick = () => {
  if (!confirm('Clear the farm and the practice record? This cannot be undone.')) return;
  data.farm = 0;
  data.record = {};
  save();
  showRecord();
};

// Every input named after a setting loads it and saves it.
for (const el of document.querySelectorAll('[name]')) {
  if (!(el.name in set)) continue;
  if (el.type === 'checkbox') el.checked = set[el.name];
  else if (el.type === 'radio') el.checked = set[el.name] === el.value;
  else el.value = set[el.name];
  el.addEventListener('change', () => {
    stopCue();
    set[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    save();
    setCaptionLive();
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
  if (sideways) say(STORY.upright);
  else if (round) say(STORY.start);
}
landscape.addEventListener('change', onTurn);
sideways = landscape.matches;

document.addEventListener('visibilitychange', () => {
  letGo();
  if (document.hidden) return hush();
  if ($('practice').hidden) return;
  stayAwake();
  if (round) say(STORY.start); // back from a call: tell the child where to begin
});
addEventListener('blur', letGo);

// ---------- Start ----------

if (LAB) {
  $('lab').hidden = false;
  $('lab-letter').append(...Object.keys(LETTERS).map(letter => new Option(letter, letter, false, letter === 'g')));
  $('lab-letter').onchange = practise;
  document.querySelector('[name=full]').addEventListener('change', practise);
}
showWelcome();
navigator.serviceWorker?.register('sw.js')
  .then(() => navigator.serviceWorker.ready)
  .then(() => { $('offline').textContent = 'Ready to use offline.'; })
  .catch(() => {}); // not on HTTPS: play online
