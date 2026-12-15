// Drives the app in real Chrome with emulated touch; records every vibrate call and spoken line.
const puppeteer = require('puppeteer-core');
const assert = require('node:assert');
const URL = process.argv[2] || 'http://localhost:8137/';
const OUT = __dirname + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : extra); };

const spy = () => {
  window.log = []; window.spoken = []; window.tones = 0; window.longest = 0;
  Navigator.prototype.vibrate = function (p) { log.push(p === 1 ? 0 : p); /* 1 ms is how the app stops a buzz */ longest = Math.max(longest, ...[p].flat()); return true; };
  // Fake speech: deterministic, ends after 150 ms, honours cancel.
  let queue = [], busy = false, timer;
  const next = () => { const u = queue.shift(); if (!u) { busy = false; return; } busy = true; spoken.push(u.text); timer = setTimeout(() => { u.onend && u.onend({}); next(); }, 150); };
  const fake = { getVoices: () => [{ name: 'Microsoft David', lang: 'en-US', localService: true }], get speaking() { return busy; }, get pending() { return queue.length > 0; }, speak(u) { queue.push(u); if (!busy) next(); }, cancel() { clearTimeout(timer); queue = []; busy = false; } };
  Object.defineProperty(window, 'speechSynthesis', { get: () => fake });
  // Fake ears: the test decides what is heard.
  window.ears = [];
  window.webkitSpeechRecognition = class { start() { ears.push(this); setTimeout(() => this.onstart?.(), 20); } abort() { this.aborted = true; setTimeout(() => this.onend?.(), 20); } };
  window.SpeechRecognition = undefined;
  window.hear = (...words) => ears.at(-1).onresult({ results: [words.map(transcript => ({ transcript }))] });
  const start = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...a) { window.tones++; return start.apply(this, a); };
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  async function open(touch, query = '') {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.evaluateOnNewDocument(spy);
    await page.setViewport(touch ? { width: 412, height: 892, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { width: 1366, height: 768 });
    await page.goto(URL + query);
    page.cdp = await page.createCDPSession();
    return page;
  }
  const touch = (page, type, pts) => page.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  const centre = (page, n) => page.evaluate(n => { const b = document.querySelectorAll('#carton > div')[n - 1].getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, n);
  const mid = (page, sel) => page.$eval(sel, el => { const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  const take = page => page.evaluate(() => { const r = { log: window.log, spoken: window.spoken, tones: window.tones }; window.log = []; window.spoken = []; window.tones = 0; return r; });
  const text = (page, sel) => page.$eval(sel, el => el.textContent);
  const hold = async (page, act, ms = 650) => { const p = await mid(page, `[data-act=${act}]`); await touch(page, 'touchStart', [p]); await sleep(ms); await touch(page, 'touchEnd', []); };
  const visible = page => page.evaluate(() => document.querySelector('section:not([hidden])').id);
  // The places sit in closed <details> groups, so open the group before choosing a place.
  const pick = (page, value) => page.evaluate(v => { const r = document.querySelector(`[name=chapter][value=${v}]`); r.closest('details')?.setAttribute('open', ''); r.click(); }, value);
  // The make round: a chick in each cup of the sign, then Check. Returns how many chicks it hatched.
  const makeIt = async page => {
    const dots = await page.evaluate(() => SIGNS[round.sign]);
    for (const n of dots) { await touch(page, 'touchStart', [await centre(page, n)]); await sleep(60); await touch(page, 'touchEnd', []); await sleep(60); }
    await hold(page, 'yes'); await sleep(4000);
    return dots.length;
  };

  // ---------- Phone: full first session ----------
  let page = await open(true);
  await page.screenshot({ path: OUT + '1-welcome.png' });
  await page.tap('#start');
  await sleep(700);
  let r = await take(page);
  check('greets on first visit', r.spoken[0]?.startsWith('Good morning'), JSON.stringify(r.spoken));
  check('wiggle screen', await visible(page) === 'wiggle');
  await page.screenshot({ path: OUT + '2-wiggle.png' });
  await page.tap('#wiggle-now');
  check('wiggle buzzes', (await take(page)).log.includes(1500));
  await page.tap('#wiggle-yes');
  check('setup screen', await visible(page) === 'setup');
  await page.screenshot({ path: OUT + '3-setup.png' });
  await page.tap('#setup-done');
  check('TalkBack screen', await visible(page) === 'ready');
  await page.screenshot({ path: OUT + '4-ready.png' });
  await page.tap('#practise');
  await sleep(800);
  r = await take(page);
  check('Henhouse intro and first lesson spoken', r.spoken.some(s => s.includes('top four cups')) && r.spoken.some(s => s.includes('left side')), JSON.stringify(r.spoken));

  // Three new letters: each is named for the child first, and asked for at the end.
  const letters = [];
  let helped;
  const LET = await page.evaluate(() => LETTERS);
  for (let i = 0; i < 6; i++) {
    const letter = await text(page, '#answer');
    letters.push(letter);
    await take(page);
    let p = await centre(page, 1);
    await touch(page, 'touchStart', [p]);
    for (const n of [2, 3, 4, 5, 6]) { p = await centre(page, n); await touch(page, 'touchMove', [p]); await sleep(220); }
    await touch(page, 'touchEnd', []);
    await sleep(400);
    r = await take(page);
    const buzzes = r.log.filter(x => x === 300).length;
    check(`${letter}: buzzes once per raised cup`, buzzes === LET[letter].length, `${buzzes} vs ${LET[letter]} ${JSON.stringify(r.log)}`);
    check(`${letter}: a tap per empty cup`, r.tones === 6 - LET[letter].length + 2, r.tones);
    check(`${letter}: buzz is off after lifting`, r.log.at(-1) === 0);
    const last = r.spoken.at(-1), named = last.startsWith(`This is the letter ${letter.toUpperCase()}.`) && last.endsWith('Can you say it?');
    check(`${letter}: says found all, then ${i < 3 ? 'names the new letter' : 'asks'}`, r.spoken.some(s => s.startsWith('You found')) && (i < 3 ? named : last === 'Which letter do the chicks make?'), JSON.stringify(r.spoken));
    if (i === 0) {
      await page.screenshot({ path: OUT + '5-practice.png' });
      await hold(page, 'yes', 200); await sleep(100);
      check('a quick touch on Yes does nothing but say to hold', (await text(page, '#farm')).endsWith(' 0') && (await text(page, '#caption')).startsWith('Keep holding'), await text(page, '#caption'));
      check('and the hint is never spoken', !(await page.evaluate(() => spoken)).some(s => s.startsWith('Keep holding')));
      const c = await centre(page, 6), y = await mid(page, '[data-act=yes]');
      await touch(page, 'touchStart', [c]); await touch(page, 'touchMove', [y]); await sleep(700); await touch(page, 'touchEnd', []);
      check('a finger sliding in from the carton does nothing', (await text(page, '#farm')).endsWith(' 0'));
      const a = await mid(page, '[data-act=again]');
      await touch(page, 'touchStart', [y]); await touch(page, 'touchMove', [a]); await sleep(700); await touch(page, 'touchEnd', []);
      check('a hand brushing across the strip does nothing', (await text(page, '#farm')).endsWith(' 0'));
      await take(page);
      await hold(page, 'tell'); await sleep(200);
      check('Tell me names the letter', (await take(page)).spoken.some(s => s.includes(`the letter ${letter.toUpperCase()}`)));
      await hold(page, 'again'); await sleep(200);
      check('Again never says wrong', (await take(page)).spoken.some(s => s.includes('still sleeping')));
    }
    if (i >= 3 && !helped && letter !== 'a') { helped = letter; await hold(page, 'again'); await sleep(200); } // a is asked again in the challenge
    await hold(page, 'yes');
    await sleep(800);
    if (i === 0) await page.screenshot({ path: OUT + '6-hatched.png' });
    r = await take(page);
    check(`${letter}: Yes says the letter`, r.spoken.includes(`Yes! The letter ${letter.toUpperCase()}!`), JSON.stringify(r.spoken));
    check(`${letter}: hatching doesn't vibrate`, r.log.every(x => x === 0), JSON.stringify(r.log));
    await sleep(800);
  }
  check('first session names a, b and c, then asks for each', [letters.slice(0, 3), letters.slice(3)].every(l => l.sort().join('') === 'abc'), letters.join(''));

  // ---------- Mother Hen's challenge ----------
  await sleep(300);
  check('challenge starts with a', (await text(page, '#answer')) === 'a', await text(page, '#answer'));
  await hold(page, 'yes'); await sleep(1500);
  r = await take(page);
  check('challenge intro spoken', r.spoken.some(s => s.includes('challenge')), JSON.stringify(r.spoken));
  check('then asks which cup is new', (await text(page, '#answer')) === 'cup 3' && r.spoken.some(s => s.startsWith('Something changed')), JSON.stringify(r.spoken));
  await page.screenshot({ path: OUT + '7-challenge.png' });
  await hold(page, 'yes'); await sleep(3300);
  r = await take(page);
  check('Mother Hen reveals herself and links a to k', r.spoken.some(s => s.includes('Mother Hen! I always sit in cup 3')) && r.spoken.some(s => s.includes("That's the letter K")), JSON.stringify(r.spoken));
  // The very first session has no make round.
  await sleep(1000);
  r.spoken.push(...(await take(page)).spoken);
  check('the first session skips Make a letter', !r.spoken.some(s => s.includes('tuck the chicks in')), JSON.stringify(r.spoken));
  check('ends at bedtime with the TalkBack reminder', await visible(page) === 'summary' && r.spoken.some(s => s.includes('Good night')), await visible(page));
  await page.screenshot({ path: OUT + '8-summary.png', fullPage: true });
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('braille-coop')));
  const total = [...letters, 'a', 'k'].reduce((n, l) => n + LET[l].length, 0);
  check('farm counts every chick', saved.farm === total, `${saved.farm} vs ${total}`);
  check('a letter that needed help has no streak', saved.record[helped].streak === 0);
  check('repeating a new letter is not counted as knowing it', 'bc'.split('').every(l => saved.record[l].yes === 1), JSON.stringify(saved.record));
  check('k is met, not answered', saved.record.k.yes === 0);
  await page.reload();
  check('progress survives closing', (await text(page, '#farm-line')).includes(`${total} chicks`));
  await page.tap('#start'); await sleep(200);
  check('returning family skips setup', await visible(page) === 'ready');

  // ---------- Settings: how a chick feels ----------
  await page.goBack(); await sleep(200);
  await page.tap('#settings'); await sleep(100);
  check('Settings opens from the welcome screen', await visible(page) === 'setup');
  check('the levels start closed', await page.$$eval('.level', els => els.length === 3 && els.every(el => !el.open)));
  check('the next place is suggested, on its level too', await page.$$eval('.next', els => els.length === 2 && els.every(el => el.closest('.level').querySelector('[value=henhouse]'))));
  const tapLanguage = value => page.tap(`[name=language][value=${value}]`);
  const setupShows = () => page.evaluate(() => ['levels', 'own-letters', 'bangla'].filter(id => !document.getElementById(id).hidden).join() + (document.querySelector('#setup .voice-only').hidden ? '' : ',voice'));
  await tapLanguage('bangla');
  check('Bangla shows only its own place, without voice answers', await setupShows() === 'bangla' && await page.evaluate(() => set.chapter) === 'bangla', await setupShows());
  await tapLanguage('english');
  check('English brings the levels back and keeps the record', await setupShows() === 'levels,own-letters,voice' && await page.evaluate(() => set.chapter === 'henhouse' && data.record.a.yes > 0), await setupShows());
  const choose = (name, value) => page.select(`#setup [name=${name}]`, value);
  const press = async ms => { await take(page); await touch(page, 'touchStart', [await centre(page, await page.evaluate(() => round.dots[0]))]); await sleep(ms); const held = (await take(page)).log; await touch(page, 'touchEnd', []); await sleep(50); return { held, after: (await take(page)).log }; };
  await page.evaluate(() => { window.longest = 0; });
  await choose('pattern', 'pulse'); await choose('gap', '150');
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('braille-coop')).set);
  check('pattern and break are saved', saved.pattern === 'pulse' && saved.gap === '150', JSON.stringify(saved));
  await page.tap('#setup-done'); await page.tap('#practise'); await sleep(900);
  r = await press(1100);
  check('pulses while touching', r.held.filter(x => x === 120).length >= 4, JSON.stringify(r));
  await hold(page, 'bed'); await sleep(200); await page.tap('#more');
  await choose('pattern', 'continuous'); await choose('gap', '100');
  await page.tap('#setup-done'); await page.tap('#practise'); await sleep(900);
  await page.evaluate(() => { window.starts = []; addEventListener('touchstart', e => starts.push(e.defaultPrevented)); });
  r = await press(6000);
  check('buzzes the whole time it is touched, then stops', r.held.filter(x => x === 1000).length >= 6 && r.held.lastIndexOf(0) < r.held.indexOf(1000) && r.after.at(-1) === 0, JSON.stringify(r));
  check("Android's long press can't start", (await page.evaluate(() => starts)).every(Boolean) && (await page.evaluate(() => starts.length)) === 1);
  const onto = await page.evaluate(() => [round.dots[0], [6, 5, 4, 3, 2, 1].find(n => !round.dots.includes(n))]);
  await touch(page, 'touchStart', [await centre(page, onto[0])]); await sleep(300);
  await touch(page, 'touchMove', [await centre(page, onto[1])]); await sleep(50); await take(page); await sleep(500);
  check('no buzz is sent on an empty cup', (await take(page)).log.length === 0);
  await touch(page, 'touchEnd', []);
  check('no buzz lasts over a second, even if the phone ignores stop', await page.evaluate(() => longest) <= 1000);
  await hold(page, 'bed'); await sleep(200); await page.tap('#more'); await page.tap('#setup-done'); await sleep(100);

  // ---------- Two touches: palm and finger ----------
  await page.tap('#practise'); await sleep(900);
  const second = await text(page, '#answer');
  const planned = await page.evaluate(() => planSession(CHAPTERS.henhouse, data.record).sort().join(''));
  check('next session brings back the letter that needed help, then new ones', planned === helped + 'de' && planned.includes(second), planned + second);
  const palm = [...await centre(page, 6), 1];
  await touch(page, 'touchStart', [palm]);
  for (let i = 0; i < 12; i++) { await touch(page, 'touchMove', [[palm[0] + (i % 2) * 16, palm[1], 1]]); await sleep(50); } // a real palm wobbles
  await take(page);
  const raised = LET[second][0];
  let f = [...await centre(page, raised), 2];
  await touch(page, 'touchStart', [palm, f]); await sleep(150);
  r = await take(page);
  check('a finger is felt while a palm rests', r.log.includes(1000), JSON.stringify(r.log));
  await touch(page, 'touchEnd', [palm]); await sleep(50);
  r = await take(page); check('lifting the palm keeps the buzz', !r.log.includes(0), JSON.stringify(r) + await page.evaluate(() => tracker.count)); check('only the finger is left', await page.evaluate(() => tracker.count) === 1);
  await touch(page, 'touchEnd', []); await sleep(50);
  check('lifting the finger stops it', (await take(page)).log.at(-1) === 0);

  // ---------- Turned sideways ----------
  f = await centre(page, raised);
  await touch(page, 'touchStart', [f]); await sleep(50); await take(page);
  await page.setViewport({ width: 892, height: 412, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await sleep(300);
  r = await take(page);
  check('turning sideways stops the buzz and says so', r.log.at(-1) === 0 && r.spoken.includes('Turn the phone upright.'), JSON.stringify(r));
  await page.screenshot({ path: OUT + '9-sideways.png' });
  await touch(page, 'touchEnd', []);
  await page.setViewport({ width: 412, height: 892, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await sleep(200);
  await hold(page, 'bed'); await sleep(200);
  check('Bedtime ends early', await visible(page) === 'summary');
  page.once('dialog', d => d.accept());
  await page.tap('#reset'); await sleep(100);
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('braille-coop')));
  check('reset clears progress', saved.farm === 0 && Object.keys(saved.record).length === 0);

  // ---------- Small phone: everything fits ----------
  for (const [w, h] of [[320, 568], [360, 640], [412, 892]]) {
    await page.setViewport({ width: w, height: h, hasTouch: true, isMobile: true });
    await page.evaluate(() => { document.getElementById('summary').hidden = true; document.getElementById('practice').hidden = false; });
    const fits = await page.evaluate(() => { const s = document.getElementById('strip').getBoundingClientRect(), c = document.getElementById('carton').getBoundingClientRect(); return { bottom: s.bottom, carton: c.height, h: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }; });
    const still = await page.evaluate(() => {
      const text = l => typeof l === 'string' ? l : l[1];
      const all = [];
      for (const T of [STORY, BANGLA_STORY]) all.push(...Object.values(T).filter(Array.isArray), ...Object.values(T.welcome), ...Object.values(T.reveal));
      for (const sign in SIGNS) { // every sign's lines, and the Farmer's hints, in English; Bangla signs in Bangla too
        for (const T of kindOf(sign) === 'bangla' ? [STORY, BANGLA_STORY] : [STORY]) {
          const dots = SIGNS[sign], twin = twinOf(sign), g = growsFrom(sign);
          all.push(T.yes(sign), T.tell(sign, dots), T.dots(dots), T.introduce(sign, dots), T.hiding(dots), T.make(sign), T.made(sign));
          if (g) all.push(T.link(sign, g.base, g.cup));
          if (twin) all.push(T.farmerTwin(sign, twin), T.farmerTwinHidden);
        }
      }
      for (const T of [STORY, BANGLA_STORY]) {
        all.push(T.farmerMissed([1, 2, 3, 4, 5, 6]), T.farmerMissed([3]), T.farmerMissedHidden, T.farmerName, T.leftFirst,
          T.farmerMake([1, 2, 3, 4, 5, 6], []), T.farmerMake([1], [2, 3, 4, 5, 6]), T.farmerMake([], [4]),
          T.makeExtra(5), T.makeMissing(5), ...[1, 2].flatMap(turn => [T.hatch(1, turn), T.hatch(6, turn)]), T.chickIn(6), T.chickOut(6), T.hiding([1, 2, 3, 4, 5, 6]));
      }
      for (const l of ['number', 'with']) all.push(STORY.heard(l));
      const cap = document.getElementById('caption'), ans = document.getElementById('answer'), q = document.getElementById('question'), c = document.getElementById('carton');
      const verb = document.getElementById('verb');
      const heights = new Set(), cut = [];
      for (const hide of [false, true]) { document.getElementById('peek').hidden = !hide; document.getElementById('hint').hidden = hide;
        for (const line of all) { cap.textContent = text(line); heights.add(c.getBoundingClientRect().height); if (cap.scrollHeight > cap.clientHeight + 1) cut.push(text(line)); } }
      for (const v of ['did they say', 'can they make']) for (const t of ['m', 'cup 3', '•••', 'number', 'with']) {
        verb.textContent = v; ans.textContent = t; if (q.scrollWidth > q.clientWidth) cut.push(`question ${v} ${t}`);
      }
      return { heights: [...heights], cut: [...new Set(cut)] };
    });
    check(`cups never move ${w}x${h}`, still.heights.length === 1, JSON.stringify(still.heights));
    check(`no story line is cut off ${w}x${h}`, still.cut.length === 0, JSON.stringify(still.cut));
    check(`fits ${w}x${h}`, fits.bottom <= fits.h + 1 && fits.carton > h * 0.4 && fits.wide, JSON.stringify(fits));
  }

  // ---------- Laptop: sound mode, keyboard, mouse, hidden answer ----------
  page = await open(false);
  await page.click('#start');
  check('a laptop skips the wiggle check and the buzz settings', await visible(page) === 'setup' && !(await page.$eval('#setup [name=mode]', el => el.checkVisibility())));
  await page.click('[name=hide]');
  await page.click('#setup-done'); await sleep(300);
  check('and the TalkBack screen', await visible(page) === 'practice');
  check('laptop shows no sideways warning', await page.$eval('#sideways', el => getComputedStyle(el).display) === 'none');
  check('hidden answer', (await text(page, '#answer')) === '•••' && !(await page.$('#carton svg')));
  await page.hover('#peek'); await page.mouse.down();
  const key = await text(page, '#answer');
  await page.mouse.up();
  check('hold to peek', /^[a-e]$/.test(key) && (await text(page, '#answer')) === '•••', key);
  await take(page);
  await page.keyboard.down(String(LET[key][0])); await sleep(800);
  r = await take(page);
  check('a held number key cheeps and never vibrates', r.tones >= 3 && r.log.length === 0, JSON.stringify(r));
  await page.keyboard.up(String(LET[key][0])); await sleep(500);
  await take(page); await sleep(500);
  check('cheeping stops on key up', (await take(page)).tones === 0);
  const [mx, my] = await centre(page, LET[key][0]);
  await page.mouse.move(mx, my); await sleep(400);
  check('hovering cheeps', (await take(page)).tones >= 2);
  await page.mouse.move(5, 5); await sleep(50);
  await page.screenshot({ path: OUT + '10-laptop.png' });
  await page.keyboard.press('Enter'); await sleep(1400);
  check('Enter means Yes', !(await text(page, '#farm')).endsWith(' 0'), await text(page, '#farm'));
  const before = await text(page, '#farm');
  await page.click('[data-act=yes]'); await sleep(1400);
  check('a mouse click on Yes works', (await text(page, '#farm')) !== before);
  const mid2 = await text(page, '#farm');
  const n0 = +mid2.split(': ')[1];
  await page.hover('#peek'); await page.mouse.down(); const k2 = await text(page, '#answer'); await page.mouse.up();
  await page.focus('[data-act=yes]'); await page.keyboard.press('Enter'); await sleep(1400);
  check('Enter on the focused Yes button counts once', +(await text(page, '#farm')).split(': ')[1] === n0 + LET[k2].length, `${mid2} + ${k2} -> ${await text(page, '#farm')}`);

  await take(page); await page.click('[data-act=bed]'); await sleep(400);
  check('a laptop never hears about TalkBack', await visible(page) === 'summary' && !(await take(page)).spoken.some(s => s.includes('TalkBack')) && !(await page.$eval('#talkback-on', el => el.checkVisibility())));
  await page.evaluate(() => { data.set.mode = 'buzz'; save(); }); await page.reload();
  check('a laptop cheeps even if Buzz was saved', await page.evaluate(() => set.mode) === 'sound');

  // ---------- The Farmer's own letters ----------
  page = await open(true);
  await page.tap('#start'); await page.tap('#wiggle-yes');
  await page.type('#letters', '42'); await page.tap('#setup-done');
  check('text with no letter in it is refused', await visible(page) === 'setup');
  await page.$eval('#letters', el => { el.value = ''; }); await page.type('#letters', 'Mina');
  await page.screenshot({ path: OUT + '16-own-letters.png', fullPage: true });
  await page.tap('#setup-done'); await sleep(100);
  check('the sign shows what was typed', await visible(page) === 'ready' && (await text(page, '#place')).includes('Mina'));
  await page.screenshot({ path: OUT + '17-own-letters-ready.png' });
  await page.tap('#practise'); await sleep(600);
  const own = []; r = await take(page);
  check('no rule of the Henhouse is said for typed letters', !r.spoken.some(s => s.includes('top four')), JSON.stringify(r.spoken));
  for (let i = 0; i < 8; i++) { own.push(await text(page, '#answer')); await hold(page, 'yes'); await sleep(1600); }
  check('every letter of a name is named, then asked for, and nothing else', [own.slice(0, 4), own.slice(4)].every(l => l.sort().join('') === 'aimn') && await visible(page) === 'summary', own.join());
  await page.tap('#more'); await page.tap('#setup-done'); await page.tap('#practise'); await sleep(600);
  for (let i = 0; i < 4; i++) { await hold(page, 'yes'); await sleep(1600); }
  await sleep(600);
  const making = await page.evaluate(() => round?.make && 'mina'.includes(round.sign) && data.record[round.sign].yes > 0);
  check('a later session ends by making a letter the child knows', making, await text(page, '#question'));
  if (making) { await makeIt(page); check('then bedtime', await visible(page) === 'summary', await visible(page)); }
  await page.reload();
  check('typed letters are remembered', await page.$eval('#letters', el => el.value) === 'Mina');

  // ---------- Barn ----------
  page = await open(true);
  await page.tap('#start'); await page.tap('#wiggle-yes'); await pick(page, 'barn'); await page.tap('#setup-done'); await page.tap('#practise'); await sleep(700);
  r = await take(page);
  check("Barn's first visit doesn't spoil the rule", r.spoken.includes('Welcome to the Barn!') && !r.spoken.some(s => s.includes('always sits')), JSON.stringify(r.spoken));
  await page.evaluate(() => { enterCup(1); enterCup(null); }); await sleep(300);
  check('a brush across a cup is not counted as felt', await page.evaluate(() => round.found.size === 0));
  await page.evaluate(() => { for (const n of [1, 2, 3, 4, 5, 6]) enterCup(n); enterCup(null); }); await sleep(500);
  check('a letter the child never met is named before it is changed', (await take(page)).spoken.some(s => s.startsWith('This is the letter') && s.endsWith('Can you say it?')));

  // ---------- Each place has its own look, and the cups stay put ----------
  const looks = [], popups = [];
  page.on('dialog', d => { popups.push(d.message()); d.dismiss(); });
  for (const place of ['henhouse', 'barn', 'yard', 'words', 'numbers', 'shortcuts', 'bangla']) {
    await hold(page, 'bed'); await sleep(200); await page.tap('#more');
    await pick(page, place); await page.screenshot({ path: OUT + `12-${place}-setup.png`, fullPage: true });
    await page.tap('#setup-done'); await page.screenshot({ path: OUT + `12-${place}-ready.png` });
    const scene = await page.$eval('#place', el => el.innerHTML);
    await page.tap('#practise'); await sleep(700); await page.screenshot({ path: OUT + `12-${place}.png` });
    looks.push(await page.evaluate(scene => ({ scene, carton: getComputedStyle(document.getElementById('carton')).backgroundColor, cups: JSON.stringify([...document.querySelectorAll('#carton > div')].map(c => c.getBoundingClientRect())) }), scene));
  }
  const kinds = key => new Set(looks.map(l => l[key])).size;
  check('lifting the finger after Finish never taps Reset progress', popups.length === 0, popups.join());
  check('each place has its own scene and colours', kinds('scene') === 7 && kinds('carton') === 7);
  check('the cups are the same size in every place', kinds('cups') === 1);

  // ---------- Voice answers ----------
  page = await open(true);
  await page.tap('#start'); await page.tap('#wiggle-yes'); await page.tap('#setup-done'); await page.tap('#practise'); await sleep(700);
  const reply = () => page.$eval('#reply', el => el.textContent), farm = async () => +(await text(page, '#farm')).split(': ')[1];
  const speak = async (...words) => { await hold(page, 'voice'); await sleep(80); await take(page); if (words.length) await page.evaluate(w => hear(...w), words); await sleep(300); };
  check('voice is off until someone asks for it', await reply() === 'Hold: Yes!' && !(await page.evaluate(() => set.voice)));
  await hold(page, 'toggle', 200); await sleep(50);
  check('a quick touch on the switch does nothing', await reply() === 'Hold: Yes!');
  await hold(page, 'toggle'); await sleep(50);
  check('the switch turns Yes into Speak and says where the voice goes', await reply() === 'Hold: Speak' && (await text(page, '#caption')).includes('Google') && await page.$eval('#voice', el => el.getAttribute('aria-checked')) === 'true');
  check('switching alone never listens', await page.evaluate(() => ears.length) === 0);
  await page.screenshot({ path: OUT + '13-voice.png' });
  await hold(page, 'voice'); await sleep(80);
  check('holding Speak listens, with the app quiet', (await text(page, '#caption')).startsWith('Listening') && !(await page.evaluate(() => speechSynthesis.speaking)));
  await page.screenshot({ path: OUT + '14-listening.png' });
  const say1 = await text(page, '#answer'), wrong = say1 === 'a' ? 'b' : 'a';
  await take(page); await page.evaluate(w => hear(w), wrong); await sleep(300); r = await take(page);
  check('another letter is repeated back, never called wrong', r.spoken.length === 1 && r.spoken[0].startsWith(`I heard the letter ${wrong.toUpperCase()}`) && await farm() === 0, JSON.stringify(r.spoken));
  await speak('banana'); check('a stray word asks again', (await take(page)).spoken[0]?.startsWith("I didn't catch") && await farm() === 0);
  await speak(); await page.evaluate(() => ears.at(-1).onend()); await sleep(100);
  check('silence asks again', (await take(page)).spoken[0]?.startsWith("I didn't catch"));
  await speak(); await hold(page, 'tell'); await sleep(100); await page.evaluate(w => hear(w), say1); await sleep(100);
  check('another button stops the listening', await page.evaluate(() => ears.at(-1).aborted) && await farm() === 0);
  await speak(`It's the letter ${say1.toUpperCase()}.`); await sleep(700); r = await take(page);
  check('the right letter hatches the chicks', r.spoken.some(s => s.startsWith('Yes!')) && await farm() === LET[say1].length, JSON.stringify(r.spoken));
  await sleep(900);
  await page.evaluate(() => { play({ dots: LETTERS.k, answer: 'cup 3', hear: '3', ask: STORY.askNew, tell: [STORY.tellNew(3)], reveal: [STORY.reveal[3]] }); }); await sleep(100);
  const had = await farm();
  await speak('cup three'); await sleep(500);
  check('a cup number works in a challenge', await farm() === had + 2, await farm());
  await sleep(1500);
  for (const [w, h] of [[320, 568], [360, 640], [412, 892]]) {
    await page.setViewport({ width: w, height: h, hasTouch: true, isMobile: true });
    const cut = await page.evaluate(() => [...document.querySelectorAll('#strip .row > :not([hidden])')].filter(el => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth || el.getBoundingClientRect().height > 60).map(el => el.textContent));
    check(`Speak fits ${w}x${h}`, cut.length === 0 && await reply() === 'Hold: Speak', cut.join());
    if (w === 320) await page.screenshot({ path: OUT + '15-voice-small.png' });
  }
  await page.evaluate(() => { practise(); }); await sleep(500);
  await hold(page, 'voice'); await sleep(80); await hold(page, 'bed'); await sleep(100);
  check('bedtime stops the listening', await page.evaluate(() => ears.at(-1).aborted && !ear) && await visible(page) === 'summary');
  await page.tap('#more'); check('Settings shows voice is on', await page.$eval('[name=voice]', el => el.checked));
  await page.tap('#setup-done'); await page.tap('#practise'); await sleep(600);
  await speak(); await page.evaluate(() => { ears.at(-1).onerror({ error: 'not-allowed' }); ears.at(-1).onend(); }); await sleep(200); r = await take(page);
  check("if the phone can't listen, Yes comes back", await reply() === 'Hold: Yes!' && r.spoken.length === 1 && r.spoken[0].startsWith("I can't listen"), JSON.stringify(r.spoken));
  await page.evaluateOnNewDocument(() => { window.webkitSpeechRecognition = undefined; }); await page.reload();
  check('no voice controls without speech recognition', await page.$$eval('.voice-only', els => els.length === 3 && els.every(el => el.hidden)));

  // ---------- Lab ----------
  page = await open(true, '?lab');
  await page.tap('#start'); await sleep(400);
  check('lab opens on g', (await text(page, '#answer')) === 'g');
  await page.select('[name=pattern]', 'pulse'); await take(page);
  await touch(page, 'touchStart', [await centre(page, 1)]); await sleep(50); await touch(page, 'touchEnd', []);
  check('lab switches pattern', (await take(page)).log.includes(120));
  await hold(page, 'yes'); await sleep(1400);
  await page.screenshot({ path: OUT + '11-lab.png' });
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('braille-coop')));
  check('lab keeps settings but not chicks', saved.set.pattern === 'pulse' && saved.farm === 0 && !saved.record.g, JSON.stringify(saved));

  // ---------- Offline ----------
  page = await open(true);
  await page.waitForFunction(() => document.getElementById('offline').textContent !== '', { timeout: 10000 });
  await page.reload();
  const net = []; page.on('request', q => { if (!q.url().startsWith('data:')) net.push(q); });
  const sw = await browser.waitForTarget(t => t.type() === 'service_worker');
  await page.setOfflineMode(true);
  await page.reload();
  check('loads offline', (await text(page, 'h1')) === 'Braille Coop' && await page.evaluate(() => typeof STORY === 'object'));
  check('every request came from the cache', net.length > 0 && net.every(q => q.response()?.fromServiceWorker() || /icon|manifest/.test(q.url())), net.map(q => q.url()).join());

  check('no page errors', errors.length === 0, errors.join('\n'));
  await browser.close();
  console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
