<div align="center">

<img src="docs/banner.png" width="880" alt="The Braille Coop welcome screen. The two o's in Coop are eggs. Mother Hen sits above three chicks. The text reads: Feel the chicks, find the letter, together.">

# Braille Coop

**Braille practice for families who can't buy a Braille device, on the Android phone they already have.**

![Price: free](https://img.shields.io/badge/price-free-ffd23f)
![Size: 189 kB](https://img.shields.io/badge/size-189_kB-ffd23f)
![Works offline](https://img.shields.io/badge/works-offline-1c6b74)
![Accessibility: 100](https://img.shields.io/badge/accessibility-100-1c6b74)
![License: MIT](https://img.shields.io/badge/license-MIT-3d2417)

<!-- Add before submitting: **[Try it live](LINK)** · **[Watch the video](LINK)** -->

</div>

Braille Coop turns a phone into an egg carton with six cups, like the six dots of a Braille letter. Where there's a chick, the phone buzzes under the child's finger. The child works out the letter, and the eggs hatch. A parent who can't read a single dot runs the lesson: the answer is on the screen, and **when the child gets stuck, the phone tells the parent why.**

<p align="center"><img src="docs/why.gif" width="820" alt="Animation. The letter is g: cups 1, 2, 4 and 5. A finger feels cups 1, 2, 3 and 4 but never reaches cup 5. The child says: Is it f? The parent holds Again. The child hears: One chick is still hiding. Feel the right side. The parent reads: They haven't felt cup 5 yet. Guide the finger there. The finger finds cup 5, the child says g, and four eggs hatch."></p>

<p align="center"><sub>Without cup 5, a g feels exactly like an f. The phone followed the finger, so it knows what was missed.</sub></p>

Built for AccessED Hacks.

## Why we built it

A blind child learns Braille by practising, and the tools for that cost money. In [one study in Bangladesh](https://www.tbsnews.net/node/1124151), three in four visually impaired students were held back by the cost of assistive technology. Lessons are short even in richer countries: some students in the US get [less than two to three hours](https://www.npr.org/2024/08/19/1198910588/braille-education-teachers-literacy) of Braille teaching a week. The rest has to happen at home, and that usually takes things the family doesn't have:

| Practice at home usually takes | With Braille Coop |
|---|---|
| **A Braille device.** One [buyer's guide](https://www.helenkeller.org/40-cells-to-empowerment-a-comparison-of-five-braille-displays-to-fortify-your-success/) lists 40-cell electronic displays at $1,399 to $3,195. | **$0**, on the Android phone the family already has |
| **An adult who reads Braille,** to say "yes, that's g" and to see what went wrong | **An adult who doesn't.** The phone shows the answer and explains the mistake. |
| **Steady internet, or a subscription** | **One 189 kB download,** smaller than many single photos. Then it works offline, except for the optional voice answers. |

This hits hardest where money is short, and [89% of people with impaired vision](https://pmc.ncbi.nlm.nih.gov/articles/PMC5820628) live in low- and middle-income countries. So **here the cheaper phone is the better one**: a web page can make an Android phone vibrate, but not an iPhone.

Other apps teach Braille letters, use vibration, or work offline. We haven't found another that lets a blind child and an adult who can't read Braille practise together on one ordinary phone, with nothing to buy or install, and then tells that adult *why* a letter was missed.

> Mina is 7 and blind. Her father can't read Braille, and the family shares one Android phone. Last Tuesday she kept saying "f" for "g". He couldn't feel the difference, had nothing printed for her to touch, and could only say "no, try again", so she guessed. Tonight she feels the cups and says "f". He holds **Again**, and his side of the screen says she never reached cup 5. He moves her finger over. "It's g!" Four eggs hatch. *(Mina is a made-up example.)*

## How it works

<table>
<tr>
<td width="25%"><img src="docs/play.gif" width="205" alt="Animation. A finger slides over cups 1 to 6. Rings show the phone buzzing at cups 1, 2, 4 and 5. The app says: You found all 4 chicks! The Farmer holds Yes, the four eggs hatch, and the farm goes from 10 to 14 chicks."></td>
<td width="25%"><img src="docs/challenge.gif" width="205" alt="Animation in the red Barn. The child feels the letter a, in cup 1. Then Mother Hen appears in cup 3 and the app asks: Something changed! Which cup is new? After Yes, it says: This is the letter A from the Henhouse, plus Mother Hen. That's the letter K!"></td>
<td width="25%"><img src="docs/make.gif" width="205" alt="Animation. The carton is empty and the child has to make the letter h. Taps put chicks in cups 1 and 2. Check says: Nearly! One more chick needs a cup. The finger finds cup 5 and taps it. Check says: That's the letter H! Sleep tight, chicks! Three eggs hatch."></td>
<td width="25%"><img src="docs/voice.gif" width="205" alt="Animation. The Farmer switches on the microphone, and the app says that the browser may send the child's voice to Google or Apple. The Yes button becomes Speak. The phone listens, hears the letter e, and two chicks hatch."></td>
</tr>
<tr>
<td><b>Feel it.</b> A chick buzzes, an empty cup gives a soft tap. The child names the letter, and the parent, called the Farmer, holds Yes.</td>
<td><b>Discover the rule.</b> "Something changed! Which cup is new?" The letter a plus cup 3 is k.</td>
<td><b>Make it.</b> Then the child builds a letter from memory, one chick at a time.</td>
<td><b>Or say it to the phone.</b> Voice answers are optional, and off at first.</td>
</tr>
</table>

<sub>All animations are recorded from the real app. The finger, the rings that show the buzz and the side cards were added, and the child's answers were simulated.</sub>

### When the child gets stuck

A teacher would watch the finger. The teacher isn't there, so the phone watches it, and tells each of them what they need:

| What happened | The child hears | The parent reads |
|---|---|---|
| The finger never reached a chick | "One chick is still hiding. Feel the right side." | They haven't felt cup 5 yet. Guide the finger there. |
| Every chick was felt, and the letter has a mirror twin | "Let's feel again. Left side first, then the right side." | Did they say F? It's D's mirror twin. Have them feel the left side first. |
| Every chick was felt, but the name won't come | "The chicks are still sleeping. Let's feel again!" | They found every chick. If the name won't come, hold Tell me. |

The parent's line is never read aloud, so the child isn't told "wrong". It all works offline, with the microphone off.

**Mirror twins** are letters that swap when you flip the carton left to right. There are four pairs: **d and f, e and i, h and j, r and w**. Braille teachers [know these mix-ups well](https://www.pathstoliteracy.org/scratching-your-head-braille-reversals/), and six of the eight letters are in the first ten a child learns.

### The story is the alphabet

Teachers already [use egg cartons to teach Braille](https://www.pathstoliteracy.org/well-just-cracks-me/). Our carton comes with a story, and the story's rules are the real rules of Braille:

<table>
<tr>
<td width="33%"><img src="docs/henhouse.png" width="270" alt="The yellow Henhouse with the letter g: eggs in cups 1, 2, 4 and 5, and cups 3 and 6 empty."></td>
<td width="33%"><img src="docs/barn.png" width="270" alt="The red Barn with the letter q: eggs in cups 1, 2, 4 and 5, and Mother Hen in cup 3."></td>
<td width="33%"><img src="docs/yard.png" width="270" alt="The green Yard with the letter z: eggs in cups 1 and 5, Mother Hen in cup 3 and the Rooster in cup 6."></td>
</tr>
<tr>
<td><b>The Henhouse, a to j</b><br>Chicks hide only in the top four cups.</td>
<td><b>The Barn, k to t</b><br>Add Mother Hen, always in cup 3. So a becomes k, b becomes l, and so on.</td>
<td><b>The Yard, u to z</b><br>Add the Rooster, always in cup 6. So k becomes u. And w came late: it's j plus the Rooster.</td>
</tr>
</table>

The same two birds keep working after z. Add the Rooster to a and it's **ch**. Add him to s and it's **the**. Put a number sign in front of a and it's **1**. So a child learns ten shapes and two birds, and those make **50 signs**: 26 letters, 14 shortcuts and 10 numbers.

<p align="center"><img src="docs/signs.png" width="880" alt="Chart of 40 Braille cells in four rows of ten. Row one: a to j, which are also the numbers 1 to 9 and 0. Row two adds Mother Hen in cup 3: k to t. Row three adds the Rooster in cup 6 as well: u, v, x, y, z, and, for, of, the, with. Row four adds only the Rooster: ch, gh, sh, th, wh, ed, er, ou, ow and w."></p>

## Features

<img src="docs/note.png" width="300" align="right" alt="Note for the teacher. Familiar: a, b, c. Practicing: d, f, g. Discovering: k. Mixed up: D and F, mirror twins, 2 times. Often missed: cup 5, 3 times. This shows what the finger did and what the phone heard. It isn't a test. Below is a button: Share the note.">

**For the parent**
- **A note for the teacher.** The app keeps track of which cups the finger often misses and which letters need work, and turns that into a short message. If voice answers are on, it also lists mirror twins the phone heard mixed up. The parent can share it or copy it. A single slip is left out.
- **Your own lesson.** Type this week's letters, or the child's name, and those become the session.
- **Three big buttons.** **Yes!** hatches the eggs, **Again** explains what went wrong, and **Tell me** says the letter, its cups and its dot numbers, the way a teacher would.
- **What to do next.** "Try this next" marks the next place to play, and the practice record shows each sign as Discovering, Practicing or Familiar.

**For the child**
- **Make a letter.** From the second session on, the last round turns the game around. The child fills the empty carton, and a near miss is "Nearly! One more chick needs a cup." Each empty cup knocks differently, so a blind child can tell where the finger is: a higher knock is the top row, a lower one the bottom row, and the right column clicks twice. It works on a single phone speaker, with no headphones.
- **The phone's edges are the guide.** The cups fill the screen, so cups 1, 2 and 3 run down the left edge and 4, 5 and 6 down the right. The Farmer is told this before practice starts. A cup counts as felt only after the finger stays in it for a moment, so a brush across it doesn't make the phone say "found every chick".
- **Taught before it's tested.** A new letter is felt and named first, and asked for later. Letters that needed help come back first in the next session.
- **Two chicks never feel like one.** There's a short break in the buzz between neighbours. Rewards never buzz, so a buzz always means a dot.
- **A whole cast.** The storyteller, the chicks, a clucking Mother Hen and a crowing Rooster each have their own voice. They go quiet while the child explores.

**For more families**
- **Bangla Braille.** Ten vowels, অ to ঔ, with the story and the parent's hints in Bangla on phones that have a Bangla voice. Bangla has mirror twins too: ই and এ, ও and ঔ.
- **After the alphabet:** words to spell in the Garden, numbers in the Market, and ch, sh, and, the in the Rooster's Shortcuts.
- **Children with some sight:** hide the answer, and the parent holds a button to peek. The hints then name no cup and no letter.
- **Children sensitive to sound:** a quiet mode, softer and without the crack of the eggs.
- **TalkBack users:** spoken and written steps to pause it and bring it back. It can also stay on: find a cup and double-tap it to feel it. That's slower, and each cup is labelled only "Cup 1" to "Cup 6", never full or empty.
- **Phones that can't buzz:** a wiggle check finds out, and the chicks cheep instead.
- All six screens score 100 for accessibility in Lighthouse.

<details>
<summary>And the small things</summary>

- Hatched chicks join the child's farm, and a lullaby ends the session.
- Sessions are short, about eight rounds, in shuffled order.
- Three buzz patterns and three lengths of break.
- On a phone, buttons need a half-second hold, so a child's hand can't press them by accident.
- Voice answers understand "bee", "it's the letter B", "B for ball" and "cup three". If the phone hears another letter, it repeats it back and lets the child try again.
- With the app's own voice off, a screen reader can read the story.
- A resting palm is ignored. The app follows the finger that is exploring.
- The cups never move or change size, in any place.
- The buzz stops when the finger lifts, a call comes in, the app closes or the phone turns sideways. No single buzz lasts over a second.
- During practice the screen stays awake, the app goes fullscreen, and Android's Back and long press do nothing. The Farmer leaves with Finish.
- Turned sideways, the phone asks to be turned back.
- A tap on the Farmer's strip skips the talking.
- A beep tells the child when the phone is listening. If it can't listen, the Yes button comes back. Browsers without speech recognition don't show the voice controls.
- Families who come back hear how many chicks they have, and skip the setup. One button resets the farm and the record.
- Letters with accents work: Zoë practises z, o and e.
- Laptops skip the buzz and TalkBack screens.
- It can be added to the home screen like an app.
- Damaged saved data can't break it.
- It uses Atkinson Hyperlegible, a typeface made for low vision, and shows no animation if the device asks for less.

</details>

### Privacy

There are no accounts and no analytics, and progress stays on the device. The teacher's note goes out only if the parent sends it. The one exception is voice answers. They are off by default. If you turn them on, your browser may send your child's voice to Google or Apple to understand it, and the app says so right there.

## Screenshots

<table>
<tr>
<td width="25%"><img src="docs/words.png" width="200" alt="The green Garden with the letter n: eggs in cups 1, 4 and 5, and Mother Hen in cup 3."></td>
<td width="25%"><img src="docs/numbers.png" width="200" alt="The peach-coloured Market with the number 3: eggs in cups 1 and 4."></td>
<td width="25%"><img src="docs/shortcuts.png" width="200" alt="The dark teal Rooster's Shortcuts with sh: eggs in cups 1 and 4, and the Rooster in cup 6."></td>
<td width="25%"><img src="docs/bangla.png" width="200" alt="The Bangla letter আ: Mother Hen in cup 3 and eggs in cups 4 and 5. The parent's hint is in Bangla, and says that cup 5 hasn't been felt yet."></td>
</tr>
<tr>
<td>The Garden: spell a word</td>
<td>The Market: numbers</td>
<td>Rooster's Shortcuts: sh</td>
<td>Bangla: "Cup 5 hasn't been felt yet. Guide their finger there."</td>
</tr>
<tr>
<td width="25%"><img src="docs/wiggle.png" width="200" alt="The wiggle check. A button with a chick in an egg makes the phone buzz. Below: Yes, it buzzed, or No, use sound."></td>
<td width="25%"><img src="docs/setup.png" width="200" alt="Setup. A choice of English or Bangla Braille, then the levels. Beginner is marked Try this next. Middle is open and shows the Garden and the Market."></td>
<td width="25%"><img src="docs/ready.png" width="200" alt="A sign reads The Henhouse, Mina. Below are three steps for pausing TalkBack, and a Start practice button."></td>
<td width="25%"><img src="docs/bedtime.png" width="200" alt="Bedtime. Mother Hen and two chicks sleep in a nest under the moon. You have 46 chicks on your farm. The practice record starts below."></td>
</tr>
<tr>
<td>Can this phone buzz?</td>
<td>Pick a language and a place</td>
<td>Pause TalkBack and start</td>
<td>Good night, and the record</td>
</tr>
</table>

## Getting started

There's nothing to install or build. Serve the folder with any static server and open http://localhost:8137:

```
python -m http.server 8137
```

| Device | What you get |
|---|---|
| Android, Chrome | Vibration. This is the real experience. |
| iPhone | Sound: the chicks cheep |
| Laptop | Sound: slide the mouse over the cups, or hold keys `1` to `6` |

**On a laptop, try being the child.** Tick "hide the answer" in the setup, close your eyes and slide the mouse over the cups. Name the letter, then hold the peek button to check. `Y` or `Enter` is Yes, `A` is Again, `T` is Tell me, and `V` listens once voice answers are on.

<p><img src="docs/laptop.png" width="700" alt="Braille Coop on a laptop. The egg carton with the letter g is on the left. The Farmer's question, the buttons and the keyboard help are on the right."></p>

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no dependencies, because it has to open fast on a slow phone. The pictures are drawn in code and the sounds are made in the browser, so a family on limited data doesn't download photos or recordings.

### Tech stack

Everything the family uses is already in the phone's browser:

| Built with | What it does here |
|---|---|
| HTML, CSS and JavaScript | The whole app, with nothing to install |
| Vibration API | Turns each raised dot into a buzz |
| Pointer Events | Follow the exploring finger, ignore a resting palm and notice a missed cup |
| Web Speech API | Tells the story aloud and, if switched on, hears the child's answer |
| Web Audio API | Makes every cheep, cluck, crow and lullaby |
| SVG | Draws every chick, hen and barn in code |
| Service worker and web app manifest | Keep it working offline and let it sit on the home screen |
| `localStorage` | Keeps the farm and the practice record on the device |
| Wake Lock, Fullscreen, Web Share and Clipboard APIs | Keep the screen on, keep stray swipes out, and share or copy the teacher's note |

Node.js, Puppeteer, Playwright, axe-core and Lighthouse are used only for testing.

### How a session runs

```mermaid
flowchart LR
  feel["Child feels<br>the six cups"] --> found["All chicks found:<br>which letter?"]
  found --> answer["Child says it"]
  answer --> yes["Farmer holds Yes, or<br>the phone hears it"]
  yes --> hatch["Eggs hatch,<br>chicks join the farm"]
  hatch --> more{"More<br>letters?"}
  more -- "yes" --> feel
  more -- "no" --> make["Child makes<br>a letter"]
  make --> bed["Good night, chicks!"]
  answer -. "not yet" .-> why["Farmer holds Again:<br>the phone checks the<br>finger's path"]
  why -.-> hear["Child hears<br>where to feel"]
  why -.-> read["Farmer reads<br>what was missed"]
  hear -.-> feel
  read -.-> feel
  classDef child fill:#ffd23f,stroke:#3d2417,color:#3d2417
  classDef farmer fill:#1c6b74,stroke:#3d2417,color:#ffffff
  class feel,found,answer,hatch,bed,more,make,hear child
  class yes,why,read farmer
```

### What's in each file

| File | What it holds |
|---|---|
| `letters.js` | Every dot table (letters, numbers, shortcuts, Bangla vowels), the places and the mirror twins |
| `logic.js` | Practice levels, letter choice, finger tracking, matching a spoken answer, the teacher's note |
| `story.js` | Every line, spoken or shown, in English and Bangla |
| `art.js` | Every picture, drawn as SVG |
| `app.js` | Touch, sound, speech and screens |
| `sw.js` | Offline cache |

<details>
<summary>How the code fits together</summary>

The main path through `app.js`, first drawn from a [graphify](https://github.com/safishamsi/graphify) scan. The three yellow functions have the most connections: touch, practice and story.

```mermaid
flowchart TD
  practise["practise()<br>runs a session"] --> introduce["introduce()<br>a new letter"]
  practise --> playChallenge["playChallenge()<br>which cup is new?"]
  practise --> play["play()<br>one round"]
  practise --> makeRound["makeRound()<br>the child makes one"]
  practise --> bedtime["bedtime()"]
  introduce --> play
  playChallenge --> play
  makeRound --> play
  onTouch["onTouch()<br>a finger moves"] --> enterCup["enterCup()<br>a cup is touched"]
  enterCup --> startCue["startCue()<br>buzz or cheep"]
  enterCup --> tap["tap()<br>empty cup"]
  enterCup --> say["say()<br>tells the story"]
  act["act()<br>the Farmer's buttons"] --> say
  act --> againStuck["againStuck()<br>why it went wrong"]
  againStuck --> say
  act --> listen["listen()<br>voice answers"]
  act --> bedtime
  play --> hatchSound["hatchSound()"]
  play --> save["save()<br>on this device"]
  play --> say
  listen --> say
  bedtime --> say
  bedtime --> showRecord["showRecord()"]
  classDef hub fill:#ffd23f,stroke:#3d2417,color:#3d2417,stroke-width:3px
  class play,enterCup,say hub
```

</details>

**What eyes-closed testing on a real phone taught us.** A sighted tester with eyes closed used one Samsung Galaxy A34 (the full log is in [PHONE-TEST.md](PHONE-TEST.md)). No blind child or Braille reader has tried it yet. The A34 kept buzzing after being told to stop, so the app now ends a buzz by playing a 1 ms one over it. A resting palm stole the touch from the finger, so the app learned to follow the touch that really travels. Starting at cup 1, in the top corner, pulled down the notification bar, so practice is fullscreen. And in a full session the app talked too much, so now it says where to start only in the first round, and the eggs don't always hatch with the same words.

### Tests

The tests play whole sessions by touch, mouse and keyboard, in Chrome, Firefox and Safari's engine, with more than 200 browser checks. One of them plays 1,500 random steps of fingers, palms, buttons and interruptions, and makes sure an empty cup never buzzes.

```
node tests/letters.test.js
node tests/logic.test.js
```

The browser tests need Chrome, and the app served on port 8137:

```
cd tests/browser
npm install
npx playwright install webkit firefox
npm test
```

When you change a file, also change `VERSION` in `sw.js`, or phones keep the old copy. Offline use needs HTTPS or localhost. Add `?lab` to the address to compare buzz patterns on any letter. Lab play doesn't change the farm or the record, but the pattern and break you pick stay on.

## Limitations

- This is practice between lessons, not a replacement for physical Braille or a teacher.
- A buzz isn't a bump. The whole phone vibrates, so the child learns where the dots are, not how they feel on paper.
- It hasn't been tested with blind children, Braille readers or TalkBack users yet, and so far on only one Android phone. The cup knocks are untested with eyes closed on a phone.
- It assumes a sighted helper, and TalkBack has to be paused during practice.
- Voice answers usually need internet and can mishear letters that rhyme, such as b, d and e. They don't work in Firefox.
- The hints know where the finger went, not what the child noticed. The practice record and the teacher's note aren't proof of learning.
- The Bangla story needs a Bangla voice on the phone: a Bangladeshi one first, then an Indian one. Without either, it's told in English. Voice answers aren't available in Bangla.
- Letters a–z, numbers 0 to 9, some English contractions and Bangla vowels only: no Bangla consonants, capitals or punctuation.

## What's next

- Test with blind children, Braille readers and teachers, and on the cheapest phones we can find
- An audio mode for the Farmer, so a blind parent can be the helper too
- More Braille codes and places, and more Bangla

## Credits

- Vibration Braille: V-Braille (Jayant, Acuario, Johnson, Hollier and Ladner, ASSETS 2010).
- The egg carton as a Braille cell: [an activity for Braille students](https://www.pathstoliteracy.org/well-just-cracks-me/) on Paths to Literacy.
- The letter table was checked against [liblouis](https://github.com/liblouis/liblouis) (`latinLetterDef6Dots.uti`), and the Words, Numbers and Bangla dot tables against its `en-ueb-g2.ctb` and `bengali.cti`.
- Fonts: [Gabarito](https://github.com/naipefoundry/gabarito) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), both under the SIL Open Font License (see `fonts/`).
- No third-party code in the app. Pictures and sounds were made for this project.

## License

[MIT](LICENSE)
