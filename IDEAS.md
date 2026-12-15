# What to add, and what makes us different (Dec 15, 2026)

**Recommendation: build "Why, not just wrong".** When the child gets stuck, the phone tells the parent *what happened*: which cup the finger never reached, or that the letter has a mirror twin that's easy to mix up. Other apps quiz, repeat hard letters or practise mirrored dots. I found none that explains the mistake to a parent who can't read Braille.

Today the app tells a parent who can't read Braille *what* the letter is. It doesn't tell them why their child missed it or how to help. A teacher would see that at once, and the teacher isn't there. That is the same barrier we already pitch, solved one step further.

## How it works

The phone already has both clues. It just doesn't use them.

| What happened | How the phone knows | The Farmer reads | The child hears |
|---|---|---|---|
| A chick was never touched | The finger's path (`round.found` in app.js) | "They haven't felt cup 5 yet." | "One chick is still hiding. Feel the right side." |
| Every chick was touched, and the letter has a mirror twin | The letter table; no voice needed | "Did they say F? That's D's mirror twin: same shape, flipped. Have them feel the left side first." | "Feel again: left side first, then the right." |
| Every chick was touched, and the child said another letter | Voice answers | "They found every chick, so it's the name they're mixing up. Hold Tell me." | "Let's feel again!" |

It shows when the Farmer holds **Again**, or when the phone hears a different letter. The first two rows work offline with voice off. With "hide the answer" on, the Farmer's text must not name the cup or the letters.

**The same clues make a note for the teacher:** "This week: mixes up D and F (mirror twins). Often misses cup 5." The parent copies it into a message. Nothing is sent by the app itself.

### Size

| Part | Size | What it touches |
|---|---|---|
| Missed cup | Small | Read `round.found` before Again clears it |
| Mirror twin | Small | A lookup in the letter table and one line for the Farmer |
| Teacher note | Medium | A new saved record, which `load()` must learn to keep, and a button. You decide how it looks. |

Build the first two, test them with a person, then decide about the note.

### Why these two mistakes

- **Mirror twins.** Flip the carton left to right and exactly four pairs of letters swap: **d/f, e/i, h/j, r/w** (checked against `letters.js`). Three of the four are in the Henhouse, so beginners meet them first. Teachers name d/f, h/j and e/i as common mix-ups ([Paths to Literacy](https://pathstoliteracy.org/scratching-your-head-braille-reversals)). A [conference paper](https://icevi-europe.org/cracow2000/proceedings/chapter04/04-11.doc) cites a 1969 study where most Braille errors were mirror errors.
- **A missed dot.** One missed dot often makes a different real letter: g without cup 5 is f, q without cup 3 is g. Teachers see this with o/e and g/q (same Paths to Literacy page).

### What we can't claim

- Touching a cup isn't the same as noticing the chick. The note says what the finger did, not what the child knows.
- Missing a cup on glass isn't the same as missing a dot on paper.
- The phone can mishear a letter. The mirror twins sound different from each other, but b, d and e rhyme, so one mix-up shouldn't go in the note. Two or more can.
- With voice off, the phone doesn't know what the child said. It can warn about a twin, but only voice answers can put "mixes up D and F" in the teacher's note. Voice is off at first, and the browser may send what the child says to Google or Apple.
- Say "we didn't find another app that does this", never "the first". The 1969 study is second-hand: I read about it in search results, not the study itself.

## How we compare

| App or project | What it does that we don't | What it lacks |
|---|---|---|
| [Braillito](https://braillito.com/en/about/) | 59 lessons, words, writing, 38 languages, works with TalkBack on | Subscription, no free plan. Its pages mention no report for parents. |
| [6-dot brick](https://apps.apple.com/ae/app/6-dot-brick/id6449951703) | Child builds a letter from LEGO; the camera checks it. Free. | iOS only, needs the bricks |
| [BrailleBlocks by Playable](https://www.playable.tech/brailleblocks) | Camera reads LEGO Braille Bricks aloud | iOS beta, needs the bricks |
| [BrailleBuddy](https://github.com/FlorianLa/BrailleBuddy) (research, 2023) | Child places marbles in six dents and hears the letter; used without supervision | A device someone has to build |
| [Braillie](https://github.com/MrFiscus/Braillie) (open source) | Camera follows the finger on a printed sheet, quizzes aloud, repeats hard letters | Needs a Braille sheet. I saw no per-dot explanation. |
| [Braille Typing](https://apps.apple.com/us/app/braille-typing/id1573129894) | A practice mode for mirrored dots. **Credit it.** | Teaches typing on iPhone, not feeling letters |
| [BrailleBuzz](https://www.aph.org/product/braillebuzz-app/) | Real Braille under the finger | Loses most of its value without a Braille display |

Apps with an earlier entry in PRD section 12 aren't repeated, except where something changed. PRD still says Braillito has 63 lessons.

**What this means:** letters, vibration, games and camera checking are all taken. Nobody I found explains the mistake to a parent who can't read Braille.

## What we're missing

| Gap | Who has it | Worth it before the freeze (Fri Dec 18, 6 PM)? |
|---|---|---|
| **Why an answer was wrong** | Nobody I found | **Yes. Build this one.** |
| A step to real touch | 6-dot brick, BrailleBuddy | **Yes, one line:** "Now make it in a real egg carton with balls." Teachers [already do this](https://www.pathstoliteracy.org/well-just-cracks-me/). The Farmer compares it with the screen. |
| Saying "dots 1 and 4", as teachers do | Most | **Yes, one line** in Tell me |
| Short words | Braillito | Maybe. Small, but others have it, so it doesn't make us different. |
| Making a letter, not only naming it | Braillito, 6-dot brick, BrailleBuddy | Later ("Tuck the Chicks In" in PRD) |
| Working with TalkBack on | Braillito | Later. Test it first: PHONE-TEST rows 12–14 are blank. |
| Contractions, numbers, more languages | Braillito | No |

## Ideas I dropped

- **The camera checks a real egg carton.** My favourite until I found 6-dot brick and BrailleBlocks. It's also hard for a blind child to aim a camera.
- **Bangla Braille.** A real need, but not checked, and judges couldn't follow the demo. Good future work.

## Still more important than any feature

REVIEW.md listed these on Dec 14. If they're still open, do them first: a written answer from the organizers about the build window, a public link, one blind Braille reader and one parent or teacher, and the video.

Ask the teacher one question about this idea: *"When a child names the wrong letter, what do you look at first?"* If the answer is "where their finger went", that's the quote for the Devpost page.
