const puppeteer = require('puppeteer-core'), fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { default: lighthouse } = await import('lighthouse');
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const p = await b.newPage(); await p.setViewport({ width: 412, height: 892, isMobile: true, hasTouch: true });
  // Headless Chrome mutes its own sound, but the voice comes from Windows.
  await p.evaluateOnNewDocument(() => { const speak = SpeechSynthesis.prototype.speak; SpeechSynthesis.prototype.speak = function (u) { u.volume = 0; speak.call(this, u); }; });
  await p.goto('http://localhost:8137/');
  const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const snap = async name => { const { snapshot } = await import('lighthouse'); const r = await snapshot(p, { config: undefined, flags: { onlyCategories: ['accessibility'], screenEmulation: { disabled: true }, logLevel: 'error' } }); if (r.lhr.categories.accessibility.score < 0.95) process.exitCode = 1; console.log('lighthouse', name, Math.round(r.lhr.categories.accessibility.score * 100), Object.values(r.lhr.audits).filter(a => a.score === 0).map(a => a.id).join()); };
  const both = async n => { await sleep(700); await p.evaluate(axe); const r = await p.evaluate(() => axe.run()); if (r.violations.length) process.exitCode = 1; console.log('axe', n, r.violations.length ? 'VIOLATIONS ' + JSON.stringify(r.violations.map(v => [v.id, v.nodes.map(x => x.target + ' ' + x.failureSummary)])) : 'clean');
    console.log('  targets under 48px:', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('section:not([hidden]) :is(button,label,select)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 48 || r.width < 48); }).map(e => e.textContent.trim().slice(0, 20))))); await snap(n); };
  await both('welcome'); await p.tap('#start'); await both('wiggle'); await p.tap('#wiggle-yes'); await both('setup'); await p.tap('#setup-done'); await both('ready');
  await p.tap('#practise'); await both('practice');
  await p.evaluate(() => { for (const l of 'abck') meet(l).yes++; data.farm = 14; act('bed'); }); await both('summary');
  // Real speech engine: do the lines end by themselves?
  console.log('voices', await p.evaluate(() => speechSynthesis.getVoices().length));
  console.log('real speech took', await p.evaluate(async () => { const t = performance.now(); let ended = false; await say(STORY.ask('a')); return Math.round(performance.now() - t) + ' ms for: ' + STORY.ask('a')[1]; }));
  const perf = await lighthouse('http://localhost:8137/', { port: new URL(b.wsEndpoint()).port, onlyCategories: ['accessibility', 'best-practices', 'performance'], logLevel: 'error' });
  console.log('full lighthouse', Object.fromEntries(Object.entries(perf.lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)])), 'LCP', perf.lhr.audits['largest-contentful-paint'].displayValue);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
