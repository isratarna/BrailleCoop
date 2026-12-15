// UX paths and a random-play stress test. Browser time is sped up so hundreds of rounds finish quickly.
const puppeteer = require('puppeteer-core');
const URL = process.argv[2] || 'http://localhost:8137/', SEED = +(process.argv[3] || 1), STEPS = +(process.argv[4] || 1500);
let rnd = SEED; const rand = n => { rnd = (rnd * 1103515245 + 12345) % 2147483648; return Math.floor(rnd / 2147483648 * n); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0; const check = (n, ok, x = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', n, ok ? '' : x); };
const spy = () => {
  window.spoken = []; window.buzzing = false; window.locks = 0;
  // 1 ms is how the app stops a buzz; the 300 ms cue for a chick going in ends by itself.
  Navigator.prototype.vibrate = p => { if (p !== 300) buzzing = p > 1; return true; };
  if (window.WakeLock) WakeLock.prototype.request = async () => { locks++; return { release() { locks--; } }; };
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / (window.FAST || 1), ...a);
  let q = [], busy = false, t;
  const next = () => { const u = q.shift(); if (!u) { busy = false; return; } busy = true; spoken.push(u.text); t = st(() => { busy = false; u.onend?.({}); next(); }, 100 / (window.FAST || 1)); };
  Object.defineProperty(window, 'speechSynthesis', { get: () => ({ getVoices: () => [], get speaking() { return busy; }, get pending() { return q.length > 0; }, speak(u) { q.push(u); if (!busy) next(); }, cancel() { clearTimeout(t); q = []; busy = false; } }) });
};
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const errors = [];
  const open = async () => {
    const page = await (await browser.createBrowserContext()).newPage();
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.evaluateOnNewDocument(spy);
    await page.setViewport({ width: 412, height: 892, hasTouch: true, isMobile: true });
    await page.goto(URL); page.cdp = await page.createCDPSession(); return page;
  };
  const screen = p => p.evaluate(() => document.querySelector('section:not([hidden])').id);
  const back = async p => { await p.evaluate(() => history.back()); await sleep(150); };

  let page = await open();
  await page.tap('#start'); await page.tap('#wiggle-yes');
  await back(page); check('Back from setup goes to the wiggle check', await screen(page) === 'wiggle', await screen(page));
  await back(page); check('Back again goes to the welcome screen', await screen(page) === 'welcome', await screen(page));
  await page.tap('#start'); await page.tap('#wiggle-yes'); await page.tap('#setup-done'); await page.tap('#practise'); await sleep(200);
  check('screen kept awake in practice', await page.evaluate(() => locks) === 1);
  for (let i = 0; i < 3; i++) await back(page);
  check('Back during practice stays in practice', await screen(page) === 'practice', await screen(page));
  check('and the letter is still there', await page.evaluate(() => !!round));
  await page.evaluate(() => { spoken = []; Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  check('leaving the app stops the buzz', !(await page.evaluate(() => buzzing)));
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(150);
  check('coming back says where to start', (await page.evaluate(() => spoken)).some(s => s.startsWith('Start at')));
  await page.evaluate(() => act('bed')); await sleep(100);
  check('screen may sleep after bedtime', await page.evaluate(() => locks) === 0, await page.evaluate(() => locks));
  await back(page); check('Back from bedtime never reopens an empty carton', await screen(page) === 'ready', await screen(page));
  await page.tap('#practise'); await sleep(100); check('and practice can start again', await screen(page) === 'practice' && await page.evaluate(() => !!round));

  // Broken saved data must not brick the app.
  for (const bad of ['{{{', 'null', '[]', '"x"', '{"farm":3,"record":null,"set":null}', '{"farm":"x","record":[],"set":{"pattern":"zzz","chapter":"nope","letters":5}}', '{"farm":9,"record":{"b":5,"a":{"yes":2,"streak":1}},"set":{"hide":"yes"}}']) {
    const p = await open(); await p.evaluate(b => localStorage.setItem('braille-coop', b), bad); await p.reload();
    const before = errors.length; await p.tap('#start'); await sleep(50); await p.evaluate(() => { document.getElementById('practise').click(); }); await sleep(150);
    await p.evaluate(() => { enterCup(1); enterCup(null); }); check(`survives saved data ${bad.slice(0, 30)}`, errors.length === before && await p.evaluate(() => !!round), errors.slice(before).join()); errors.length = before; await p.close();
  }

  { const p = await open(); await p.evaluate(() => localStorage.setItem('braille-coop', JSON.stringify({ farm: 14, record: { a: { yes: 2, streak: 1 } }, set: { ready: true, chapter: 'barn', quiet: true, gap: '50' } }))); await p.reload();
    const d = await p.evaluate(() => data); check('keeps good saved data', d.farm === 14 && d.record.a.yes === 2 && d.set.chapter === 'barn' && d.set.quiet && d.set.gap === '50' && d.set.ready, JSON.stringify(d)); await p.close(); }

  // A patient family: always answers Yes. Everything must become Familiar.
  page = await open(); await page.evaluate(() => { window.FAST = 60; });
  await page.tap('#start'); await page.tap('#wiggle-yes'); await page.tap('#setup-done');
  const result = await page.evaluate(async () => {
    const nap = ms => new Promise(r => { const c = new MessageChannel(), t = performance.now(); c.port1.onmessage = () => performance.now() - t < ms ? c.port2.postMessage(0) : r(); c.port2.postMessage(0); });
    let sessions = 0, rounds = 0, farm = 0, bad = [];
    for (const ch of ['henhouse', 'barn', 'yard']) {
      set.chapter = ch;
      for (let i = 0; i < 40 && !CHAPTERS[ch].every(l => levelOf(data.record[l]) === 'Familiar'); i++) {
        practise(); sessions++; let n = 0;
        while (document.body.dataset.screen === 'practice') {
          if (round?.make) { const before = data.farm, dots = round.dots; for (const d of dots) toggle(d); act('yes'); await nap(1); n++; rounds++; if (data.farm !== before + dots.length) bad.push('make farm ' + before + ' ' + data.farm); }
          else if (round) { const before = data.farm, dots = round.dots; for (const d of [1, 2, 3, 4, 5, 6]) { enterCup(d); await nap(170); } enterCup(null); if (round.found.size !== dots.length) bad.push('found'); act('yes'); await nap(1); n++; rounds++; if (data.farm !== before + dots.length) bad.push('farm ' + before + ' ' + data.farm); }
          await nap(2); if (n > 12) { bad.push('endless session'); break; }
        }
        if (n < 3 || n > 9) bad.push(`${ch} session of ${n} rounds`); // up to 8 letter rounds, then the make round
      }
    }
    return { sessions, rounds, bad, farm: data.farm, familiar: Object.keys(LETTERS).filter(l => levelOf(data.record[l]) === 'Familiar').length };
  });
  check(`all 26 letters reach Familiar (${result.sessions} sessions, ${result.rounds} rounds, ${result.farm} chicks)`, result.familiar === 26 && !result.bad.length, JSON.stringify(result));

  // Random play: fingers, palms, brushes, every button, turning, Back, leaving the app.
  page = await open(); await page.evaluate(() => { window.FAST = 8; });
  await page.tap('#start'); await page.tap('#wiggle-yes'); await page.tap('#setup-done'); await page.tap('#practise');
  const down = new Map(); let bad = [], count = {}, farm = 0;
  const send = (type, pts) => page.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  for (let i = 0; i < STEPS; i++) {
    const r = rand(100), spot = id => ({ id, x: 2 + rand(408), y: 2 + rand(888) });
    let what;
    if (r < 22 && down.size < 4) { what = 'down'; const id = [0, 1, 2, 3].find(n => !down.has(n)); down.set(id, spot(id)); await send('touchStart', [...down.values()]); }
    else if (r < 62 && down.size) { what = 'move'; const ids = [...down.keys()], id = ids[rand(ids.length)], p = down.get(id); p.x = Math.min(410, Math.max(1, p.x + rand(240) - 120)); p.y = Math.min(890, Math.max(1, p.y + rand(240) - 120)); await send('touchMove', [...down.values()]); }
    else if (r < 80 && down.size) { what = 'up'; const ids = [...down.keys()], id = ids[rand(ids.length)], p = down.get(id); down.delete(id); await send('touchEnd', [p]); }
    else if (r < 83 && down.size) { what = 'cancel'; await send('touchCancel', []); down.clear(); }
    else if (r < 93) { what = 'button'; await page.evaluate(a => act(a), ['yes', 'yes', 'yes', 'again', 'tell'][rand(5)]); }
    else if (r < 94) { what = 'bed'; await page.evaluate(() => act('bed')); }
    else if (r < 95) { what = 'back'; await page.evaluate(() => history.back()); }
    else if (r < 97) { what = 'blur'; await page.evaluate(() => dispatchEvent(new Event('blur'))); }
    else { what = 'wait'; await sleep(60); }
    count[what] = (count[what] || 0) + 1;
    const s = await page.evaluate(() => ({ screen: document.querySelectorAll('section:not([hidden])').length, id: document.body.dataset.screen, buzzing, cup, touches: tracker.count, raised: !!(round && cup && (round.make ? round.built.has(cup) : round.dots.includes(cup))), farm: data.farm, strip: document.getElementById('carton').getBoundingClientRect().height, saved: JSON.parse(localStorage.getItem('braille-coop')).farm }));
    if (s.screen !== 1) bad.push(`${i} ${what}: ${s.screen} screens`);
    if (s.buzzing && !s.raised) bad.push(`${i} ${what}: buzzing with no chick under the finger ${JSON.stringify(s)}`);
    if (!down.size && (s.buzzing || s.cup)) bad.push(`${i} ${what}: still in a cup with no fingers down ${JSON.stringify(s)}`);
    if (s.farm < farm || s.farm !== s.saved) bad.push(`${i} ${what}: farm ${farm} -> ${s.farm}, saved ${s.saved}`);
    farm = s.farm;
    if (s.id !== 'practice') { if (down.size) { await send('touchCancel', []); down.clear(); } await page.evaluate(() => { set.chapter = ['henhouse', 'barn', 'yard'][Math.floor(Math.random() * 3)]; set.letters = ['', '', 'Mina', 'wow', 'Zoë'][Math.floor(Math.random() * 5)]; practise(); }); }
  }
  check(`random play, seed ${SEED}, ${STEPS} steps, ${farm} chicks ${JSON.stringify(count)}`, !bad.length, bad.slice(0, 5).join('\n'));
  check('no page errors', !errors.length, [...new Set(errors)].join('\n'));
  await browser.close(); console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
