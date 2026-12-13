// Drives the app in real Chrome with emulated touch; records every vibrate call and spoken line.
const puppeteer = require('puppeteer-core');
const assert = require('node:assert');
const URL = process.argv[2] || 'http://localhost:8137/';
const OUT = __dirname + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : extra); };

const spy = () => {
  window.log = []; window.spoken = []; window.tones = 0;
  Navigator.prototype.vibrate = function (p) { log.push(Array.isArray(p) ? 'pattern' : p); return true; };
  // Fake speech: deterministic, ends after 150 ms, honours cancel.
  let queue = [], busy = false, timer;
  const next = () => { const u = queue.shift(); if (!u) { busy = false; return; } busy = true; spoken.push(u.text); timer = setTimeout(() => { u.onend && u.onend({}); next(); }, 150); };
  const fake = { get speaking() { return busy; }, get pending() { return queue.length > 0; }, speak(u) { queue.push(u); if (!busy) next(); }, cancel() { clearTimeout(timer); queue = []; busy = false; } };
  Object.defineProperty(window, 'speechSynthesis', { get: () => fake });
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

  const letters = [];
  const LET = await page.evaluate(() => LETTERS);
  for (let i = 0; i < 5; i++) {
    const letter = (await text(page, '#answer')).replace(/[“”]/g, '');
    letters.push(letter);
    await take(page);
    let p = await centre(page, 1);
    await touch(page, 'touchStart', [p]);
    for (const n of [2, 3, 4, 5, 6]) { p = await centre(page, n); await touch(page, 'touchMove', [p]); await sleep(130); }
    await touch(page, 'touchEnd', []);
    await sleep(400);
    r = await take(page);
    const buzzes = r.log.filter(x => x === 5000).length;
    check(`${letter}: buzzes once per raised cup`, buzzes === LET[letter].length, `${buzzes} vs ${LET[letter]} ${JSON.stringify(r.log)}`);
    check(`${letter}: a tap per empty cup`, r.tones === 6 - LET[letter].length + 2, r.tones);
    check(`${letter}: buzz is off after lifting`, r.log.at(-1) === 0);
    check(`${letter}: says found all, then asks`, r.spoken.some(s => s.startsWith('You found')) && r.spoken.at(-1) === 'Which letter do the chicks make?', JSON.stringify(r.spoken));
    if (i === 0) {
      await page.screenshot({ path: OUT + '5-practice.png' });
      await hold(page, 'yes', 200); await sleep(100);
      check('a quick touch on Yes does nothing', (await text(page, '#farm')).endsWith(' 0'));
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
    await hold(page, 'yes');
    await sleep(300);
    if (i === 0) await page.screenshot({ path: OUT + '6-hatched.png' });
    r = await take(page);
    check(`${letter}: hatching doesn't vibrate`, r.log.every(x => x === 0), JSON.stringify(r.log));
    await sleep(1100);
  }
  check('first session is a–e, shuffled', [...letters].sort().join('') === 'abcde', letters.join(''));

  // ---------- Mother Hen's challenge ----------
  await sleep(300);
  check('challenge starts with a', (await text(page, '#answer')) === '“a”', await text(page, '#answer'));
  await hold(page, 'yes'); await sleep(1500);
  r = await take(page);
  check('challenge intro spoken', r.spoken.some(s => s.includes('challenge')), JSON.stringify(r.spoken));
  check('then asks which cup is new', (await text(page, '#answer')) === '“cup 3”' && r.spoken.some(s => s.startsWith('Something changed')), JSON.stringify(r.spoken));
  await page.screenshot({ path: OUT + '7-challenge.png' });
  await hold(page, 'yes'); await sleep(3300);
  r = await take(page);
  check('Mother Hen reveals herself and links a to k', r.spoken.some(s => s.includes('Mother Hen! I always sit in cup 3')) && r.spoken.some(s => s.includes("That's the letter K")), JSON.stringify(r.spoken));
  check('ends at bedtime with the TalkBack reminder', await visible(page) === 'summary' && r.spoken.some(s => s.includes('Good night')), await visible(page));
  await page.screenshot({ path: OUT + '8-summary.png', fullPage: true });
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('braille-coop')));
  const total = [...letters, 'a', 'k'].reduce((n, l) => n + LET[l].length, 0);
  check('farm counts every chick', saved.farm === total, `${saved.farm} vs ${total}`);
  check('a letter that needed help has no streak', saved.record[letters[0]].streak === (letters[0] === 'a' ? 1 : 0));
  check('k is met, not answered', saved.record.k.yes === 0);
  await page.reload();
  check('progress survives closing', (await text(page, '#farm-line')).includes(`${total} chicks`));
  await page.tap('#start'); await sleep(200);
  check('returning family skips setup', await visible(page) === 'ready');

  // ---------- Two touches: palm and finger ----------
  await page.tap('#practise'); await sleep(900);
  const second = (await text(page, '#answer')).replace(/[“”]/g, '');
  check('next session brings new letters', 'fghij'.includes(second), second);
  const palm = [...await centre(page, 6), 1];
  await touch(page, 'touchStart', [palm]); await sleep(650);
  await take(page);
  const raised = LET[second][0];
  let f = [...await centre(page, raised), 2];
  await touch(page, 'touchStart', [palm, f]); await sleep(150);
  r = await take(page);
  check('a finger is felt while a palm rests', r.log.includes(5000), JSON.stringify(r.log));
  await touch(page, 'touchEnd', [palm]); await sleep(50);
  r = await take(page); check('lifting the palm keeps the buzz', r.log.length === 0, JSON.stringify(r) + await page.evaluate(() => tracker.count)); check('only the finger is left', await page.evaluate(() => tracker.count) === 1);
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
      const L = LETTERS, all = [...Object.values(STORY).filter(Array.isArray), ...Object.values(STORY.welcome), ...Object.values(STORY.reveal)];
      for (const l in L) { all.push(STORY.tell(l, L[l]), STORY.hatch(L[l].length), STORY.found(L[l].length)); const g = growsFrom(l); if (g) all.push(STORY.link(l, g.base, g.cup), STORY.tellNew(g.cup)); }
      const cap = document.getElementById('caption'), ans = document.getElementById('answer'), q = document.getElementById('question'), c = document.getElementById('carton');
      const heights = new Set(), cut = [];
      for (const hide of [false, true]) { document.getElementById('peek').hidden = !hide; document.getElementById('hint').hidden = hide;
        for (const t of ['“m”', '“cup 3”', '•••']) { ans.textContent = t; if (q.scrollWidth > q.clientWidth) cut.push('question ' + t);
          for (const line of all) { cap.textContent = line[1]; heights.add(c.getBoundingClientRect().height); if (cap.scrollHeight > cap.clientHeight + 1) cut.push(line[1]); } } }
      return { heights: [...heights], cut: [...new Set(cut)] };
    });
    check(`cups never move ${w}x${h}`, still.heights.length === 1, JSON.stringify(still.heights));
    check(`no story line is cut off ${w}x${h}`, still.cut.length === 0, JSON.stringify(still.cut));
    check(`fits ${w}x${h}`, fits.bottom <= fits.h + 1 && fits.carton > h * 0.4 && fits.wide, JSON.stringify(fits));
  }

  // ---------- Laptop: sound mode, keyboard, mouse, hidden answer ----------
  page = await open(false);
  await page.click('#start'); await page.click('#wiggle-no');
  await page.click('[name=hide]');
  await page.click('#setup-done'); await page.click('#practise'); await sleep(300);
  check('laptop shows no sideways warning', await page.$eval('#sideways', el => getComputedStyle(el).display) === 'none');
  check('hidden answer', (await text(page, '#answer')) === '•••' && !(await page.$('#carton svg')));
  await page.hover('#peek'); await page.mouse.down();
  const key = (await text(page, '#answer')).replace(/[“”]/g, '');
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
  await page.hover('#peek'); await page.mouse.down(); const k2 = (await text(page, '#answer')).replace(/[“”]/g, ''); await page.mouse.up();
  await page.focus('[data-act=yes]'); await page.keyboard.press('Enter'); await sleep(1400);
  check('Enter on the focused Yes button counts once', +(await text(page, '#farm')).split(': ')[1] === n0 + LET[k2].length, `${mid2} + ${k2} -> ${await text(page, '#farm')}`);

  // ---------- Barn ----------
  page = await open(true);
  await page.tap('#start'); await page.tap('#wiggle-yes'); await page.tap('[value=barn]'); await page.tap('#setup-done'); await page.tap('#practise'); await sleep(700);
  r = await take(page);
  check("Barn's first visit doesn't spoil the rule", r.spoken.includes('Welcome to the Barn!') && !r.spoken.some(s => s.includes('always sits')), JSON.stringify(r.spoken));

  // ---------- Lab ----------
  page = await open(true, '?lab');
  await page.tap('#start'); await sleep(400);
  check('lab opens on g', (await text(page, '#answer')) === '“g”');
  await page.select('[name=pattern]', 'pulse'); await take(page);
  await touch(page, 'touchStart', [await centre(page, 1)]); await sleep(50); await touch(page, 'touchEnd', []);
  check('lab switches pattern', (await take(page)).log.includes('pattern'));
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
