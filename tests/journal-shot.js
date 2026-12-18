// Journal: CSV export (fake downloads), 3-losses nudge, stats with 0/1/5/200 trades.
const { chromium } = require('playwright');
const path = require('node:path');
const mode = process.argv[2];
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, 'tools.html'), errs = [];
  const ok = (c, m) => c || errs.push(m);
  const mkTrades = (n, f) => Array.from({ length: n }, (_, i) => ({ id: 't' + i, date: '2026-01-' + String(1 + (i % 28)).padStart(2, '0'), market: 'M' + i, mode: i % 2 ? 'real' : 'practice', pl: f(i), risk: 50, followed: i % 3 > 0, note: 'n' + i, createdAt: i }));
  for (const [w, h] of [[360, 740], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    const open = async (trades, fake) => {
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
      await p.addInitScript('window.KitaStore = { mode: "device", trades: ' + JSON.stringify(trades) + ', subs: [], addTrade(t) { this.trades.push(t); this.subs.forEach(f => f()); return Promise.resolve(); }, removeTrade(id) { this.trades = this.trades.filter(t => t.id !== id); this.subs.forEach(f => f()); return Promise.resolve(); }, subscribe(f) { this.subs.push(f); return () => {}; } };');
      if (fake) await p.addInitScript(fake);
      await p.goto(url); await p.click('[data-t=journal]'); return p;
    };
    // sizes
    for (const n of [0, 1, 5, 200]) {
      const p = await open(mkTrades(n, i => (i % 4 ? 30 : -45)));
      ok((await p.locator('#tool-journal-stats').innerText()).length > 20, 'stats empty at n=' + n);
      ok(await p.locator('#tool-journal-list .tool-trade').count() === n, 'list count n=' + n);
      ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'overflow n=' + n + ' w=' + w);
      if (n === 200 || n === 1) await p.screenshot({ path: path.resolve(__dirname, '../shots/journal-' + n + '-' + w + '-' + scheme + '.png') });
      await p.close();
    }
    // nudge: last three (by date then entry order) are losses, even if stored out of order
    let p = await open([{ id: 'a', date: '2026-02-03', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 3 }, { id: 'b', date: '2026-02-01', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 1 }, { id: 'c', date: '2026-02-03', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 4 }, { id: 'd', date: '2026-02-02', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 2 }]);
    ok(await p.locator('#tool-journal-nudge').isVisible(), 'nudge hidden after 3 losses');
    ok((await p.locator('#tool-journal-nudge').innerText()).includes('3 losses in a row. Take a break today'), 'nudge text');
    const href = await p.locator('#tool-journal-nudge a').getAttribute('href');
    ok(href === '#guide-losing-streak', 'nudge link ' + href);
    // logging still works, and a win hides it
    await p.fill('#tool-journal-pl', '40'); await p.fill('#tool-journal-risk', '10'); await p.click('#tool-journal-form button[type=submit]');
    ok(await p.locator('#tool-journal-list .tool-trade').count() === 5, 'logging blocked by nudge');
    ok(!(await p.locator('#tool-journal-nudge').isVisible()), 'nudge should hide after a win');
    await p.close();
    p = await open([{ id: 'a', date: '2026-02-01', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 1 }, { id: 'b', date: '2026-02-02', pl: 0, risk: 1, mode: 'practice', followed: true, createdAt: 2 }, { id: 'c', date: '2026-02-03', pl: -5, risk: 1, mode: 'practice', followed: true, createdAt: 3 }]);
    ok(!(await p.locator('#tool-journal-nudge').isVisible()), 'break-even must not count as a loss');
    await p.close();
    // CSV export
    const fake = mk => `window.__saved = []; window.claude = { use: async k => k === 'downloads' ? { save: async o => { ${mk} window.__saved.push(o); } } : null };`;
    const trades = [{ id: 'a', date: '2026-02-01', market: '=HYPERLINK("x")', pl: -5, risk: 1, mode: 'real', followed: false, note: 'a, "b"', createdAt: 1 }];
    p = await open(trades, fake(''));
    await p.waitForSelector('#tool-journal-csv:not([hidden])'); await p.click('#tool-journal-csv');
    await p.waitForFunction(() => document.querySelector('#tool-journal-csvst').textContent === 'Saved', null, { timeout: 3000 }).catch(async e => { console.log(await p.locator('#tool-journal-csvst').innerText()); throw e; });
    const o = await p.evaluate(() => ({ f: window.__saved[0].filename, d: Array.from(window.__saved[0].data) }));
    ok(/^tradehow-journal-\d{4}-\d\d-\d\d\.csv$/.test(o.f), 'csv filename ' + o.f);
    const text = Buffer.from(o.d).toString('utf8');
    ok(text.includes('"\'=HYPERLINK(""x"")"') && text.includes('"a, ""b"""') && text.split('\r\n')[0].startsWith('date,'), 'csv content ' + text);
    await p.close();
    p = await open(trades, fake("throw Object.assign(new Error('User cancelled'), { name: 'AbortError' });"));
    await p.waitForSelector('#tool-journal-csv:not([hidden])'); await p.click('#tool-journal-csv');
    await p.waitForFunction(() => /cancelled/.test(document.querySelector('#tool-journal-csvst').textContent));
    await p.close();
    p = await open(trades, 'window.claude = { use: async () => null };');
    await p.waitForTimeout(100);
    ok(!(await p.locator('#tool-journal-csv').isVisible()), 'csv button should hide without downloads');
    await p.close(); await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error([...new Set(errs)].join('\n')); process.exit(1); }
  console.log('journal-shot: ok');
})();
