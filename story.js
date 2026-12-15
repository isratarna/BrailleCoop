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
  // turn is the round's number in the session, so rounds don't all end with the same words.
  hatch: (n, turn = 0) => ['chicks', [
    `Peep peep! ${COUNT[n]} new ${n === 1 ? 'chick' : 'chicks'} for your farm!`,
    `Crack! ${COUNT[n]} new ${n === 1 ? 'chick has' : 'chicks have'} hatched!`,
    `Peep! ${COUNT[n]} more ${n === 1 ? 'chick' : 'chicks'} on the farm!`,
  ][turn % 3]],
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
// Spoken lines spell the cup numbers out, so the voice can't misread a digit. The Farmer's lines use digits.
const bnCups = cups => listOf(cups.map(n => ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়'][n]), 'আর');
const bnDigits = cups => listOf(cups.map(n => '০১২৩৪৫৬'[n]), 'আর');
const bnSide = cups => ({ left: 'বাম পাশে', right: 'ডান পাশে', both: 'দুই পাশেই' })[sideOf(cups)];
const bn = text => ['bangla', text];
const BANGLA_STORY = {
  ...STORY,
  upright: bn('ফোনটা সোজা করে ধরো।'),
  bangla: bn('চলো, লুকোচুরি খেলি! মুরগির ছানারা লুকিয়ে আছে, তুমি ওদের খুঁজে বের করো।'),
  start: bn('সবার উপরে, বাম পাশের ঘর থেকে শুরু করো। ওটা এক নম্বর ঘর।'),
  firstLesson: bn('বাম পাশ দিয়ে আঙুল নামাও: এক, দুই, তিন। এবার ডান পাশ দিয়ে: চার, পাঁচ, ছয়।'),
  found: n => bn(n === 1 ? 'এই তো, ছানাটাকে পেয়ে গেছ!' : 'বাহ, সব ছানা পেয়ে গেছ!'),
  ask: () => bn('বলো তো, এটা কোন অক্ষর?'),
  yes: sign => bn(`একদম ঠিক! এটা ${BANGLA_NAME[sign]}।`),
  hatch: (n, turn = 0) => bn([
    `ডিম ফুটেছে! ${bnCount[n]} নতুন ছানা এসেছে তোমার খামারে।`,
    `তোমার খামারে আরও ${bnCount[n]} ছানা এসেছে!`,
    `কী মজা! আরও ${bnCount[n]} ছানা পেলে তুমি।`,
  ][turn % 3]),
  again: bn('ডিম এখনও ফোটেনি। চলো, আরেকবার ছুঁয়ে দেখি!'),
  tell: (sign, cups) => bn(`এটা ${BANGLA_NAME[sign]}। ছানা আছে ${bnCups(cups)} নম্বর ঘরে।`),
  dots: cups => bn(`ব্রেইলে একে বলে ডট ${bnCups(cups)}।`),
  introduce: (sign, cups) => bn(`${BANGLA_STORY.tell(sign, cups)[1]} এবার তুমি বলো তো!`),
  hiding: cups => bn(`${bnCount[cups.length]} ছানা এখনও লুকিয়ে আছে! ${bnSide(cups)} খোঁজো তো।`),
  leftFirst: bn('চলো, আবার ছুঁয়ে দেখি। আগে বাম পাশ, তারপর ডান পাশ।'),
  farmerMissed: cups => `${bnDigits(cups)} নম্বর ঘর এখনও ছোঁয়া হয়নি। ওর আঙুলটা সেখানে নিয়ে যান।`,
  farmerTwin: (sign, twin) => `${twin} বলেছে? ${twin} আর ${sign} আয়নার মতো উল্টো। আগে বাম পাশটা ছুঁতে বলুন।`,
  farmerName: 'সব ছানাই পেয়েছে। নামটা মনে না এলে "Tell me" চেপে ধরুন।',
  farmerMissedHidden: 'এখনও সব ছানা খুঁজে পায়নি।',
  farmerTwinHidden: 'এই অক্ষরের একটা উল্টো জোড়া আছে। আগে বাম পাশটা ছুঁতে বলুন।',
  make: sign => bn(`ছানাদের ঘুমের সময় হয়েছে! ওদের শুইয়ে ${BANGLA_NAME[sign]} বানাও তো।`),
  makeHow: bn('আঙুল দিয়ে ঘর খোঁজো। ছানাকে শোয়াতে একবার টোকা দাও, তুলে নিতে আরেকবার।'),
  chickIn: cup => bn(`${bnCups([cup])} নম্বর ঘরে ছানা শুয়ে পড়েছে।`),
  chickOut: cup => bn(`${bnCups([cup])} নম্বর ঘর থেকে ছানা উঠে গেছে।`),
  made: sign => bn(`দারুণ! ${BANGLA_NAME[sign]} হয়ে গেছে। ছানারা এবার আরামে ঘুমাবে।`),
  makeMissing: n => bn(`আর একটু! আরও ${bnCount[n]} ছানাকে শোয়াতে হবে।`),
  makeExtra: n => bn(`আর একটু! ${bnCount[n]} ছানা অন্য ঘরে ঘুমাতে চায়।`),
  farmerMake: (missing, extra) => [missing.length && `ছানা লাগবে: ${bnDigits(missing)}।`, extra.length && `ছানা লাগবে না: ${bnDigits(extra)}।`].filter(Boolean).join(' '),
  bedtime: bn('অনেক খেলা হলো! ছানারা এবার ঘুমাবে। শুভরাত্রি!'),
};

if (typeof module === 'object') module.exports = { VOICES, STORY, BANGLA_STORY, nameOf };
