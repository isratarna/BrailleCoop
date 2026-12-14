// Sound mode, start to finish, in Safari's engine and Firefox.
const pw = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let failed = 0;
  for (const [name, opts] of [['webkit', pw.devices['iPhone 13']], ['webkit', { viewport: { width: 1366, height: 768 } }], ['firefox', { viewport: { width: 1366, height: 768 } }]]) {
    const b = await pw[name].launch(name === 'firefox' ? { firefoxUserPrefs: { 'media.volume_scale': '0.0' } } : {}); const p = await (await b.newContext(opts)).newPage();
    const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    const label = name + (opts.isMobile ? ' iPhone' : ' laptop'), check = (n, ok, x = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', label, n, ok ? '' : x); };
    await p.addInitScript(() => { if (!window.SpeechSynthesis) return; const speak = SpeechSynthesis.prototype.speak; SpeechSynthesis.prototype.speak = function (u) { u.volume = 0; speak.call(this, u); }; }); // tests stay silent
    await p.goto('http://localhost:8137/');
    const press = s => opts.hasTouch ? p.tap(s) : p.click(s);
    console.log('INFO', label, 'vibrate:', await p.evaluate(() => typeof navigator.vibrate), 'speech:', await p.evaluate(() => typeof speechSynthesis), 'voices:', await p.evaluate(() => window.speechSynthesis?.getVoices().length));
    await press('#start');
    const laptop = await p.evaluate(() => LAPTOP); check('is taken for the right device', laptop === !opts.hasTouch, laptop);
    if (!laptop) { await press('#wiggle-now'); await press('#wiggle-no'); }
    await press('#setup-done'); if (!laptop) await press('#practise');
    await sleep(300);
    const letter = await p.evaluate(() => round.answer);
    if (opts.hasTouch) { // synthetic pointer events: one finger across all six cups
      await p.evaluate(() => { const c = document.getElementById('carton'); const at = (t, i) => { const b = c.children[i].getBoundingClientRect(); c.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, bubbles: true })); }; at('pointerdown', 0); for (let i = 1; i < 6; i++) at('pointermove', i); at('pointerup', 5); });
    } else for (const n of '123456') { await p.keyboard.down(n); await sleep(60); await p.keyboard.up(n); }
    await sleep(200);
    check('finds every chick', await p.evaluate(() => round.found.size === round.dots.length));
    check('says so', /You found|This is the letter/.test(await p.textContent('#caption')), await p.textContent('#caption'));
    if (await p.evaluate(() => !window.AudioContext)) console.log('SKIP', label, 'this test browser has no Web Audio; check sound on a real iPhone');
    else check('audio is running', await p.evaluate(() => audio?.state) === 'running', await p.evaluate(() => audio?.state));
    if (opts.hasTouch) await p.evaluate(() => act('yes')); else await p.keyboard.press('y');
    await sleep(1000);
    check('Yes hatches ' + letter, await p.evaluate(() => data.farm) > 0);
    await p.evaluate(() => act('bed')); await sleep(200);
    check('bedtime', await p.isVisible('#summary'));
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); check('no sideways scroll', wide <= 0, wide);
    check('no errors', !errors.length, errors.join(' | ')); await b.close();
  }
  console.log(failed ? failed + ' FAILED' : 'ALL PASSED'); process.exit(failed ? 1 : 0);
})();
