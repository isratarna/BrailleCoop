<div align="center">

<img src="docs/banner.png" width="880" alt="The Braille Coop welcome screen. The two o's in Coop are eggs. Mother Hen sits above three chicks. The text reads: Feel the chicks, find the letter, together.">

# Braille Coop

**A blind child feels the letter. A parent who can't read Braille helps them learn it.**

![App size: 148 kB](https://img.shields.io/badge/app_size-148_kB-ffd23f)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-ffd23f)
![Browser checks: 174 passing](https://img.shields.io/badge/browser_checks-174_passing-1c6b74)
![Lighthouse accessibility: 100](https://img.shields.io/badge/accessibility-100-1c6b74)
![License: MIT](https://img.shields.io/badge/license-MIT-3d2417)

<!-- Add before submitting: **[Try it live](LINK)** · **[Watch the video](LINK)** -->

[How it helps](#how-it-helps) · [See it work](#see-it-work) · [What's different](#whats-different) · [Features](#every-feature) · [Numbers](#the-numbers) · [How it's built](#how-its-built) · [Run it](#run-it) · [Limits](#limits)

</div>

Braille Coop turns the family's phone into an egg carton. Six cups, like the six dots of a Braille letter. Where there is a chick, the phone buzzes under the child's finger. The child names the letter, the eggs hatch, and the parent, who plays the Farmer, sees the answer on screen.

Built for **AccessED Hacks**. Free, no account, nothing to install, and after one visit it works offline, except for the optional voice answers.

## How it helps

- **Lessons are short.** The US has a national shortage of qualified Braille teachers, and some students get [less than two to three hours](https://www.npr.org/2024/08/19/1198910588/braille-education-teachers-literacy) of Braille teaching a week.
- **Practice at home needs someone to say "yes, that's g".** A parent who can't read Braille can't say it.
- **Sighted adults find Braille hard to keep up.** [Fourteen educators who learned it as adults](https://arxiv.org/html/2512.03398) described too little exposure, too little time, and a need for engaging tools. The study didn't interview parents. We think many face the same wall.

Mina is a made-up example. She is 7 and blind, and her dad doesn't know Braille.

| | Before | With Braille Coop |
|---|---|---|
| **Mina** | Feels a letter, and nobody can tell her if she's right | Feels four chicks, shouts "g!", and hears them hatch |
| **Dad** | Wants to help, but can't read the dots | Sees **g** and its dots on screen, and holds **Yes!** |
| **Her teacher** | Doesn't know what happened between lessons | Can look at the practice record, letter by letter |
| **The cost** | An app to install, a subscription or a kit | A link, on the phone they already have |

## See it work

<table>
<tr>
<th width="33%">1. Feel, name, hatch</th>
<th width="33%">2. Discover a rule</th>
<th width="33%">3. Say it to the phone</th>
</tr>
<tr>
<td><img src="docs/play.gif" width="270" alt="Animation. A finger slides over cups 1 to 6. Rings show the phone buzzing at cups 1, 2, 4 and 5. The app says: You found all 4 chicks! The Farmer holds Yes, the four eggs hatch, and the farm goes from 10 to 14 chicks."></td>
<td><img src="docs/challenge.gif" width="270" alt="Animation in the red Barn. The child feels the letter a, in cup 1. Then Mother Hen appears in cup 3 and the app asks: Something changed! Which cup is new? After Yes, it says: This is the letter A from the Henhouse, plus Mother Hen. That's the letter K!"></td>
<td><img src="docs/voice.gif" width="270" alt="Animation. The Farmer switches on the microphone, and the app says that the browser may send the child's voice to Google or Apple. The Yes button becomes Speak. The phone listens, hears the letter e, and two chicks hatch."></td>
</tr>
<tr>
<td>The phone buzzes on a chick. An empty cup gives a soft tap.</td>
<td>The letter a plus cup 3 is k. The child finds the change before hearing the rule.</td>
<td>Optional and off at first. The app says where the voice goes.</td>
</tr>
</table>

Recorded from the real app. The circle (the finger) and its rings (the buzz) were added so you can see them, and the spoken letter was simulated.

## The story is the lesson

Teachers already [use egg cartons to teach the Braille cell](https://www.pathstoliteracy.org/well-just-cracks-me/). We gave the carton a story, and each place in it teaches a true rule of Braille.

<table>
<tr>
<td width="33%"><img src="docs/henhouse.png" width="270" alt="The yellow Henhouse with the letter g: eggs in cups 1, 2, 4 and 5, and cups 3 and 6 empty."></td>
<td width="33%"><img src="docs/barn.png" width="270" alt="The red Barn with the letter q: eggs in cups 1, 2, 4 and 5, and Mother Hen in cup 3."></td>
<td width="33%"><img src="docs/yard.png" width="270" alt="The green Yard with the letter z: eggs in cups 1 and 5, Mother Hen in cup 3 and the Rooster in cup 6."></td>
</tr>
<tr>
<td><b>The Henhouse, a to j</b><br>Chicks hide only in the top four cups.</td>
<td><b>The Barn, k to t</b><br>Mother Hen always sits in cup 3. So a becomes k, b becomes l, and so on.</td>
<td><b>The Yard, u to z</b><br>The Rooster always sits in cup 6. So k becomes u. And w came late: it's j plus the Rooster.</td>
</tr>
</table>

So a child doesn't memorise 26 separate patterns. They learn ten, then two small changes.

## What's different

Parts of this exist, and some came long before us. This is what each one's own page says, read in December 2026.

| Already out there | What it does well | What we do differently |
|---|---|---|
| [V-Braille's VBReader](https://vbraille.cs.washington.edu/Applications) | Children and parents feel vibrating dots on a phone. **This is the idea we build on.** | The rules of Braille become a story, and the helper gets a part in it |
| [BrailleBuzz](https://aph.org/product/braillebuzz-app) | A free first Braille app for young children. Parents [don't need Braille](https://www.aph.org/blog/a-braille-basics-app-for-kids/) here either. | It was designed around refreshable Braille displays. Ours needs only the phone. |
| [Braille Academy](https://apps.apple.com/us/app/braille-academy-play-learn/id1561530189) | Free to start, and works offline | Its developer says it isn't specially designed for people with severe visual impairment. Ours starts from a blind child. |
| [Braillito](https://braillito.com) | Dozens of lessons in 38 languages, with a path for families | It asks for a subscription when you open it. Ours is free. |

**We didn't find one app that does all four of these:**

1. The child explores by touch, on the phone the family already has.
2. The helper knows no Braille, sees the answer, and has a real part to play.
3. The story's rules are the rules of the alphabet.
4. It opens from a link, costs nothing and keeps working offline.

## Every feature

### For the child

- **Every cup speaks up.** A chick buzzes (or cheeps), an empty cup taps. Two chicks side by side get a short break, so they never feel like one.
- **"You found all 4 chicks!"** A chime tells the child they've found everything. Until then, nothing new is said while they explore.
- **Always a place to start.** "Start at the top-left corner. That's cup 1!" The first lesson also teaches the way down: 1, 2, 3, then 4, 5, 6.
- **Hatching.** The shells crack, the chicks peep and join the farm. Rewards never buzz, so a buzz always means a dot.
- **Four characters.** The storyteller, the chicks, Mother Hen (who clucks first) and the Rooster (who crows). A lullaby ends the session.
- **Never "wrong".** It's "The chicks are still sleeping. Let's feel again!"
- **Voice answers (optional).** The child can tell the phone instead. It understands "bee", "it's the letter B", "B for ball" and "cup three", and repeats what it heard if that isn't the answer.

### For the helper, the Farmer

- **The answer is on screen,** and every spoken line is written out. **Yes!** hatches the eggs, **Again** lets the child feel the letter once more, and **Tell me** says the letter and its cups.
- **Press and hold.** On a phone, buttons fill up for half a second, so a child's hand can't press them by accident.
- **Your own letters.** Pick a place, or type this week's lesson or the child's name. "Mina" becomes a session of m, i, n and a.
- **Practice record.** Each letter shows its dots and a level: Discovering, Practicing or Familiar (three in a row without help).
- **It remembers.** The farm, the record and the settings are there next time. One button resets the farm and the record.

### How it teaches

- **Teach first, then ask.** A new letter is felt and named, then asked for later in the session. Repeating a name doesn't count as knowing it.
- **Mother Hen's challenge.** "Something changed! Which cup is new?" New letters grow out of ones the child has met.
- **Hard letters come back first,** then new ones, then the least practised. The order is shuffled, so the alphabet gives nothing away.
- **Short sessions.** Eight rounds at most, then bedtime. The Farmer can finish early.

### For every child and every phone

- **Some sight?** Hide the answer. The Farmer holds a button to peek.
- **Sensitive to sound?** Quiet mode is softer and skips the crack.
- **TalkBack.** The app says and shows how to pause it and bring it back. Turn off the app's own voice, and a screen reader can read the story instead.
- **No buzzer?** A wiggle check at the start finds out. iPhones and laptops cheep instead.
- **Feel it your way.** Three buzz patterns and three lengths of break.
- **Easy to see and press.** Strong contrast, large buttons, Atkinson Hyperlegible type, and no animation if the device asks for less.

<details>
<summary><b>Small things that took care</b></summary>

- A resting palm is ignored. The app follows the finger that is exploring.
- The cups never move, whatever the text below them says.
- The buzz stops if a call comes in, the app closes or the phone turns sideways. No single buzz lasts over a second.
- During practice the screen stays awake, the app goes fullscreen, and Android's Back and long press do nothing. The Farmer leaves with Finish.
- A tap on the Farmer's strip skips the talking.
- Turned sideways, the phone asks to be turned back.
- Families who come back hear how many chicks they have, and skip the setup.
- Lifting a finger after Finish can't press Reset by mistake.
- If the phone can't listen, the Yes button comes back. If the browser can't listen at all, the voice controls are hidden.
- A beep tells the child when the phone is listening.
- It can be added to the home screen like an app.
- Accents are fine: Zoë practises z, o and e.
- A laptop skips the buzz and TalkBack screens.
- Damaged saved data can't break the app.
- `?lab` opens a test bench for buzz patterns.

</details>

### Privacy

No accounts, no analytics, and progress stays on the device. **One exception:** voice answers are off by default, and if you turn them on, your browser may send your child's voice to Google or Apple to understand it. The app says so where you switch it on.

## A session, screen by screen

<table>
<tr>
<td width="25%"><img src="docs/wiggle.png" width="200" alt="The wiggle check. A button with a chick in an egg makes the phone buzz. Below: Yes, it buzzed, or No, use sound."></td>
<td width="25%"><img src="docs/setup.png" width="200" alt="Setup. Cards for the Henhouse, the Barn and the Yard, and a box to type letters, filled in with Mina."></td>
<td width="25%"><img src="docs/ready.png" width="200" alt="A sign reads The Henhouse, Mina. Below are three steps for pausing TalkBack, and a Start practice button."></td>
<td width="25%"><img src="docs/bedtime.png" width="200" alt="Bedtime. Mother Hen and two chicks sleep in a nest under the moon. You have 46 chicks on your farm. The practice record starts below."></td>
</tr>
<tr>
<td><b>1. Wiggle check</b><br>Can this phone buzz?</td>
<td><b>2. Set up</b><br>A place, or your own letters</td>
<td><b>3. Get ready</b><br>Pause TalkBack</td>
<td><b>4. Bedtime</b><br>The farm and the record</td>
</tr>
</table>

## How it meets the judging criteria

| Criterion | Our answer | Where to look |
|---|---|---|
| **Barrier removed** | Practice at home stalls when nobody there reads Braille. Here, a sighted helper who doesn't can run it. | [How it helps](#how-it-helps) |
| **Learning value** | Letters are taught, then asked for, then linked: a plus cup 3 is k. | [The story is the lesson](#the-story-is-the-lesson) |
| **Inclusive experience** | Touch, sound and speech come first. It adapts to some sight, sound sensitivity, TalkBack, phones that can't buzz and no internet. | [Every feature](#every-feature) |
| **Working prototype** | All 26 letters can be played, on phones and laptops, and every claim in the numbers below can be checked. | [Run it](#run-it) |

## The numbers

| Number | What it means |
|---|---|
| **26** letters, **3** places | The whole alphabet can be played |
| **148 kB** | The whole app, fonts included, before compression |
| **0** | App dependencies, build steps and audio files. Pictures are drawn in code and sounds are made in the browser. Only the tests use outside tools: Puppeteer, Playwright, axe and Lighthouse. |
| **174 of 174** | Browser checks pass, in Chrome, Firefox and Safari's engine |
| **1,500** | Random touches, palms, buttons and interruptions in a row, without one buzz on an empty cup |
| **100 / 100** | Lighthouse accessibility on all **6** screens, and no axe violations |
| **22** sessions | What a simulated family that always answers Yes needs to make all 26 letters Familiar. It tests the practice plan, not real learning. |

Measured on 15 December 2026, on a laptop, with the tests in this repository.

## How it's built

Plain HTML, CSS and JavaScript. No framework, because an old phone with little data should still open it fast.

**One round of practice**

```mermaid
flowchart LR
  feel["Child feels<br>the six cups"] --> found["All chicks found:<br>which letter?"]
  found --> answer["Child says it"]
  answer --> yes["Farmer holds Yes, or<br>the phone hears it"]
  yes --> hatch["Eggs hatch,<br>chicks join the farm"]
  hatch --> more{"More<br>letters?"}
  more -- "yes" --> feel
  more -- "no" --> bed["Good night, chicks!"]
  found -. "not sure" .-> help["Again or<br>Tell me"]
  help -.-> feel
  classDef child fill:#ffd23f,stroke:#3d2417,color:#3d2417
  classDef farmer fill:#1c6b74,stroke:#3d2417,color:#ffffff
  class feel,found,answer,hatch,bed,more child
  class yes,help farmer
```

Yellow is the child's side, teal is the Farmer's.

**The code behind it**

```mermaid
flowchart TD
  practise["practise()<br>runs a session"] --> introduce["introduce()<br>a new letter"]
  practise --> playChallenge["playChallenge()<br>which cup is new?"]
  practise --> play["play()<br>one round"]
  practise --> bedtime["bedtime()"]
  introduce --> play
  playChallenge --> play
  onTouch["onTouch()<br>a finger moves"] --> enterCup["enterCup()<br>a cup is touched"]
  enterCup --> startCue["startCue()<br>buzz or cheep"]
  enterCup --> tap["tap()<br>empty cup"]
  enterCup --> say["say()<br>tells the story"]
  act["act()<br>the Farmer's buttons"] --> say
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

This is the main path from a [graphify](https://github.com/safishamsi/graphify) scan of the six scripts, which found 80 parts and 152 links. Three functions have the most links, and they are the three things the app does: `enterCup()` is touch, `say()` is the story and `play()` is the practice.

| File | What it holds |
|---|---|
| `letters.js` | The a–z dot table and the three places |
| `logic.js` | Practice levels, letter choice, finger tracking, matching a spoken answer |
| `story.js` | Every spoken line |
| `art.js` | Every picture, drawn as SVG |
| `app.js` | Touch, sound, speech and screens |
| `sw.js` | Offline cache |

**What a real phone taught us** (a Samsung Galaxy A34)

- It kept buzzing after being told to stop. So the app stops a buzz by playing a 1 ms one over it.
- A resting palm is never quite still, and it stole the touch from the finger. So the app now follows the touch that really travels.
- Starting at cup 1, in the top corner, pulled down the notification bar. So practice is fullscreen.

## Run it

There is nothing to install or build. Serve the folder with any static server, then open http://localhost:8137:

```
python -m http.server 8137
```

Opening `index.html` directly also works, but without offline support.

| Device | What you get |
|---|---|
| **Android, Chrome** | Vibration. This is the real experience. |
| **iPhone** | Sound: chicks cheep instead of buzzing |
| **Laptop** | Sound: slide the mouse over the cups, or hold keys `1` to `6` |

<p><img src="docs/laptop.png" width="760" alt="Braille Coop on a laptop. The egg carton with the letter g is on the left. The Farmer's question, the buttons and the keyboard help are on the right."></p>

**Judging on a laptop? Play the child.** Tick "hide the answer" in the setup, turn the sound on, close your eyes and slide the mouse over the cups. Name the letter, then hold the peek button to check.

Keys: `Y` or `Enter` is Yes, `A` is Again, `T` is Tell me, and `V` listens for an answer once voice answers are on.

<details>
<summary><b>Run the tests</b></summary>

```
node tests/letters.test.js
node tests/logic.test.js
```

The browser tests play whole sessions with touch, mouse and keyboard, then play at random and run the accessibility checks. They need Chrome, and the app served on port 8137:

```
cd tests/browser
npm install
npx playwright install webkit firefox
npm test
```

</details>

<details>
<summary><b>Change the code</b></summary>

- When you change a file, also change `VERSION` in `sw.js`, or phones keep the old copy.
- Offline use needs HTTPS (or localhost) and one visit.
- Add `?lab` to the address to compare buzz patterns and breaks on any letter. Lab play doesn't change the farm or the record, but the pattern and break you pick stay on.

</details>

## Limits

- **This is practice between lessons,** not a replacement for physical Braille or a teacher.
- **A buzz isn't a bump.** The whole phone vibrates. The child learns where the dots are, not how they feel on paper.
- **It hasn't been tested with blind children, Braille readers or TalkBack users yet.** So far it has been tried on one Android phone and in automated tests.
- **It assumes a sighted helper.** A blind parent isn't well served yet.
- TalkBack has to be paused during practice. iPhones can't vibrate from a web page.
- Voice answers usually need internet and can mishear letters that rhyme, such as b, d and e. They don't work in Firefox.
- The practice record shows what the helper tapped or the phone heard. It isn't proof of learning.
- Letters a–z only: no contractions, numbers or punctuation.

## What's next

1. **Test with blind children, Braille readers and teachers,** and change what doesn't work for them.
2. **An Audio Farmer,** so a blind parent can be the helper too.
3. **Tuck the Chicks In:** the child makes a letter, and the app checks it.
4. **Numbers, short words and other Braille codes.**

## Credits

- Vibration Braille: V-Braille (Jayant, Acuario, Johnson, Hollier and Ladner, ASSETS 2010).
- The egg carton as a Braille cell: [an activity for Braille students](https://www.pathstoliteracy.org/well-just-cracks-me/) on Paths to Literacy.
- The letter table was checked against [liblouis](https://github.com/liblouis/liblouis) (`latinLetterDef6Dots.uti`).
- Fonts: [Gabarito](https://github.com/naipefoundry/gabarito) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), both under the SIL Open Font License (see `fonts/`). Atkinson Hyperlegible is the Braille Institute's typeface for readers with low vision.
- No third-party code in the app. Pictures and sounds were made for this project.

MIT license.
