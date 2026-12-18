// Practice tools: chart drill + trading sim, at 390 and 1280, light and dark.
const { chromium } = require('playwright');
const path = require('node:path');
global.window = global; require('../tools.js');
const P = window.KitaTools.practice, SHOT = '/tmp/claude-0/s/684296521864/scratchpad/';
// find a seed whose market hits a default (-2%/+4%) stop or target within 60 candles of the start; prefer a gap-through-stop one
const hit = seed => { const cs = P.gen(seed), e = cs[P.PAST - 1].c; for (let i = P.PAST; i < P.PAST + 60; i++) { const f = P.fill(cs[i], e * 0.98, e * 1.04); if (f) return { n: i - P.PAST + 1, ...f }; } return null; };
let seedHit = null, seedGap = null;
for (let s = 1; s < 3000 && !(seedHit && seedGap); s++) { const h = hit(s); if (h && !seedHit) seedHit = s; if (h && h.why === 'gap' && !seedGap) seedGap = s; }
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, 'tools.html'), errs = [];
  const ok = (c, m) => c || errs.push(m);
  ok(seedHit && seedGap, 'no seeds found');
  for (const [w, h] of [[360, 740], [390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    const open = async (tool, init) => {
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
      await p.addInitScript('window.KitaStore = { mode: "device", trades: [], subs: [], addTrade(t) { this.trades.push(t); return Promise.resolve(); }, removeTrade() { return Promise.resolve(); }, subscribe() { return () => {}; } };' + (init || ''));
      await p.goto(url); await p.click('[data-t=' + tool + ']'); return p;
    };
    const noOverflow = async (p, m) => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'overflow ' + m + ' w=' + w);
    // ---- drill ----
    let p = await open('drill', 'try{localStorage.removeItem("kita.drill")}catch(e){}');
    let right = 0;
    for (let i = 1; i <= 10; i++) {
      ok((await p.locator('#tool-drill-count').innerText()) === 'Question ' + i + ' of 10', 'count ' + i);
      ok((await p.locator('.pc-chart').count()) === 1, 'chart ' + i);
      const inside = await p.evaluate(() => { const s = document.querySelector('.pc-chart').getBoundingClientRect(); return [...document.querySelectorAll('.pc-mark,.pc-chart text,.pc-chart .pc-up,.pc-chart .pc-dn')].every(n => { const b = n.getBoundingClientRect(); return b.left >= s.left - 0.5 && b.right <= s.right + 0.5 && b.top >= s.top - 0.5 && b.bottom <= s.bottom + 0.5; }); });
      ok(inside, 'chart item outside svg, q' + i + ' w=' + w);
      await p.locator('.tool-pc-opt').first().click();
      const fb = p.locator('#tool-drill-fb'); ok((await fb.innerText()).length > 10, 'feedback ' + i);
      if ((await fb.getAttribute('data-ok')) === '1') right++;
      if (i === 1 && w === 390) { await noOverflow(p, 'drill q'); await p.screenshot({ path: SHOT + 'practice-drill-' + w + '-' + scheme + '.png' }); }
      await p.click('#tool-drill-next');
    }
    ok((await p.locator('#tool-drill-final').innerText()) === right + ' out of 10', 'final score');
    ok(await p.evaluate(() => localStorage.getItem('kita.drill')) === String(right), 'best saved');
    await noOverflow(p, 'drill end'); if (w === 1280) await p.screenshot({ path: SHOT + 'practice-drill-' + w + '-' + scheme + '.png' });
    await p.close();
    // ---- sim ----
    for (const [seed, label] of [[seedHit, 'hit'], [seedGap, 'gap']]) {
      p = await open('sim', 'window.__kitaSimSeed=' + seed + ';');
      ok(await p.locator('.pc-chart rect').count() >= 40, 'initial candles');
      await p.click('#tool-sim-next'); ok(await p.locator('.pc-chart rect').count() >= 41, 'candle revealed');
      // buy at the start of the market: new market with same seed is not needed; entry is at the current close and the hit search used candle 40, so reload
      await p.close(); p = await open('sim', 'window.__kitaSimSeed=' + seed + ';');
      ok((await p.locator('#tool-sim-stop').inputValue()) !== '', 'stop prefilled');
      await p.click('#tool-sim-buy'); ok(await p.locator('#tool-sim-sell').count() === 1, 'trade open');
      if (label === 'hit' && w === 390 && scheme === 'light') { await p.click('#tool-sim-next'); await noOverflow(p, 'sim open'); await p.screenshot({ path: SHOT + 'practice-sim-open-' + w + '-' + scheme + '.png' }); await p.close(); p = await open('sim', 'window.__kitaSimSeed=' + seed + ';'); await p.click('#tool-sim-buy'); }
      for (let i = 0; i < 70 && !(await p.locator('#tool-sim-result').count()); i++) await p.click('#tool-sim-next');
      ok(await p.locator('#tool-sim-result').count() === 1, 'trade closed ' + label);
      const why = await p.locator('#tool-sim-why').innerText();
      if (label === 'gap') ok(/filled lower/.test(why), 'gap explanation: ' + why);
      await p.fill('#tool-sim-note', 'test'); await p.click('#tool-sim-save'); await p.evaluate(() => document.getElementById('tool-sim-save').click());
      const tr = await p.evaluate(() => window.KitaStore.trades);
      ok(tr.length === 1 && tr[0].mode === 'practice' && tr[0].market === 'Practice sim' && tr[0].followed === true && tr[0].risk > 0 && Number.isFinite(tr[0].pl), 'saved trade ' + JSON.stringify(tr));
      await noOverflow(p, 'sim closed'); await p.screenshot({ path: SHOT + 'practice-sim-' + label + '-' + w + '-' + scheme + '.png' });
      await p.close();
    }
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error([...new Set(errs)].join('\n')); process.exit(1); }
  console.log('practice-shot: ok (seeds ' + seedHit + ', ' + seedGap + ')');
})();
