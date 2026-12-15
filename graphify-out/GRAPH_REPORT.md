# Graph Report - graph  (2026-12-15)

## Corpus Check
- 6 files · ~7,315 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 80 nodes · 152 edges · 13 communities (8 shown, 5 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- app.js
- enterCup
- say
- logic.js
- play
- act
- story.js
- letters.js
- draw
- load
- sayLine
- art.js
- sw.js

## God Nodes (most connected - your core abstractions)
1. `say()` - 13 edges
2. `play()` - 13 edges
3. `enterCup()` - 12 edges
4. `practise()` - 9 edges
5. `act()` - 8 edges
6. `hush()` - 7 edges
7. `meet()` - 7 edges
8. `bedtime()` - 7 edges
9. `save()` - 6 edges
10. `listen()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `save()` --calls--> `load()`  [EXTRACTED]
  app.js → app.js  _Bridges community 9 → community 5_
- `meet()` --calls--> `save()`  [EXTRACTED]
  app.js → app.js  _Bridges community 5 → community 4_
- `play()` --calls--> `wait()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 4_
- `enterCup()` --calls--> `hush()`  [EXTRACTED]
  app.js → app.js  _Bridges community 5 → community 1_
- `say()` --calls--> `hush()`  [EXTRACTED]
  app.js → app.js  _Bridges community 5 → community 2_

## Import Cycles
- None detected.

## Communities (13 total, 5 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.13
Nodes (11): BUZZ, CALLS, carton, CHOICES, cups, data, inputs, KEYS (+3 more)

### Community 1 - "enterCup"
Cohesion: 0.20
Nodes (12): cheep(), enterCup(), foundSound(), hatchSound(), lullaby(), onLift(), onTouch(), playNotes() (+4 more)

### Community 2 - "say"
Cohesion: 0.27
Nodes (10): bedtime(), letGo(), onTurn(), say(), show(), showReady(), showRecord(), showSettings() (+2 more)

### Community 3 - "logic.js"
Cohesion: 0.25
Nodes (4): levelOf(), planSession(), PRIORITY, SOUNDS_LIKE

### Community 4 - "play"
Cohesion: 0.62
Nodes (7): feelLetter(), introduce(), meet(), play(), playChallenge(), practise(), stayAwake()

### Community 5 - "act"
Cohesion: 0.53
Nodes (6): act(), hush(), listen(), save(), setVoice(), stopListening()

### Community 6 - "story.js"
Cohesion: 0.33
Nodes (3): NUMBERS, STORY, VOICES

### Community 8 - "draw"
Cohesion: 0.67
Nodes (3): draw(), peek(), showFarm()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `say()` connect `say` to `app.js`, `enterCup`, `play`, `act`, `sayLine`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `enterCup()` connect `enterCup` to `app.js`, `say`, `play`, `act`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Why does `play()` connect `play` to `app.js`, `enterCup`, `say`, `act`, `draw`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._