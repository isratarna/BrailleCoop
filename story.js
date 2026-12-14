'use strict';
// Every line the app says, as [voice, text]. Letters are spoken as "the letter A", because speech
// engines read a lone "a" as the word "uh".
const VOICES = {
  narrator: { pitch: 1, rate: 0.95 },
  chicks: { pitch: 1.8, rate: 1.15 },
  hen: { pitch: 1.25, rate: 0.88 },
  rooster: { pitch: 0.5, rate: 0.95 },
};

const NUMBERS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const chicks = n => `${n} ${n === 1 ? 'chick' : 'chicks'}`;
const cupList = cups => cups.length === 1
  ? `cup ${cups[0]}`
  : `cups ${cups.slice(0, -1).join(', ')} and ${cups[cups.length - 1]}`;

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
  // Used when the visit has new letters, so the child finds the rule before hearing it.
  welcome: {
    barn: ['narrator', 'Welcome to the Barn!'],
    yard: ['narrator', 'Welcome to the Yard!'],
  },

  start: ['narrator', "Start at the top-left corner. That's cup 1!"],
  firstLesson: ['narrator', 'Feel down the left side, 1, 2, 3, then down the right side, 4, 5, 6.'],
  found: n => ['narrator', n === 1 ? 'You found the chick!' : n === 2 ? 'You found both chicks!' : `You found all ${n} chicks!`],
  ask: ['narrator', 'Which letter do the chicks make?'],
  yes: letter => ['narrator', `Yes! The letter ${letter.toUpperCase()}!`],
  hatch: n => ['chicks', `Peep peep! ${NUMBERS[n]} new ${n === 1 ? 'chick' : 'chicks'} for your farm!`],
  again: ['narrator', "The chicks are still sleeping. Let's feel again!"],
  // After a spoken answer. Never "wrong": the phone may have misheard.
  heard: it => ['narrator', `I heard ${it > 0 ? 'cup' : 'the letter'} ${it.toUpperCase()}. Feel again, or say it once more!`],
  unheard: ['narrator', "I didn't catch that. Say it once more!"],
  noEar: ['narrator', "I can't listen right now. Farmer, hold Yes instead."],
  tell: (letter, cups) => ['narrator', `This is the letter ${letter.toUpperCase()}. ${cups.length === 1 ? 'A chick' : 'Chicks'} in ${cupList(cups)}.`],
  introduce: (letter, cups) => ['narrator', `${STORY.tell(letter, cups)[1]} Can you say it?`],

  challenge: ['narrator', 'Here comes a challenge! First, feel a letter you know.'],
  changed: ['narrator', 'Something changed! Which cup is new?'],
  askNew: ['narrator', 'Which cup is new?'],
  tellNew: cup => ['narrator', `The new one is in cup ${cup}.`],
  reveal: {
    3: ['hen', "It's me, Mother Hen! I always sit in cup 3, at the bottom left!"],
    6: ['rooster', 'Cock-a-doodle-doo! I sit in cup 6, at the bottom right!'],
  },
  link: (letter, base, cup) => ['narrator', letter === 'w'
    ? "The letter W came late, after Mother Hen went to bed. It's the letter J, plus the Rooster."
    : cup === 3
      ? `This is the letter ${base.toUpperCase()} from the Henhouse, plus Mother Hen. That's the letter ${letter.toUpperCase()}!`
      : `This is the letter ${base.toUpperCase()} from the Barn, plus the Rooster. That's the letter ${letter.toUpperCase()}!`],

  bedtime: ['narrator', 'The chicks are sleepy. Good night, chicks!'],
  resume: ['narrator', 'Farmer, to turn TalkBack back on, hold both volume keys.'],
};

if (typeof module === 'object') module.exports = { VOICES, STORY };
