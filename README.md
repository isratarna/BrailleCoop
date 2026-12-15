<div align="center">

<img src="docs/banner.png" width="880" alt="The Braille Coop welcome screen. The two o's in Coop are eggs. Mother Hen sits above three chicks. The text reads: Feel the chicks, find the letter, together.">

# Braille Coop

**Braille practice for families who can't buy a Braille device, on the Android phone they already have.**

![Price: free](https://img.shields.io/badge/price-free-ffd23f)
![Size: 148 kB](https://img.shields.io/badge/size-148_kB-ffd23f)
![Works offline](https://img.shields.io/badge/works-offline-1c6b74)
![Accessibility: 100](https://img.shields.io/badge/accessibility-100-1c6b74)
![License: MIT](https://img.shields.io/badge/license-MIT-3d2417)

<!-- Add before submitting: **[Try it live](LINK)** · **[Watch the video](LINK)** -->

</div>

Braille Coop turns a phone into an egg carton with six cups, like the six dots of a Braille letter. Where there's a chick, the phone buzzes under the child's finger. The child works out the letter, and the eggs hatch. A parent who can't read a single dot plays the Farmer: the answer is on the screen, so they can run the whole lesson.

Built for AccessED Hacks.

## Why we built it

A blind child learns Braille by practising, and some students in the US get [less than two to three hours](https://www.npr.org/2024/08/19/1198910588/braille-education-teachers-literacy) of Braille teaching a week. The rest has to happen at home. That usually takes something the family doesn't have:

- **A Braille device.** One [buyer's guide](https://www.helenkeller.org/40-cells-to-empowerment-a-comparison-of-five-braille-displays-to-fortify-your-success/) lists 40-cell electronic Braille displays at $1,399 to $3,195.
- **An adult who reads Braille,** to say "yes, that's g".
- **Steady internet, or money for a subscription.**

This hits hardest where money is short, and [89% of people with impaired vision](https://pmc.ncbi.nlm.nih.gov/articles/PMC5820628) live in low- and middle-income countries.

Braille Coop needs none of the three. It needs one Android phone with Chrome, and **here the cheaper phone is the better one**: a web page can make an Android phone vibrate, but not an iPhone. The whole app is 148 kB, smaller than many single photos. In a simulated test on a slowed-down phone and a slow 3G connection, it opened in under 8 seconds. After that first visit it works with no internet, except for the optional voice answers.

Other apps teach Braille letters, use vibration, or work offline. We haven't found another that lets a blind child and an adult who can't read Braille practise together on one ordinary phone, with nothing to buy and nothing to install.

> Mina is 7 and blind. Her father can't read Braille, and the family shares one Android phone. Tonight she slides a finger over the cups, feels four chicks and shouts "g!" He sees **g** on the screen and holds **Yes!** Four eggs hatch. *(Mina is a made-up example.)*

## How it works

<table>
<tr>
<td width="33%"><img src="docs/play.gif" width="270" alt="Animation. A finger slides over cups 1 to 6. Rings show the phone buzzing at cups 1, 2, 4 and 5. The app says: You found all 4 chicks! The Farmer holds Yes, the four eggs hatch, and the farm goes from 10 to 14 chicks."></td>
<td width="33%"><img src="docs/challenge.gif" width="270" alt="Animation in the red Barn. The child feels the letter a, in cup 1. Then Mother Hen appears in cup 3 and the app asks: Something changed! Which cup is new? After Yes, it says: This is the letter A from the Henhouse, plus Mother Hen. That's the letter K!"></td>
<td width="33%"><img src="docs/voice.gif" width="270" alt="Animation. The Farmer switches on the microphone, and the app says that the browser may send the child's voice to Google or Apple. The Yes button becomes Speak. The phone listens, hears the letter e, and two chicks hatch."></td>
</tr>
<tr>
<td><b>Feel it.</b> A chick buzzes, an empty cup gives a soft tap. The child names the letter, and the Farmer holds Yes.</td>
<td><b>Discover the rule.</b> "Something changed! Which cup is new?" The letter a plus cup 3 is k.</td>
<td><b>Or say it to the phone.</b> Voice answers are optional, and off at first.</td>
</tr>
</table>

<sub>Recorded from the real app. The finger and the rings that show the buzz were added, and the spoken letter was simulated.</sub>

Teachers already [use egg cartons to teach Braille](https://www.pathstoliteracy.org/well-just-cracks-me/). Our carton comes with a story, and the story's rules are the real rules of the alphabet:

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

So the child doesn't have to memorise 26 separate patterns. They learn ten, then two small changes.

## Features

**Playing**
- Every cup answers the finger: a buzz for a chick, a soft tap for an empty cup, and a short break between two chicks side by side so they don't feel like one.
- The app speaks every step, from "Start at the top-left corner" to "You found all 4 chicks!", and stays quiet while the child explores.
- The storyteller, the chicks, a clucking Mother Hen and a crowing Rooster each have their own voice. A lullaby ends the session.
- The answer is never "wrong". It's "The chicks are still sleeping. Let's feel again!"
- Hatched chicks join the child's farm. Rewards never buzz, so a buzz always means a dot.

**Helping**
- The Farmer sees the letter, its dots and every spoken line. **Yes!** hatches the eggs, **Again** gives another try, and **Tell me** says the letter and its cups.
- When a round goes wrong, the Farmer's strip gives a hint: which cup was missed, or which twin, such as d and b, was mixed up. The hint is shown, never spoken, so the child isn't told "wrong".
- Every session ends with **Make a letter**: the child fills the carton with chicks, tapping a cup to add or remove one, and the Farmer checks it. It runs only after a sign got at least one Yes, never in a first session.
- Type this week's lesson or the child's name, and those letters become the session.
- Pick a place: the Henhouse, the Barn, the Yard, **Words** (spell with letters the child knows), **Numbers** (1 to 9 and 0), **Rooster's Shortcuts** (ch, sh, and, the), or **বাংলা** (Bangla vowels, অ to ঔ). Switch the app between English and বাংলা.
- The practice record shows each sign as Discovering, Practicing or Familiar, so a teacher can see what happened between lessons.
- **Note for the teacher** on the summary screen: a short plain-text note of what the finger felt and what the phone heard. Share it or copy it. It isn't a test.
- On a phone, buttons need a half-second hold, so a child's hand can't press them by accident.

**Learning**
- A new letter is felt and named first, and asked for later. Repeating a name doesn't count as knowing it.
- Letters that needed help come back first in the next session, then new ones, then the least practised.
- Sessions are short: eight rounds at most, in shuffled order.

**Fitting the child and the phone**
- Children with some sight: hide the answer, and the Farmer holds a button to peek.
- Children sensitive to sound: a quiet mode, softer and without the crack of the eggs.
- TalkBack users: spoken and written steps to pause it and bring it back. With the app's own voice off, a screen reader can read the story. TalkBack can also stay on: find a cup and double-tap it to feel it. It's slower, and each cup is labelled only "Cup 1" to "Cup 6", never full or empty.
- Three buzz patterns and three lengths of break. A wiggle check finds out if the phone can buzz, and if it can't, the chicks cheep.
- Voice answers understand "bee", "it's the letter B", "B for ball" and "cup three". If the phone hears another letter, it repeats it back and lets the child try again. The voice controls are hidden in বাংলা.
- All six screens score 100 for accessibility in Lighthouse.

<details>
<summary>And the small things</summary>

- A resting palm is ignored. The app follows the finger that is exploring.
- The cups never move or change size during practice.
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

There are no accounts and no analytics, and progress stays on the device. The one exception is voice answers. They are off by default. If you turn them on, your browser may send your child's voice to Google or Apple to understand it, and the app says so right there.

## Screenshots

<table>
<tr>
<td width="25%"><img src="docs/wiggle.png" width="200" alt="The wiggle check. A button with a chick in an egg makes the phone buzz. Below: Yes, it buzzed, or No, use sound."></td>
<td width="25%"><img src="docs/setup.png" width="200" alt="Setup. Cards for the Henhouse, the Barn and the Yard, and a box to type letters, filled in with Mina."></td>
<td width="25%"><img src="docs/ready.png" width="200" alt="A sign reads The Henhouse, Mina. Below are three steps for pausing TalkBack, and a Start practice button."></td>
<td width="25%"><img src="docs/bedtime.png" width="200" alt="Bedtime. Mother Hen and two chicks sleep in a nest under the moon. You have 46 chicks on your farm. The practice record starts below."></td>
</tr>
<tr>
<td>Can this phone buzz?</td>
<td>Pick a place, or type a name</td>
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

| File | What it holds |
|---|---|
| `letters.js` | The a–z dot table and the three places |
| `logic.js` | Practice levels, letter choice, finger tracking, matching a spoken answer |
| `story.js` | Every spoken line |
| `art.js` | Every picture, drawn as SVG |
| `app.js` | Touch, sound, speech and screens |
| `sw.js` | Offline cache |

<details>
<summary>How the code fits together</summary>

The main path through `app.js`, from a [graphify](https://github.com/safishamsi/graphify) scan. The three yellow functions have the most connections: touch, practice and story.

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

</details>

**What a real phone taught us.** Our Samsung Galaxy A34 kept buzzing after being told to stop, so the app now ends a buzz by playing a 1 ms one over it. A resting palm stole the touch from the finger, so the app learned to follow the touch that really travels. And starting at cup 1, in the top corner, pulled down the notification bar, so practice is fullscreen.

### Tests

The tests play whole sessions by touch, mouse and keyboard, in Chrome, Firefox and Safari's engine. All 174 browser checks pass. One of them plays 1,500 random steps of fingers, palms, buttons and interruptions, and makes sure an empty cup never buzzes.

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
- It hasn't been tested with blind children, Braille readers or TalkBack users yet, and so far on only one Android phone.
- It assumes a sighted helper, and TalkBack has to be paused during practice.
- Voice answers usually need internet and can mishear letters that rhyme, such as b, d and e. They don't work in Firefox.
- The practice record shows what the helper tapped or the phone heard. It isn't proof of learning.
- Letters a–z, numbers 0 to 9 and Bangla vowels only: no contractions or punctuation.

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
