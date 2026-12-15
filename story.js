'use strict';
// Every line the app says, as [voice, text]. Letters are spoken as "the letter A", because speech
// engines read a lone "a" as the word "uh". Lines that start with farmer are shown, never spoken.
const VOICES = {
  narrator: { pitch: 1, rate: 0.95 },
  chicks: { pitch: 1.8, rate: 1.15 },
  hen: { pitch: 1.25, rate: 0.88 },
  rooster: { pitch: 0.5, rate: 0.95 },
  bangla: { pitch: 1, rate: 0.9, lang: 'bn-BD' },
};

const { kindOf: kind, LETTERS: ABC, CONTRACTIONS: SHORT, NUMBERS: DIGITS } =
  typeof module === 'object' ? require('./letters.js') : { kindOf, LETTERS, CONTRACTIONS, NUMBERS };

const COUNT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const chicks = n => `${n} ${n === 1 ? 'chick' : 'chicks'}`;
const listOf = (items, and = 'and') => items.length === 1 ? `${items[0]}` : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`;
const cupList = cups => `${cups.length === 1 ? 'cup' : 'cups'} ${listOf(cups)}`;
const sideOf = cups => cups.every(n => n < 4) ? 'left' : cups.every(n => n > 3) ? 'right' : 'both';

const HEARD_IN = { ch: 'chick', gh: 'laugh', sh: 'sheep', th: 'feather', wh: 'wheat', ed: 'fed', er: 'farmer', ou: 'mouse', ow: 'cow' };
const BANGLA_SOUND = { অ: 'aw', আ: 'aa', ই: 'short ee', ঈ: 'long ee', উ: 'short oo', ঊ: 'long oo', এ: 'ay', ঐ: 'oy', ও: 'oh', ঔ: 'oh-oo' };
const nameOf = sign => ({
  letter: () => `the letter ${sign.toUpperCase()}`,
  number: () => `the number ${sign}`,
  contraction: () => HEARD_IN[sign] ? `the sign for ${[...sign.toUpperCase()].join(' ')}, as in ${HEARD_IN[sign]}` : `the sign for "${sign}"`,
  bangla: () => `the Bangla letter ${BANGLA_SOUND[sign]}`,
})[kind(sign)]();
const shown = sign => sign in ABC ? sign.toUpperCase() : sign; // on the Farmer's strip

const STORY = {
  morning: ['narrator', "Good morning, Chick Finder! Let's find some chicks."],
  farm: n => `You have ${chicks(n)} on your farm.`,
  back: n => ['narrator', `Welcome back! ${STORY.farm(n)}`],
  place: ['narrator', 'Farmer, lay the phone flat on a table, upright, with the top away from your child.'],
  wiggle: ['narrator', 'Put your finger on the screen. Can you feel a chick wiggle?'],
  pause: ['narrator', 'Farmer, pause TalkBack now. Hold both volume keys for three seconds.'],
  upright: ['narrator', 'Turn the phone upright.'],

  henhouse: ['narrator', 'In the Henhouse, chicks only hide in the top four cups.'],
  barn: ['narrator', 'In the Barn, Mother Hen always sits in cup 3, at the bottom left.'],
  yard: ['narrator', 'In the Yard, the Rooster always sits in cup 6, at the bottom right.'],
  words: ['narrator', 'Today the chicks can spell! Feel each letter, then guess the word.'],
  numbers: ['narrator', 'After the number sign, the letters A to J turn into numbers.'],
  shortcuts: ['narrator', 'The Rooster knows shortcuts. He joins a letter, and it becomes something new.'],
  bangla: ['narrator', "Let's find some Bangla letters!"],
  // Used when the visit has new letters, so the child finds the rule before hearing it.
  welcome: {
    barn: ['narrator', 'Welcome to the Barn!'],
    yard: ['narrator', 'Welcome to the Yard!'],
    shortcuts: ['narrator', "Welcome to the Rooster's Shortcuts!"],
  },

  start: ['narrator', "Start at the top-left corner. That's cup 1!"],
  firstLesson: ['narrator', 'Feel down the left side, 1, 2, 3, then down the right side, 4, 5, 6.'],
  found: n => ['narrator', n === 1 ? 'You found the chick!' : n === 2 ? 'You found both chicks!' : `You found all ${n} chicks!`],
  ask: sign => ['narrator', `Which ${{ letter: 'letter', number: 'number', contraction: 'sign', bangla: 'Bangla letter' }[kind(sign)]} do the chicks make?`],
  yes: sign => ['narrator', `Yes! ${nameOf(sign).replace(/^t/, 'T')}!`],
  hatch: n => ['chicks', `Peep peep! ${COUNT[n]} new ${n === 1 ? 'chick' : 'chicks'} for your farm!`],
  again: ['narrator', "The chicks are still sleeping. Let's feel again!"],
  // After a spoken answer. Never "wrong": the phone may have misheard.
  heard: what => ['narrator', `I heard ${what}. Feel again, or say it once more!`],
  unheard: ['narrator', "I didn't catch that. Say it once more!"],
  noEar: ['narrator', "I can't listen right now. Farmer, hold Yes instead."],
  tell: (sign, cups) => ['narrator', `This is ${nameOf(sign)}. ${cups.length === 1 ? 'A chick' : 'Chicks'} in ${cupList(cups)}.`],
  dots: cups => ['narrator', cups.length === 1 ? `Your teacher calls it dot ${cups[0]}.` : `Your teacher calls them dots ${listOf(cups)}.`],
  introduce: (sign, cups) => ['narrator', `${STORY.tell(sign, cups)[1]} Can you say it?`],

  // Why the child got stuck. The child hears where to feel; the Farmer reads what happened.
  hiding: cups => ['narrator', `${cups.length === 1 ? 'One chick is' : `${COUNT[cups.length]} chicks are`} still hiding. Feel ${sideOf(cups) === 'both' ? 'both sides' : `the ${sideOf(cups)} side`}.`],
  leftFirst: ['narrator', "Let's feel again. Left side first, then the right side."],
  farmerMissed: cups => `They haven't felt ${cupList(cups)} yet. Guide the finger there.`,
  farmerTwin: (sign, twin) => `Did they say ${shown(twin)}? It's ${shown(sign)}'s mirror twin. Have them feel the left side first.`,
  farmerName: "They found every chick. If the name won't come, hold Tell me.",
  // The same, for "hide the answer".
  farmerMissedHidden: "They haven't felt every chick yet.",
  farmerTwinHidden: 'This one has a mirror twin. Have them feel the left side first.',

  challenge: ['narrator', 'Here comes a challenge! First, feel a letter you know.'],
  changed: ['narrator', 'Something changed! Which cup is new?'],
  askNew: ['narrator', 'Which cup is new?'],
  tellNew: cup => ['narrator', `The new one is in cup ${cup}.`],
  reveal: {
    3: ['hen', "It's me, Mother Hen! I always sit in cup 3, at the bottom left!"],
    6: ['rooster', 'Cock-a-doodle-doo! I sit in cup 6, at the bottom right!'],
  },
  link: (sign, base, cup) => ['narrator', sign === 'w'
    ? "The letter W came late, after Mother Hen went to bed. It's the letter J, plus the Rooster."
    : sign in SHORT
      ? `The letter ${base.toUpperCase()}, plus the Rooster. That's ${nameOf(sign)}!`
      : cup === 3
        ? `This is the letter ${base.toUpperCase()} from the Henhouse, plus Mother Hen. That's the letter ${sign.toUpperCase()}!`
        : `This is the letter ${base.toUpperCase()} from the Barn, plus the Rooster. That's the letter ${sign.toUpperCase()}!`],

  numberSign: ['narrator', 'This is the number sign. It means a number comes next. Can you say "number"?'],
  numberSignYes: ['narrator', 'Yes! Now the chicks can count!'],
  wasLetter: number => ['narrator', `Without the number sign, it's the letter ${Object.keys(ABC).find(l => ABC[l] === DIGITS[number]).toUpperCase()}.`],

  newWord: word => ['narrator', `Here comes a word with ${word.length} letters!`],
  spell: word => ['narrator', `${[...word.toUpperCase()].join(', ')}. What word is that?`],
  spelled: word => ['chicks', `Peep! We spelled ${word}!`],

  // The last round: the child makes a sign, and the app checks it.
  make: sign => ['hen', `Help me tuck the chicks in! Make ${nameOf(sign)}.`],
  makeHow: ['narrator', 'Slide to find a cup. Tap it to put a chick in, or to take it out.'],
  chickIn: cup => ['narrator', `Cup ${cup}, chick in.`],
  chickOut: cup => ['narrator', `Cup ${cup}, empty.`],
  made: sign => ['hen', `That's ${nameOf(sign)}! Sleep tight, chicks!`],
  makeMissing: n => ['narrator', `Nearly! ${n === 1 ? 'One more chick needs' : `${COUNT[n]} more chicks need`} a cup.`],
  makeExtra: n => ['narrator', `Nearly! ${n === 1 ? 'One chick wants' : `${COUNT[n]} chicks want`} to sleep somewhere else.`],
  farmerMake: (missing, extra) => [missing.length && `Still empty: ${cupList(missing)}.`, extra.length && `Not needed: ${cupList(extra)}.`].filter(Boolean).join(' '),

  bedtime: ['narrator', 'The chicks are sleepy. Good night, chicks!'],
  resume: ['narrator', 'Farmer, to turn TalkBack back on, hold both volume keys.'],
};

// The same lines in Bangla, for the Bangla vowels on a phone with a Bangla voice. Anything missing
// here is said in English.
const BANGLA_NAME = { অ: 'স্বরে অ', আ: 'স্বরে আ', ই: 'হ্রস্ব ই', ঈ: 'দীর্ঘ ঈ', উ: 'হ্রস্ব উ', ঊ: 'দীর্ঘ ঊ', এ: 'এ', ঐ: 'ঐ', ও: 'ও', ঔ: 'ঔ' };
const bnCount = ['', 'একটা', 'দুইটা', 'তিনটা', 'চারটা', 'পাঁচটা', 'ছয়টা'];
const bnCups = cups => listOf(cups.map(n => '০১২৩৪৫৬'[n]), 'আর');
const bnSide = cups => ({ left: 'বাঁ দিকে', right: 'ডান দিকে', both: 'দুই দিকেই' })[sideOf(cups)];
const bn = text => ['bangla', text];
const BANGLA_STORY = {
  ...STORY,
  upright: bn('ফোনটা সোজা করে ধরো।'),
  bangla: bn('চলো, ছানাদের সাথে বাংলা স্বরবর্ণ খুঁজি!'),
  start: bn('উপরের বাঁ কোণ থেকে শুরু করো। ওটা ১ নম্বর ঘর!'),
  firstLesson: bn('আগে বাঁ দিকে ১, ২, ৩, তারপর ডান দিকে ৪, ৫, ৬ ছুঁয়ে দেখো।'),
  found: n => bn(n === 1 ? 'ছানাটা পেয়ে গেছ!' : `${bnCount[n]} ছানাই পেয়ে গেছ!`),
  ask: () => bn('ছানারা মিলে কোন অক্ষর বানিয়েছে?'),
  yes: sign => bn(`হ্যাঁ! এটা ${BANGLA_NAME[sign]}!`),
  hatch: n => bn(`চিঁ চিঁ! তোমার খামারে আরও ${bnCount[n]} ছানা!`),
  again: bn('ছানারা এখনও ঘুমাচ্ছে। চলো, আবার ছুঁয়ে দেখি!'),
  tell: (sign, cups) => bn(`এটা ${BANGLA_NAME[sign]}। ছানা আছে ${bnCups(cups)} নম্বর ঘরে।`),
  dots: cups => bn(`ব্রেইলে এটা ডট ${bnCups(cups)}।`),
  introduce: (sign, cups) => bn(`${BANGLA_STORY.tell(sign, cups)[1]} এবার তুমি বলো!`),
  hiding: cups => bn(`${bnCount[cups.length]} ছানা এখনও লুকিয়ে আছে। ${bnSide(cups)} খোঁজো।`),
  leftFirst: bn('আবার ছুঁয়ে দেখো। আগে বাঁ দিক, তারপর ডান দিক।'),
  farmerMissed: cups => `${bnCups(cups)} নম্বর ঘর এখনও ছোঁয়নি। আঙুলটা ওখানে নিয়ে যান।`,
  farmerTwin: (sign, twin) => `${twin} বলেছে? ওটা ${sign}-এর উল্টো জোড়া। আগে বাঁ দিকটা ছুঁতে বলুন।`,
  farmerName: 'সব ছানা পেয়েছে। নামটা মনে না পড়লে Tell me চেপে ধরুন।',
  farmerMissedHidden: 'সব ছানা এখনও ছোঁয়নি।',
  farmerTwinHidden: 'এটার একটা উল্টো জোড়া আছে। আগে বাঁ দিকটা ছুঁতে বলুন।',
  make: sign => bn(`চলো, ছানাদের ঘুম পাড়াই! ${BANGLA_NAME[sign]} বানাও।`),
  makeHow: bn('আঙুল বুলিয়ে ঘর খোঁজো। টোকা দিলে ছানা ঢুকবে, আবার দিলে বেরোবে।'),
  chickIn: cup => bn(`${bnCups([cup])} নম্বর ঘরে ছানা।`),
  chickOut: cup => bn(`${bnCups([cup])} নম্বর ঘর খালি।`),
  made: sign => bn(`এটাই ${BANGLA_NAME[sign]}! শুভরাত্রি, ছানারা!`),
  makeMissing: n => bn(`আর একটু! আরও ${bnCount[n]} ছানার ঘর লাগবে।`),
  makeExtra: n => bn(`আর একটু! ${bnCount[n]} ছানা অন্য ঘরে ঘুমাতে চায়।`),
  farmerMake: (missing, extra) => [missing.length && `এখনও খালি: ${bnCups(missing)}।`, extra.length && `লাগবে না: ${bnCups(extra)}।`].filter(Boolean).join(' '),
  bedtime: bn('ছানাদের ঘুম পেয়েছে। শুভরাত্রি, ছানারা!'),
};

if (typeof module === 'object') module.exports = { VOICES, STORY, BANGLA_STORY, nameOf };
