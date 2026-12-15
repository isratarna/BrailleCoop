// Drives the new places, the Farmer's hints, the make round and the teacher note in real Chrome.
// Speech and ears are faked, so the tests stay silent.
const puppeteer = require('puppeteer-core');
const URL = process.argv[2] || 'http://localhost:8137/';
const OUT = __dirname + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : extra); };
const BANGLA_SCRIPT = /[\u0980-\u09FF]/;
const ENGLISH = { name: 'Microsoft David', lang: 'en-US', localService: true };
const BANGLA = { name: 'Bangla fake', lang: 'bn-BD', localService: true };
const KOLKATA = { name: 'Microsoft Tanishaa female', lang: 'bn-IN', localService: true };
const NABANITA = { name: 'Microsoft Nabanita', lang: 'bn-BD', localService: false };
const PHONE = { width: 412, height: 892, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

// Fake speech records each line and the voice it asked for. The fake utterance takes plain properties.
const spy = voices => {
  window.log = []; window.spoken = []; window.utter = []; window.longest = 0;
  Navigator.prototype.vibrate = function (p) { log.push(p === 1 ? 0 : p); longest = Math.max(longest, ...[p].flat()); return true; };
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  let queue = [], busy = false, timer;
  const next = () => {
    const u = queue.shift();
    if (!u) { busy = false; return; }
    busy = true;
    spoken.push(u.text);
    utter.push({ text: u.text, lang: u.lang, voice: u.voice?.name ?? null });
    timer = setTimeout(() => { u.onend?.({}); next(); }, 150);
  };
  const fake = { getVoices: () => voices, get speaking() { return busy; }, get pending() { return queue.length > 0; }, speak(u) { queue.push(u); if (!busy) next(); }, cancel() { clearTimeout(timer); queue = []; busy = false; } };
  Object.defineProperty(window, 'speechSynthesis', { get: () => fake });
  window.ears = [];
  window.webkitSpeechRecognition = class { start() { ears.push(this); setTimeout(() => this.onstart?.(), 20); } abort() { this.aborted = true; setTimeout(() => this.onend?.(), 20); } };
  window.SpeechRecognition = undefined;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  async function open(voices = [ENGLISH]) {
    const page = await (await browser.createBrowserContext()).newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.evaluateOnNewDocument(spy, voices);
    await page.setViewport(PHONE);
    await page.goto(URL);
    page.cdp = await page.createCDPSession();
    return page;
  }
  const touch = (page, type, pts) => page.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  const centre = (page, n) => page.evaluate(n => { const b = document.querySelectorAll('#carton > div')[n - 1].getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, n);
  const mid = (page, sel) => page.$eval(sel, el => { const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  const text = (page, sel) => page.$eval(sel, el => el.textContent);
  const caption = page => text(page, '#caption');
  const reply = page => text(page, '#reply');
  const visible = page => page.evaluate(() => document.querySelector('section:not([hidden])').id);
  const hold = async (page, act) => { const p = await mid(page, `[data-act=${act}]`); await touch(page, 'touchStart', [p]); await sleep(650); await touch(page, 'touchEnd', []); };
  // A quick touch in a cup: feels it, or puts a chick in or takes it out in a make round.
  const tap = async (page, n) => { await touch(page, 'touchStart', [await centre(page, n)]); await sleep(60); await touch(page, 'touchEnd', []); await sleep(60); };
  // The places sit in closed <details> groups, so open the group before choosing a place.
  const pick = (page, value) => page.evaluate(v => { const r = document.querySelector(`[name=chapter][value=${v}]`); r.closest('details')?.setAttribute('open', ''); r.click(); }, value);
  const cupSizes = page => page.evaluate(() => JSON.stringify([...document.querySelectorAll('#carton > div')].map(c => { const b = c.getBoundingClientRect(); return [b.width, b.height]; })));

  // The make round as a child plays it: a slide only feels, a tap puts a chick in, Check hints, then hatches.
  async function makeChecks(page) {
    const dots = await page.evaluate(() => round.dots);
    const extra = [1, 2, 3, 4, 5, 6].find(n => !dots.includes(n)); // a cup this sign doesn't use
    const built = () => page.evaluate(() => [...round.built].sort().join());
    const before = await built();
    await touch(page, 'touchStart', [await centre(page, extra)]);
    await touch(page, 'touchMove', [await centre(page, dots[0])]);
    await sleep(500); await touch(page, 'touchEnd', []); await sleep(100);
    check('make: a slide only feels', await built() === before, await built());
    await tap(page, extra);
    check('make: a tap puts a chick in', await built() === String(extra), await built());
    await page.screenshot({ path: OUT + 'places-make.png' });
    const farm = await page.evaluate(() => data.farm);
    await hold(page, 'yes'); await sleep(1500);
    const expected = await page.evaluate(() => lines.farmerMake(round.dots.filter(n => !round.built.has(n)), [...round.built].filter(n => !round.dots.includes(n))));
    check('make: Check hints about the extra chick', expected !== '' && await caption(page) === expected && await page.evaluate(() => !!round), await caption(page));
    await tap(page, extra);
    for (const n of dots) await tap(page, n);
    check('make: the carton matches the sign', await built() === [...dots].sort().join(), await built());
    await hold(page, 'yes'); await sleep(1500);
    check('make: Check hatches the chicks', await page.evaluate(() => round === null) && await page.evaluate(() => data.farm) - farm === dots.length);
  }

  // Yes for every round, and the make round as above. Returns whether it reached bedtime and had a make round.
  async function playToBedtime(page) {
    let made = false;
    for (let i = 0; i < 200 && await visible(page) !== 'summary'; i++) {
      if (!made && await page.evaluate(() => !!round?.make)) { made = true; await makeChecks(page); }
      else await hold(page, 'yes');
      await sleep(900);
    }
    return { bedtime: (await visible(page)) === 'summary', made };
  }

  // Voice on in Numbers: the number sign can't be heard, so it says Yes; a digit round says Speak.
  async function numbersVoice(page) {
    await hold(page, 'toggle'); await sleep(100);
    check('voice on: a round the phone cannot hear still says Yes', await reply(page) === 'Hold: Yes!', await reply(page));
    await hold(page, 'yes');
    await page.waitForFunction(() => round?.hear, { timeout: 20000 });
    check('voice on: a round the phone can hear says Speak', await reply(page) === 'Hold: Speak', await reply(page));
    await hold(page, 'toggle'); await sleep(100);
    check('voice off again: Yes', await reply(page) === 'Hold: Yes!', await reply(page));
  }

  // ---------- The Farmer's hints, with d: cups 1, 4 and 5 ----------
  let page = await open();
  await page.tap('#start'); await page.tap('#wiggle-yes');
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  await page.screenshot({ path: OUT + 'places-settings.png', fullPage: true });
  check('settings offer the four new places', await page.evaluate(() => ['words', 'numbers', 'shortcuts', 'bangla'].every(v => document.querySelector(`[name=chapter][value=${v}]`))));
  check('the Bangla language button is in Bangla', await page.evaluate(() => document.querySelector('[name=language][value=bangla]').closest('label').lang === 'bn'));
  await page.tap('#setup-done');
  await page.evaluate(() => { show('practice'); play(feelLetter('d')); });
  await sleep(1000);
  check('the strip asks about d', await text(page, '#answer') === 'd');

  await tap(page, 1);
  await hold(page, 'again'); await sleep(1500);
  check('a missed cup: the child hears how many chicks are hiding', await page.evaluate(() => spoken.some(s => s.startsWith('Two chicks are still hiding'))));
  check('a missed cup: the Farmer names cups 4 and 5 on the strip', await caption(page) === "They haven't felt cups 4 and 5 yet. Guide the finger there.", await caption(page));
  check('the Farmer hint is never spoken', !(await page.evaluate(() => spoken)).some(s => s.includes("haven't felt")));
  check('the hint sits in the strip, and is quiet for screen readers', await page.evaluate(() => document.getElementById('strip').contains(document.getElementById('caption')) && document.getElementById('caption').getAttribute('aria-live') === 'off'));

  // One miss is not yet a pattern for the teacher; a second miss of the same cups is.
  await page.evaluate(() => showRecord());
  check('the teacher note leaves out a single miss', !(await text(page, '#note-text')).includes('Often missed'));
  await page.evaluate(() => show('practice'));
  await tap(page, 1);
  await hold(page, 'again'); await sleep(1500);
  await page.evaluate(() => showRecord());
  check('the teacher note names cups missed twice', (await text(page, '#note-text')).includes('Often missed: cup 4 (2 times), cup 5 (2 times)'), await text(page, '#note-text'));
  await page.evaluate(() => show('practice'));

  // Twin: every cup is felt, but the phone hears the twin's name.
  for (const n of [1, 4, 5]) await tap(page, n);
  await sleep(1000);
  await hold(page, 'again'); await sleep(1500);
  check('the twin hint names F and says the mirror twin', await caption(page) === "Did they say F? It's D's mirror twin. Have them feel the left side first.", await caption(page));
  check('the child hears the left side first', await page.evaluate(() => spoken.some(s => s.startsWith("Let's feel again"))));

  // A screen reader's click feels the cup and lets go; a real touch lets go at once, not after the wait.
  await page.evaluate(() => { longest = 0; document.querySelectorAll('#carton > div')[0].click(); });
  check('a click with detail 0 on a cup enters it', await page.evaluate(() => cup) === 1);
  await sleep(300);
  check('and the cup buzzes', await page.evaluate(() => longest) > 0);
  await sleep(700);
  check('then lets go after the wait', await page.evaluate(() => cup) === null);
  await touch(page, 'touchStart', [await centre(page, 2)]); await sleep(200); await touch(page, 'touchEnd', []); await sleep(100);
  check('a real touch lets go at once', await page.evaluate(() => cup) === null);
  await page.browserContext().close();

  // ---------- Hide the answer: no hint names a cup or a letter ----------
  page = await open();
  await page.tap('#start'); await page.tap('#wiggle-yes');
  await page.click('[name=hide]');
  await page.tap('#setup-done');
  await page.evaluate(() => { show('practice'); play(feelLetter('d')); });
  await sleep(1000);
  check('hide: the strip shows dots, not the letter', await text(page, '#answer') === '•••');
  const named = s => /cup|letter|\b[A-Z]\b/.test(s);
  await tap(page, 1);
  await hold(page, 'again'); await sleep(1500);
  check('hide: the missed-cup hint names no cup', await caption(page) === "They haven't felt every chick yet." && !named(await caption(page)), await caption(page));
  for (const n of [1, 4, 5]) await tap(page, n);
  await sleep(1000);
  await hold(page, 'again'); await sleep(1500);
  check('hide: the twin hint names no letter', await caption(page) === 'This one has a mirror twin. Have them feel the left side first.', await caption(page));
  await page.browserContext().close();

  // ---------- Each new place, played to bedtime, twice: a first session has no make round ----------
  const sizes = [];
  for (const place of ['words', 'numbers', 'shortcuts', 'bangla']) {
    page = await open(place === 'bangla' ? [ENGLISH, BANGLA] : [ENGLISH]);
    await page.tap('#start'); await page.tap('#wiggle-yes');
    if (place === 'bangla') await page.evaluate(() => { document.querySelector('[name=language][value=bangla]').click(); });
    else await pick(page, place);
    await page.tap('#setup-done');
    if (place === 'numbers') { // count the rounds that ask for the number sign
      await page.evaluate(() => {
        const first = play; window.numberRounds = 0;
        window.play = (next, ...intro) => { if (next.answer === 'number') numberRounds++; return first(next, ...intro); };
      });
    }
    await page.tap('#practise'); await sleep(700);
    sizes.push(await cupSizes(page));
    await page.screenshot({ path: OUT + `places-${place}.png` });
    if (place === 'numbers') await numbersVoice(page);
    const first = await playToBedtime(page);
    check(`${place}: a first session reaches bedtime with no make round`, first.bedtime && !first.made, JSON.stringify(first));
    if (place === 'numbers') {
      check('the number sign is asked once in a session', await page.evaluate(() => numberRounds) === 1);
      check('the summary explains the carton', (await text(page, '#summary')).includes('To feel these for real, put balls in the same cups of a six-egg carton.'));
      check('the summary has the teacher note', !(await page.$eval('#teacher', el => el.hidden)) && (await text(page, '#note-text')).startsWith('Braille Coop practice note'));
      await page.screenshot({ path: OUT + 'places-summary.png', fullPage: true });
    }
    // Second session: the sign said most, with a Yes already, gets the make round.
    await page.evaluate(() => show('ready'));
    await page.tap('#practise'); await sleep(700);
    const second = await playToBedtime(page);
    check(`${place}: a second session ends with a make round, then bedtime`, second.bedtime && second.made, JSON.stringify(second));
    if (place === 'numbers') check('the number sign is not asked again', await page.evaluate(() => numberRounds) === 1);
    if (place === 'bangla') {
      const heard = await page.evaluate(() => utter);
      const bangla = heard.filter(u => BANGLA_SCRIPT.test(u.text)), english = heard.filter(u => !BANGLA_SCRIPT.test(u.text));
      check('bangla: Bangla lines are spoken with the Bangla voice', bangla.length > 0 && bangla.every(u => u.voice === 'Bangla fake' && u.lang === 'bn-BD'), JSON.stringify(bangla.slice(0, 2)));
      check('bangla: English lines use the phone voice', english.length > 0 && english.every(u => u.voice === null && u.lang === 'en-US'), JSON.stringify(english.slice(0, 2)));
    }
    await page.browserContext().close();
  }
  check('the cups keep their size in every place', sizes.length === 4 && sizes.every(s => s === sizes[0]) && JSON.parse(sizes[0]).length === 6, sizes.join(' | '));

  // Bangladesh's voices first, a woman's first, then any other Bangla voice.
  for (const [voices, name] of [[[KOLKATA, BANGLA, NABANITA], NABANITA.name], [[KOLKATA, BANGLA], BANGLA.name], [[KOLKATA], KOLKATA.name], [[], null]]) {
    page = await open(voices);
    check(`bangla voice from ${voices.length}: ${name}`, await page.evaluate(() => bnVoice()?.name ?? null) === name);
    await page.browserContext().close();
  }

  // Without any Bangla voice, the Bangla place is said in English.
  page = await open([ENGLISH]);
  await page.tap('#start'); await page.tap('#wiggle-yes');
  await page.evaluate(() => { document.querySelector('[name=language][value=bangla]').click(); });
  await page.tap('#setup-done');
  await page.tap('#practise'); await sleep(800);
  check('bangla without a Bangla voice is said in English', await page.evaluate(() => spoken.includes("Let's find some Bangla letters!") && !utter.some(u => u.voice)));
  await page.browserContext().close();

  check('no page errors', errors.length === 0, errors.join('\n'));
  await browser.close();
  console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
