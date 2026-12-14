'use strict';
const $ = id => document.getElementById(id);
const LAB = new URLSearchParams(location.search).has('lab'); // the vibration test bench: ?lab

// ---------- Saved on this device only ----------

const KEY = 'braille-coop'; // github.io sites share one localStorage, so the name must be ours
const fresh = () => ({
  farm: 0,
  record: {},
  set: {
    ready: false, mode: 'buzz', chapter: 'henhouse', letters: '', hide: false, quiet: false, mute: false, voice: false,
    pattern: 'entry', gap: '100',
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
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let talk = 0;        // goes up when talking is cut off, so the rest of the lines are dropped
let endLine = null;
let utterance;       // kept here because Chrome drops the events of garbage-collected utterances

function hush() {
  stopListening();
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

// Windows starts with a man's voice, which is wrong for Mother Hen. Where no name matches, she keeps the phone's own voice.
const henVoice = () => synth.getVoices().find(v => v.localService && v.lang.startsWith('en') && /zira|jenny|aria|samantha|karen|female/i.test(v.name));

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
    if (voice === 'hen') utterance.voice = henVoice() ?? null;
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
    if (heard !== round.answer.at(-1)) return say(heard ? STORY.heard(heard) : STORY.unheard); // the answer is 'k' or 'cup 3'
    hush();
    round.answered();
  };
  mine.onerror = e => {
    if (ear !== mine || e.error === 'no-speech' || e.error === 'aborted') return; // onend follows
    setVoice(false); // no permission, no internet or no microphone
    say(STORY.noEar);
  };
  mine.onend = () => { if (ear === mine) say(STORY.unheard); };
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

function onTouch(e) {
  if (sideways) return;
  // Hit-test by position: the browser keeps sending a touch to the element where it started.
  const box = carton.getBoundingClientRect();
  if (tracker.move(e.pointerId, e.clientX, e.clientY, e.timeStamp)) {
    enterCup(cupAt(e.clientX - box.left, e.clientY - box.top, box.width, box.height));
  }
}
function onLift(e) {
  if (e.type === 'pointerup' && e.pointerType === 'mouse') return; // a mouse still hovers after a click
  if (tracker.up(e.pointerId)) enterCup(null);
}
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
    const full = !set.hide && round.dots.includes(i + 1);
    el.firstChild.innerHTML = full ? Art.cup(i + 1, set.chapter) : '';
    el.classList.toggle('empty', !full);
  });
  carton.classList.remove('hatched');
  peek(false);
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
  if (what === 'yes') return round.answered();
  if (what === 'voice') return Ear && listen();
  round.helped = true;
  round.hushable = false;
  if (round.letter) { meet(round.letter).streak = 0; save(); }
  if (what === 'tell') return say(round.tell);
  round.found.clear();
  say(STORY.again);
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

// Plays one carton until the Farmer says Yes or the phone hears the answer. Returns false if the session ended meanwhile.
async function play(next, ...intro) {
  const mine = session;
  // Exploring cuts off the start reminder, but never a chapter intro or "Something changed!"
  round = { found: new Set(), hushable: intro.length === 0, ...next };
  enterCup(null);
  draw();
  say(...intro, STORY.start);
  await new Promise(resolve => { round.answered = resolve; });
  const { letter, helped, reveal = [STORY.yes(letter)] } = round;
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

// A new letter: the child feels it, then hears its name and repeats it. Repeating isn't knowing, so
// this Yes stays out of the record.
async function introduce(letter, ...intro) {
  const done = await play({
    ...feelLetter(letter), letter: null, ask: STORY.introduce(letter, LETTERS[letter]), reveal: [STORY.yes(letter)],
  }, ...intro);
  if (done) meet(letter);
  return done;
}

// A letter the child has met gains one cup, and the child finds which.
async function playChallenge(letter, ...intro) {
  const { base, cup: added } = growsFrom(letter);
  const first = data.record[base] ? play(feelLetter(base), ...intro, STORY.challenge) : introduce(base, ...intro);
  if (!await first) return false;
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
  // Typed letters get the two extra rounds that the Henhouse spends on k, so a four-letter name fits.
  const plan = own.length ? planSession(own, data.record, 7) : planSession(CHAPTERS[chapter], data.record);
  // New Barn and Yard letters are taught as a change to another letter. Typed ones only if the child
  // knows that other letter, so a name isn't taught through letters that aren't in it.
  const isChange = letter => {
    const grows = growsFrom(letter);
    return grows && !data.record[letter] && (!own.length || data.record[grows.base]?.yes > 0);
  };
  const firstLesson = Object.keys(data.record).length === 0;
  // With new letters today, the child should find the rule before hearing it. No rule fits typed letters.
  let intro = own.length ? [] : [plan.some(isChange) ? STORY.welcome[chapter] : STORY[chapter]];
  if (firstLesson) intro.push(STORY.firstLesson);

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
  say(STORY.bedtime, ...(LAPTOP ? [] : [STORY.resume]));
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
  save();
  showRecord();
};

// Every input named after a setting shows it and saves it.
const inputs = [...document.querySelectorAll('[name]')].filter(el => el.name in set);
function showSettings() {
  for (const el of inputs) {
    if (el.type === 'checkbox') el.checked = set[el.name];
    else if (el.type === 'radio') el.checked = set[el.name] === el.value;
    else el.value = set[el.name];
  }
  const voice = Boolean(Ear && set.voice);
  $('voice').setAttribute('aria-checked', voice);
  $('reply').dataset.act = voice ? 'voice' : 'yes';
  $('reply-name').textContent = voice ? 'Speak' : 'Yes!';
}
for (const el of document.querySelectorAll('.voice-only')) el.hidden = !Ear;
showSettings();
for (const el of inputs) {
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
}
showWelcome();
navigator.serviceWorker?.register('sw.js')
  .then(() => navigator.serviceWorker.ready)
  .then(() => { $('offline').textContent = 'Ready to use offline.'; })
  .catch(() => {}); // not on HTTPS: play online
