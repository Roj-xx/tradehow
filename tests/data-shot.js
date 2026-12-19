// Data safety and audit fixes, in a real browser:
// fallback merge + banner, two-device lost update, two-tab trade drop, plan/drill migration, backup and restore
// (round trip, invalid and malicious files), risk calculator tiny units + over-account cap, chart upload checks,
// and the self-hosted (github.io, no window.claude) copy hiding Claude-only things.
const { chromium } = require('playwright');
const path = require('node:path'), fs = require('node:fs');
const root = path.resolve(__dirname, '..'), base = 'file://' + path.join(root, 'index.html'), toolsUrl = 'file://' + path.join(__dirname, 'tools.html');
const tmp = require('node:os').tmpdir();
// A fake claude db kept in this origin's localStorage, so every page of a context shares it (like two devices on one account).
const mock = (delay, failGet) => `(() => { const load = () => JSON.parse(localStorage.getItem('mockdb') || '{}'), save = d => localStorage.setItem('mockdb', JSON.stringify(d));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const doc = k => ({ async get() { await wait(${delay}); if (${failGet}) throw new Error('down'); const d = load(); return { exists: k in d, data: () => d[k] }; },
    async set(v) { const d = load(); d[k] = JSON.parse(JSON.stringify(v)); save(d); }, async delete() { const d = load(); delete d[k]; save(d); } });
  window.claude = { use: async n => n === 'db' ? { doc, collection: p => ({ async get() { await wait(${delay}); const d = load(); return { docs: Object.keys(d).filter(k => k.startsWith(p + '/')).map(k => ({ data: () => d[k] })) }; }, doc: id => doc(p + '/' + id) }) } : n === 'user' ? { id: async () => 'u1' } : null };
})()`;
const T = (id, extra) => Object.assign({ id, date: '2026-12-18', market: 'BTC', mode: 'practice', pl: 5, risk: 10, followed: true, note: '', createdAt: 1 }, extra);
const P = 'data/users/u1/progress', TR = 'data/users/u1/lists/trades/';

(async () => {
  const b = await chromium.launch(), errs = [], ok = (c, m) => { if (!c) errs.push(m); };
  const ctxOf = () => b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, acceptDownloads: true });
  const page = async (ctx, init, url) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e)); if (init) await p.addInitScript(init); await p.goto(url || base + '#home'); await p.evaluate(() => KitaStore.ready); return p; };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb') || '{}'));

  // ---- C2: account too slow -> device + banner; a later launch moves the device data into the account ----
  {
    const ctx = await ctxOf();
    let p = await page(ctx, mock(10500, false), base + '#tool-journal');
    ok(await p.evaluate(() => KitaStore.mode) === 'device', 'fallback: slow account should use the device');
    ok(await p.isVisible('#syncbar') && /Saved on this device only/.test(await p.innerText('#syncbar')), 'fallback: banner missing');
    await p.evaluate(t => KitaStore.addTrade(t), T('dev1')); await p.evaluate(() => KitaStore.markLesson('basics-what'));
    // ... and once the slow account answers in the same session, it switches over and merges
    await p.waitForFunction(() => KitaStore.mode === 'account', null, { timeout: 5000 }).catch(() => errs.push('fallback: late account load did not switch'));
    // the mock delays every read, so the merge itself takes another ~10 s here
    await p.waitForFunction(() => !KitaStore.fallback, null, { timeout: 15000 }).catch(() => errs.push('fallback: merge after late load never finished'));
    await p.waitForTimeout(200);
    let d = await db(p);
    ok(d[TR + 'dev1'] && d[P] && d[P].done['basics-what'], 'fallback: late switch did not merge device data: ' + JSON.stringify(Object.keys(d)));
    ok(await p.isHidden('#syncbar'), 'fallback: banner still shown after the account loaded');
    ok(await p.evaluate(() => localStorage.getItem('kita.trades') === null && localStorage.getItem('kita.progress') === null), 'fallback: device copy not cleared after a confirmed save');
    await p.close();
    // the auditor's case: the account failed for the whole session, the next launch is fast
    p = await page(ctx, mock(10, true));
    ok(await p.evaluate(() => KitaStore.mode) === 'device' && await p.isVisible('#syncbar'), 'fallback: failing account should show the banner');
    await p.evaluate(t => KitaStore.addTrade(t), T('dev2')); await p.evaluate(() => KitaStore.toggleStep('g:0'));
    await p.close();
    p = await page(ctx, mock(10, false), base + '#tool-journal');
    ok(await p.evaluate(() => KitaStore.mode) === 'account', 'fallback: next launch not on the account');
    ok(await p.evaluate(() => KitaStore.trades.map(t => t.id).sort().join()) === 'dev1,dev2', 'fallback: trades lost on relaunch: ' + await p.evaluate(() => KitaStore.trades.map(t => t.id).join()));
    d = await db(p);
    ok(d[TR + 'dev2'] && d[P].steps['g:0'] && d[P].done['basics-what'], 'fallback: second merge incomplete');
    ok(await p.evaluate(() => localStorage.getItem('kita.trades')) === null, 'fallback: device trades not cleared');
    ok(await p.isHidden('#syncbar'), 'fallback: banner shown on a healthy account');
    // a failed account write keeps the device copy (nothing is cleared before a confirmed save)
    await p.evaluate(() => localStorage.setItem('kita.trades', JSON.stringify([{ id: 'dev3', date: '2026-12-18', market: '', mode: 'real', pl: 1, risk: 1, followed: false, note: '', createdAt: 2 }])));
    await p.close();
    p = await page(ctx, mock(10, false).replace('async set(v) {', 'async set(v) { if (k.endsWith("dev3")) throw new Error("x");'));
    ok(await p.evaluate(() => localStorage.getItem('kita.trades')) !== null, 'fallback: device copy cleared although the account write failed');
    await ctx.close();
  }

  // ---- I1: two devices, each marks a different lesson -> both kept; a focused page picks up the other's change ----
  {
    const ctx = await ctxOf();
    const A = await page(ctx, mock(10, false)), B = await page(ctx, mock(10, false));
    await A.evaluate(() => KitaStore.markLesson('basics-what'));
    await B.evaluate(() => KitaStore.markLesson('basics-price')); // B loaded before A's change
    const C = await page(ctx, mock(10, false));
    ok(await C.evaluate(() => Object.keys(KitaStore.progress.done).sort().join()) === 'basics-price,basics-what', 'lost update: ' + await C.evaluate(() => Object.keys(KitaStore.progress.done).join()));
    await A.evaluate(() => KitaStore.markLesson('basics-what', false)); // an un-mark is an operation too, not lost to a stale copy
    await B.evaluate(() => KitaStore.setMissed('basics-what', 3, true));
    ok(!(await db(C))[P].done['basics-what'], 'lost update: stale page resurrected an un-marked lesson');
    await C.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await C.waitForFunction(() => !KitaStore.progress.done['basics-what'] && KitaStore.progress.missed.length === 1, null, { timeout: 3000 }).catch(() => errs.push('refresh on visibilitychange did not pick up other device changes'));
    await ctx.close();
  }

  // ---- I1: device mode, two tabs each add a trade -> both kept; the other tab updates via the storage event ----
  {
    const ctx = await ctxOf();
    const A = await page(ctx, null, base + '#tool-journal'), B = await page(ctx, null, base + '#tool-journal');
    await A.evaluate(t => KitaStore.addTrade(t), T('tabA'));
    await B.evaluate(t => KitaStore.addTrade(t), T('tabB'));
    ok(await A.evaluate(() => JSON.parse(localStorage.getItem('kita.trades')).map(t => t.id).sort().join()) === 'tabA,tabB', 'two tabs: a trade was dropped');
    await A.waitForFunction(() => KitaStore.trades.length === 2, null, { timeout: 3000 }).catch(() => errs.push('two tabs: storage event did not refresh the other tab'));
    await A.evaluate(() => KitaStore.removeTrade('tabB'));
    await B.waitForFunction(() => KitaStore.trades.length === 1, null, { timeout: 3000 }).catch(() => errs.push('two tabs: delete not seen by the other tab'));
    await B.evaluate(() => KitaStore.markLesson('x1')); await A.evaluate(() => KitaStore.markLesson('x2'));
    ok(await A.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('kita.progress')).done).sort().join()) === 'x1,x2', 'two tabs: progress lost');
    // a full storage is reported and rolled back, not shown as "Added"
    await A.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
    ok(await A.evaluate(t => KitaStore.addTrade(t).then(() => 'saved', () => 'rejected'), T('full')) === 'rejected', 'device: full storage not reported');
    ok(await A.evaluate(() => !KitaStore.trades.some(t => t.id === 'full') && /device/.test(document.getElementById('notice').textContent)), 'device: failed write not rolled back with a device notice');
    await ctx.close();
  }

  // ---- I2: plan and drill best move into progress (account) once; old keys still read ----
  {
    const ctx = await ctxOf();
    let p = await page(ctx, mock(10, false) + ';localStorage.setItem("kita.plan", "My old plan");localStorage.setItem("kita.drill", "6");');
    // the mock delays every read, so the merge itself takes another ~10 s here
    await p.waitForFunction(() => !KitaStore.fallback, null, { timeout: 15000 }).catch(() => errs.push('fallback: merge after late load never finished'));
    await p.waitForTimeout(200);
    let d = await db(p);
    ok(d[P] && d[P].plan && d[P].plan.text === 'My old plan' && d[P].drillBest === 6, 'migration: plan/drill not copied into the account: ' + JSON.stringify(d[P]));
    await p.evaluate(() => { location.hash = '#tool-plan'; }); await p.waitForSelector('#tool-plan-text');
    ok(await p.inputValue('#tool-plan-text') === 'My old plan', 'migration: plan tool does not show the saved plan');
    await p.fill('#tool-plan-text', 'New plan'); await p.click('#tool-plan-save'); await p.waitForTimeout(200);
    d = await db(p); ok(d[P].plan.text === 'New plan', 'plan save does not go to the account');
    await p.close();
    // a second launch must not overwrite the newer plan with the old key
    p = await page(ctx, mock(10, false)); await p.waitForTimeout(200);
    ok((await db(p))[P].plan.text === 'New plan', 'migration ran twice and clobbered the newer plan');
    await p.evaluate(() => { location.hash = '#tool-drill'; }); await p.waitForSelector('#tool-drill-box');
    ok(await p.evaluate(() => KitaStore.progress.drillBest) === 6, 'drill best not in progress');
    await ctx.close();
  }

  // ---- C1: backup and restore through the journal UI (self-hosted style: no claude -> <a download>) ----
  {
    const ctx = await ctxOf();
    let p = await page(ctx, null, base + '#tool-journal');
    await p.evaluate(t => Promise.all([KitaStore.addTrade(t), KitaStore.markLesson('basics-what'), KitaStore.toggleStep('g:1'), KitaStore.setPlan('Plan A'), KitaStore.setDrillBest(8)]), T('bk1', { note: 'kept <b>as text</b>' }));
    ok(await p.isVisible('#tool-journal-backup') && await p.isVisible('#tool-journal-csv') && await p.isVisible('#tool-journal-restore'), 'backup: buttons not shown on a copy without Claude');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#tool-journal-backup')]);
    ok(/^tradehow-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), 'backup filename ' + dl.suggestedFilename());
    const file = path.join(tmp, 'tradehow-test-backup.json'); await dl.saveAs(file);
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    ok(j.app === 'TradeHow' && j.version === 1 && j.exportedAt && j.trades.length === 1 && j.progress.done['basics-what'] && j.progress.steps['g:1'] && j.progress.plan.text === 'Plan A' && j.progress.drillBest === 8, 'backup content: ' + JSON.stringify(j).slice(0, 200));
    const [csv] = await Promise.all([p.waitForEvent('download'), p.click('#tool-journal-csv')]);
    ok(/\.csv$/.test(csv.suggestedFilename()), 'csv via <a download> on the offline copy');
    // wipe, then restore
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => KitaStore.ready);
    await p.evaluate(t => KitaStore.addTrade(t), T('other'));
    await p.setInputFiles('#tool-journal-file', file);
    await p.waitForSelector('#tool-journal-preview:not([hidden])');
    const pv = await p.innerText('#tool-journal-pv');
    ok(/1 trade \(1 new\)/.test(pv) && /1 finished lesson/.test(pv) && /1 guide step/.test(pv) && /saved plan/.test(pv), 'restore preview: ' + pv);
    await p.click('#tool-journal-apply');
    await p.waitForFunction(() => /Restored/.test(document.querySelector('#tool-journal-csvst').textContent), null, { timeout: 3000 }).catch(() => errs.push('restore did not finish'));
    const st = await p.evaluate(() => ({ ids: KitaStore.trades.map(t => t.id).sort().join(), done: KitaStore.progress.done['basics-what'], plan: KitaStore.progress.plan && KitaStore.progress.plan.text, drill: KitaStore.progress.drillBest, stored: JSON.parse(localStorage.getItem('kita.trades')).length }));
    ok(st.ids === 'bk1,other' && st.done && st.plan === 'Plan A' && st.drill === 8 && st.stored === 2, 'restore result: ' + JSON.stringify(st));
    ok((await p.innerText('#tool-journal-list')).includes('kept <b>as text</b>'), 'restored note not shown as text');
    // invalid and malicious files: an error line, nothing changes, nothing is parsed as HTML
    for (const [name, body] of [['bad.json', '{not json'], ['other.json', '{"app":"Other","version":1}'], ['evil.json', JSON.stringify({ app: 'TradeHow', version: 1, exportedAt: '<img src=x onerror=window.__pwn=1>', progress: { done: { '<img src=x onerror=window.__pwn=1>': true } }, trades: [{ id: '../../progress', date: '2026-01-01', mode: 'real', pl: 1, risk: 1, followed: true }, { id: 'ev1', date: '2026-01-01', market: '<img src=x onerror=window.__pwn=1>', mode: 'real', pl: 1, risk: 1, followed: true, note: '', createdAt: 1 }] })]]) {
      const f = path.join(tmp, 'tradehow-test-' + name); fs.writeFileSync(f, body);
      await p.setInputFiles('#tool-journal-file', f); await p.waitForTimeout(150);
      if (name === 'evil.json') {
        ok(/1 broken trade will be skipped/.test(await p.innerText('#tool-journal-pv')), 'evil backup preview: ' + await p.innerText('#tool-journal-pv'));
        await p.click('#tool-journal-apply'); await p.waitForTimeout(300);
        ok(await p.evaluate(() => !window.__pwn && !document.querySelector('#main img') && !KitaStore.trades.some(t => t.id.includes('/')) && !Object.keys(KitaStore.progress.done).some(k => k.includes('<'))), 'evil backup ran or stored something unsafe');
      } else ok(/isn.t a TradeHow backup/.test(await p.innerText('#tool-journal-csvst')) && await p.isHidden('#tool-journal-preview'), 'bad file ' + name + ' not rejected');
    }
    await ctx.close();
    // inside claude.ai: the downloads capability saves the file; Copy works too
    const c2 = await ctxOf(); await c2.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    p = await page(c2, `window.__saved = []; window.claude = { use: async n => n === 'downloads' ? { save: async o => { window.__saved.push({ f: o.filename, t: new TextDecoder().decode(o.data) }); } } : null };`, base + '#tool-journal');
    await p.evaluate(t => KitaStore.addTrade(t), T('cap1'));
    await p.click('#tool-journal-backup'); await p.waitForFunction(() => window.__saved.length === 1);
    ok(await p.evaluate(() => JSON.parse(window.__saved[0].t).trades[0].id === 'cap1'), 'backup through the downloads capability');
    await p.click('#tool-journal-copy'); await p.waitForTimeout(200);
    ok(/copied|Copy this text/.test(await p.innerText('#tool-journal-csvst')), 'copy backup gave no feedback');
    // restore from pasted text
    const text = await p.evaluate(() => JSON.stringify(KitaStore.backup()));
    await p.evaluate(() => KitaStore.removeTrade('cap1'));
    await p.click('#tool-journal-pastebox summary'); await p.fill('#tool-journal-paste', text); await p.click('#tool-journal-pastego'); await p.click('#tool-journal-apply');
    await p.waitForFunction(() => KitaStore.trades.some(t => t.id === 'cap1'), null, { timeout: 3000 }).catch(() => errs.push('restore from pasted text failed'));
    await c2.close();
  }

  // ---- I3/I4: risk calculator; I7: chart upload ----
  {
    const ctx = await ctxOf();
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('tools pageerror: ' + e));
    await p.goto(toolsUrl);
    const out = async () => (await p.innerText('.tool-out')).replace(/\s+/g, ' ');
    for (const [k, v] of [['account', '1000'], ['pct', '1'], ['entry', '5,000,000'], ['stop', '4500000']]) await p.fill('#tool-risk-' + k, v);
    await p.waitForTimeout(400);
    let o = await out(); ok(o.includes('Buy 0.00002 units') && o.includes('Worth ₱100'), 'tiny units: ' + o);
    for (const [k, v] of [['account', '5000'], ['pct', '1'], ['entry', '100'], ['stop', '99.5']]) await p.fill('#tool-risk-' + k, v);
    await p.waitForTimeout(400);
    o = await out(); ok(o.includes('more money than you have') && o.includes('leverage') && o.includes('Buy at most 50 units') && o.includes('Risk ₱25'), 'over-account: ' + o);
    await p.fill('#tool-risk-pct', '1%'); await p.waitForTimeout(300); ok((await out()).includes('Buy at most 50 units'), '"1%" not accepted');
    // chart upload: type and size checked, big pictures shrunk to 1600px before sending
    await p.addScriptTag({ content: `window.__imgs = []; window.claude = { use: async () => { const s = async (i, o) => { if (o && o.images) window.__imgs.push(o.images[0]); return { text: 'A chart.' }; }; s.limits = async () => ({ images: true }); return s; } };` });
    await p.click('[data-t=chart]');
    await p.setInputFiles('#tool-chart-file', { name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
    ok(await p.isVisible('#tool-chart-err') && /isn.t a picture/.test(await p.innerText('#tool-chart-err')), 'non-image accepted');
    await p.setInputFiles('#tool-chart-file', { name: 'huge.png', mimeType: 'image/png', buffer: Buffer.alloc(15 * 1024 * 1024 + 10) });
    ok(/over 15 MB/.test(await p.innerText('#tool-chart-err')), 'over 15 MB accepted');
    const big = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 4000; c.height = 3000; const g = c.getContext('2d'); g.fillStyle = '#c00'; g.fillRect(0, 0, 4000, 3000); const b = await new Promise(r => c.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
    await p.setInputFiles('#tool-chart-file', { name: 'big.png', mimeType: 'image/png', buffer: Buffer.from(big) });
    ok(await p.isHidden('#tool-chart-err'), 'valid image shows an error');
    await p.click('#tool-chart-go'); await p.waitForFunction(() => window.__imgs.length === 1, null, { timeout: 5000 }).catch(() => errs.push('chart not sent'));
    const sent = await p.evaluate(async () => { const f = window.__imgs[0]; if (!f) return null; const bm = await createImageBitmap(f); return { type: f.type, w: bm.width, h: bm.height }; });
    ok(sent && sent.type === 'image/jpeg' && sent.w === 1600 && sent.h === 1200, 'chart not downscaled: ' + JSON.stringify(sent));
    await ctx.close();
  }

  // ---- I8: the self-hosted copy (github.io, no window.claude) ----
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', pdf: 'application/pdf', webmanifest: 'application/manifest+json' };
    await ctx.route('https://me.github.io/**', r => { const u = new URL(r.request().url()).pathname.replace(/^\/tradehow\//, '') || 'index.html', f = path.join(root, u);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: types[u.split('.').pop()] || 'application/octet-stream' }); });
    await ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '', contentType: 'text/css' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('offline pageerror: ' + e));
    const go = async r => { await p.goto('https://me.github.io/tradehow/#' + r); await p.waitForTimeout(250); };
    const visibleAI = () => p.evaluate(() => [...document.querySelectorAll('a,button')].filter(e => e.offsetParent && /^#(ask|tool-(coach|plan|check|quiz|chart))$/.test(e.getAttribute('href') || '') || (e.offsetParent && e.classList.contains('askcard'))).map(e => e.getAttribute('href') || e.className));
    await go('home');
    ok(await p.evaluate(() => window.KitaOffline === true), 'offline flag not set on github.io');
    for (const r of ['home', 'learn', 'tools', 'course-ai', 'lesson-ai-good', 'lesson-ai-limits', 'tool-journal']) { await go(r); const v = await visibleAI(); ok(!v.length, 'offline ' + r + ' shows Claude-only links: ' + v.join()); }
    await go('course-ai'); ok(/need the Claude app/.test(await p.innerText('#main')), 'offline: AI course has no note');
    await go('ask'); ok(/Ask needs Claude/.test(await p.innerText('#main')) && !(await p.locator('#ask-go').count()), 'offline: Ask route still offers Ask');
    await go('tool-journal'); await p.waitForTimeout(200);
    ok(await p.isVisible('#tool-journal-backup') && await p.isVisible('#tool-journal-csv'), 'offline: backup/CSV hidden');
    ok(/device only/.test(await p.innerText('#tool-journal-where')) && await p.isHidden('#syncbar'), 'offline: wrong storage note or a sync banner');
    await go('book'); await p.waitForTimeout(400);
    ok(await p.getAttribute('a.bk-dl', 'href') === 'TradeHow-guide.pdf' && await p.isVisible('a.bk-dl'), 'offline: no PDF link');
    // Continue / Today never point at a hidden tool
    await go('home');
    const hrefs = await p.$$eval('.today a, a.cta', as => as.map(a => a.getAttribute('href')));
    ok(hrefs.every(h => !/^#(ask|tool-(coach|plan|check|quiz|chart))$/.test(h)), 'offline: Today/Continue routes into a hidden tool: ' + hrefs.join());
    await ctx.close();
  }

  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('data-shot: ok');
})();
