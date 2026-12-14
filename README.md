# Braille Coop

Braille practice as a farm story. A blind child feels chicks wiggling in an egg carton on the phone and names the letter they make. A sighted helper who doesn't know Braille, the Farmer, follows along on screen and checks the answer. With voice answers on, the child can say the letter to the phone instead.

The egg carton is the six-dot Braille cell. Raised dots buzz under the finger, and empty ones give a soft tap.

## Run it

There is nothing to install or build. Serve the folder with any static server:

```
python -m http.server 8137
```

Then open http://localhost:8137. Opening `index.html` directly also works, but without offline support.

| Device | What works |
|---|---|
| Android, Chrome | Vibration. This is the real experience. |
| iPhone, or any laptop browser | Sound mode: chicks cheep instead of buzzing. |

On a laptop, slide the mouse over the cups or hold keys `1` to `6`. `Y` or `Enter` is Yes, `A` is Again and `T` is Tell me. `V` listens for a spoken answer.

Voice answers are off at first. Turn them on in Settings, or with the microphone switch during practice: the Yes button becomes Speak, and the chicks hatch when the phone hears the right letter. It works where the browser has speech recognition (Chrome and Safari, not Firefox) and usually needs internet. If the phone can't listen, the Yes button comes back.

After one visit over HTTPS, the app works offline, except for voice answers. It has no accounts and no analytics, and progress stays on the device. With voice answers on, the browser may send what the child says to Google or Apple. When you change a file, also change `VERSION` in `sw.js`, or phones keep the old copy.

## Test it

```
node tests/letters.test.js
node tests/logic.test.js
```

Browser tests play whole sessions with touch, mouse and keyboard, then play at random and run the accessibility checks. They need Chrome, and the app served on port 8137:

```
cd tests/browser
npm install
npx playwright install webkit firefox
npm test
```

Add `?lab` to the address for the vibration test bench: pick a letter, a buzz pattern and the break between two chicks. Lab play doesn't change the farm or the practice record, but the pattern and break you pick stay on as the app's settings. The same choices are on the app's Settings screen.

## Files

| File | What it holds |
|---|---|
| `letters.js` | The a–z dot table and the chapters |
| `logic.js` | Practice levels, letter choice, finger tracking, matching a spoken answer |
| `story.js` | Every spoken line |
| `art.js` | Every picture, drawn as SVG |
| `app.js` | Touch, sound, speech and screens |
| `sw.js` | Offline cache |

## Limits

- This is practice between lessons, not a replacement for physical Braille or a teacher.
- The whole phone buzzes. It isn't a bump under the finger.
- TalkBack has to be paused during practice, and a sighted helper is assumed.
- The phone can mishear a spoken letter, above all ones that rhyme, such as b, d and e. It never says an answer is wrong.
- The practice record shows what the helper tapped or the phone heard. It isn't proof of learning.
- Letters a–z only: no contractions, numbers or punctuation.

## Credits

- Vibration Braille: V-Braille (Jayant, Acuario, Johnson, Hollier and Ladner, ASSETS 2010).
- The egg carton as a Braille cell: a classroom activity used by Braille teachers.
- The letter table was checked against [liblouis](https://github.com/liblouis/liblouis) (`latinLetterDef6Dots.uti`).
- Fonts: [Gabarito](https://github.com/naipefoundry/gabarito) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), both under the SIL Open Font License (see `fonts/`). Atkinson Hyperlegible is the Braille Institute's typeface for readers with low vision.
- No third-party code. Pictures and sounds were made for this project.

MIT license.
