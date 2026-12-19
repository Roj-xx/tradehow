const { chromium } = require('playwright');
const path = require('node:path');
const K = (() => { global.window = global; require('../content.js'); return global.KITA; })();
const base = 'file://' + path.resolve(__dirname, '..', 'index.html');
require('../tools.js'); const T = global.KitaTools.list.map(t => t.id); // every tool route
const routes = ['home', 'learn', ...K.courses.map(c => 'course-' + c.id), ...K.courses.flatMap(c => c.lessons.map(l => 'lesson-' + l.id)),
  'setup', ...K.guides.map(g => 'guide-' + g.id), 'tools', ...T.map(t => 'tool-' + t), 'ask', 'sources'];
const shot = ['lesson-' + K.courses.find(c => c.id === 'risk').lessons.find(l => l.cards.some(k => k.v === 'onepct')).id, 'lesson-' + K.courses.find(c => c.lessons.some(l => l.cards.some(k => k.v === 'sessions'))).lessons.find(l => l.cards.some(k => k.v === 'sessions')).id, 'home', 'lesson-' + K.courses[0].lessons[0].id, 'guide-' + K.guides[0].id, 'tool-journal', 'ask'];
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 }), p = await ctx.newPage();
    const tag = w + '/' + scheme;
    p.on('console', m => m.type() === 'error' && errs.push(tag + ' console: ' + m.text())); p.on('pageerror', e => errs.push(tag + ' pageerror: ' + e));
    for (const r of routes) {
      await p.goto(base + '#' + r); await p.reload();
      if ((await p.locator('#main').innerText()).length <= 40) errs.push(tag + ' ' + r + ': main too short');
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push(tag + ' ' + r + ': horizontal overflow');
      if (r.startsWith('lesson-')) {
        const bad = await p.evaluate(() => {
          const sc = document.querySelector('.scroller'), out = [];
          if (sc.offsetHeight >= 1.2 * innerHeight) out.push('scroller ' + sc.offsetHeight + 'px tall');
          sc.querySelectorAll('.viz').forEach(v => { const b = v.getBoundingClientRect(); v.querySelectorAll('*').forEach(c => { const x = c.getBoundingClientRect(); if (x.width && x.height && (x.bottom > b.bottom + 1 || x.right > b.right + 1)) out.push('spill ' + c.className); }); });
          return out.slice(0, 3);
        });
        if (bad.length) errs.push(tag + ' ' + r + ': ' + bad.join('; '));
      }
      if (shot.includes(r)) await p.screenshot({ path: path.resolve(__dirname, '../shots/' + r + '-' + w + '-' + scheme + '.png'), fullPage: true, animations: 'disabled' });
    }
    const L = K.courses[0].lessons;
    await p.goto(base + '#lesson-' + L[0].id); await p.reload();
    for (let i = 0; i < 40 && (await p.locator('#next').innerText()) !== 'Mark as done'; i++) await p.click('#next');
    await p.click('#next');
    if (!(await p.evaluate(() => location.hash)).endsWith(L[1].id)) errs.push(tag + ' mark as done did not move to next lesson');
    // guide: toggling a step keeps focus on that step's button
    await p.goto(base + '#guide-' + K.guides[0].id); await p.reload();
    const sb = p.locator('[data-step]').first(), was = await sb.getAttribute('aria-checked');
    await sb.click();
    if (await p.evaluate(() => document.activeElement.dataset.step) !== await sb.getAttribute('data-step')) errs.push(tag + ' guide focus lost');
    if (await sb.getAttribute('aria-checked') === was) errs.push(tag + ' guide step did not flip');
    // videos: Learn lists every one (https, new tab, noopener); a mapped lesson shows its Watch links; trend charts respond to taps and the slider
    await p.goto(base + '#learn'); await p.reload();
    const vl = await p.$$eval('a.vid', as => as.map(a => [a.href, a.target, a.rel]));
    if (vl.length !== K.videos.length || vl.some(x => !x[0].startsWith('https://') || x[1] !== '_blank' || !x[2].includes('noopener'))) errs.push(tag + ' learn videos list wrong');
    const vlesson = K.videos[0].lessons[0];
    await p.goto(base + '#lesson-' + vlesson); await p.reload();
    if ((await p.locator('.watch a.vid').count()) < 1) errs.push(tag + ' lesson without Watch links: ' + vlesson);
    for (const l of K.courses.find(c => c.id === 'trend').lessons) {
      await p.goto(base + '#lesson-' + l.id); await p.reload();
      const segs = p.locator('.viz [data-seg]');
      for (let i = 0, n = await segs.count(); i < n; i++) { await segs.nth(i).click(); if ((await p.locator('.viz [data-pane]:not([hidden]) .cv').count()) !== 1) errs.push(tag + ' ' + l.id + ' pane ' + i + ' has no chart'); }
      if (await p.locator('#viz-ma-fast').count()) { await p.locator('#viz-ma-fast').fill('8'); await p.waitForTimeout(150); if (!(await p.locator('.viz-ma .out').innerText()).includes('8-day average')) errs.push(tag + ' ma slider did not redraw'); }
    }
    // lesson: a store change must not rebuild the scroller
    await p.goto(base + '#lesson-' + L[0].id); await p.reload();
    await p.click('#next'); await p.waitForFunction(() => document.querySelector('.scroller').scrollLeft > 50);
    await p.evaluate(() => KitaStore.toggleStep('x:0')); await p.waitForTimeout(200);
    if (await p.evaluate(() => document.querySelector('.scroller').scrollLeft) < 50) errs.push(tag + ' lesson scroller reset by store change');
    // lesson pager: after each Next the active card sits exactly in the scroller and nothing inside it spills out (scaled snap boxes once drifted ~7px per card)
    for (const id of [L[0].id, 'trend-ma', 'trend-reversal', 'ai-good']) {
      await p.goto(base + '#lesson-' + id); await p.reload();
      for (let i = 0; i < 12; i++) {
        if (i) { if ((await p.locator('#next').innerText()) === 'Mark as done') break; await p.click('#next'); } await p.waitForTimeout(650);
        const o = await p.evaluate(() => { const sc = document.querySelector('.scroller'), s = sc.getBoundingClientRect(), a = sc.querySelector('.act'), x = a.getBoundingClientRect(), out = [];
          if (Math.abs(x.left - s.left) > 1 || Math.abs(x.right - s.right) > 1) out.push('card offset ' + Math.round(x.left - s.left) + '/' + Math.round(x.right - s.right));
          a.querySelectorAll('*').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < x.left - 1 || q.right > x.right + 1)) out.push('spill ' + e.tagName + '.' + e.className); });
          return out.slice(0, 2); });
        if (o.length) errs.push(tag + ' pager ' + id + ' card ' + i + ': ' + o.join('; '));
      }
    }
    // Learn search: "stop" finds the stop-loss lesson, an empty query shows the courses again
    await p.goto(base + '#learn'); await p.reload();
    await p.fill('#learn-q', 'stop'); await p.waitForTimeout(100);
    if (!(await p.locator('#learn-res a[href^="#lesson-"]').evaluateAll(as => as.some(a => /stop/i.test(a.textContent))))) errs.push(tag + ' search stop found no stop lesson');
    if (await p.locator('#learn-all').isVisible()) errs.push(tag + ' courses still visible while searching');
    await p.fill('#learn-q', 'zzzqq'); await p.waitForTimeout(100); if (!(await p.locator('#learn-res').innerText()).includes('No lesson')) errs.push(tag + ' no empty-state');
    await p.fill('#learn-q', 'STOP'); await p.press('#learn-q', 'Enter'); await p.waitForTimeout(150);
    if (!(await p.evaluate(() => location.hash)).startsWith('#lesson-')) errs.push(tag + ' Enter did not open first result');
    await p.goto(base + '#learn'); await p.reload(); await p.fill('#learn-q', 'x'); await p.fill('#learn-q', '');
    if (!(await p.locator('#learn-all').isVisible()) || (await p.locator('#learn-res').innerText()) !== '') errs.push(tag + ' empty query should show courses');
    // Continue goes to the first unfinished lesson of any course
    await p.evaluate(() => localStorage.clear()); await p.goto(base + '#home'); await p.reload();
    if (!(await p.locator('.cta').first().getAttribute('href')).endsWith(K.courses[0].lessons[0].id)) errs.push(tag + ' continue is not the first lesson');
    // phone top bar: a long course title stays on one line
    const tb = await p.evaluate(() => { const b = document.querySelector('.topbar .back'); return b ? b.getBoundingClientRect().height : 0; });
    if (tb > 60) errs.push(tag + ' topbar title wraps');
    // Ask about this card: hidden without window.claude
    await p.goto(base + '#lesson-ai-good'); await p.reload();
    if (await p.locator('.askcard').count()) errs.push(tag + ' ask button shown without claude');
    // in-page hash navigation: a tool's handlers must not survive into Ask
    await p.goto(base + '#tool-risk'); await p.reload();
    await p.evaluate(() => { location.hash = '#ask'; }); await p.waitForSelector('#ask-q');
    await p.fill('#ask-q', 'hello'); await p.waitForTimeout(100);
    await ctx.close();
  }
  // motion: runs by default, and is fully off under prefers-reduced-motion
  for (const rm of ['no-preference', 'reduce']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: rm, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('motion pageerror: ' + e));
    await p.goto(base + '#learn'); await p.reload();
    const n = await p.evaluate(() => document.getAnimations().length);
    if ((rm === 'reduce') !== (n === 0)) errs.push('motion ' + rm + ': ' + n + ' animations running');
    await p.goto(base + '#tool-loan'); await p.reload(); await p.fill('#tool-loan-amount', '80000'); await p.waitForTimeout(400);
    if (!(await p.locator('.tool-out').innerText()).includes('80,000')) errs.push('motion ' + rm + ': number tween did not settle');
    await ctx.close();
  }
  // Ask about this card: with window.claude the button sets the context and lands on #ask
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('askcard pageerror: ' + e));
    await p.addInitScript(() => { window.claude = { use: async () => null }; let v = ''; Object.defineProperty(window, '__kitaAskContext', { get: () => v, set: x => { if (x) window.__ctxSeen = x; v = x; } }); });
    await p.goto(base + '#lesson-ai-limits'); await p.reload();
    await p.locator('.lc.act .askcard').click();
    await p.waitForFunction(() => location.hash === '#ask', null, { timeout: 3000 }).catch(() => errs.push('ask button did not land on #ask'));
    const c = await p.evaluate(() => window.__ctxSeen); // the Ask view clears it once used
    if (!c || !c.includes('What AI cannot do') || !c.includes('It cannot predict prices')) errs.push('ask context wrong: ' + c);
    await ctx.close();
  }
  // failing account write shows a notice
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('console', m => m.type() === 'error' && errs.push('fake-db console: ' + m.text())); p.on('pageerror', e => errs.push('fake-db pageerror: ' + e));
    await p.addInitScript(() => {
      const doc = { get: async () => ({ exists: false, data: () => ({}) }), set: async () => { throw new Error('nope'); }, delete: async () => { throw new Error('nope'); } };
      const db = { doc: () => doc, collection: () => ({ get: async () => ({ docs: [] }), doc: () => doc }) };
      window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null };
    });
    await p.goto(base + '#lesson-' + K.courses[0].lessons[0].id);
    for (let i = 0; i < 40 && (await p.locator('#next').innerText()) !== 'Mark as done'; i++) await p.click('#next');
    await p.click('#next');
    await p.waitForSelector('#notice', { timeout: 3000 }).catch(() => errs.push('no save-failure notice'));
    await p.evaluate(() => { document.getElementById('notice').remove(); location.hash = '#tool-journal'; });
    await p.waitForSelector('#tool-journal-pl');
    await p.fill('#tool-journal-pl', '-50'); await p.fill('#tool-journal-risk', '100'); await p.click('#tool-journal-form button[type=submit]');
    await p.waitForSelector('#notice', { timeout: 3000 }).catch(() => errs.push('no addTrade failure notice'));
    if (await p.inputValue('#tool-journal-pl') !== '-50') errs.push('failed addTrade cleared the fields');
    if (await p.evaluate(() => KitaStore.trades.length) !== 0) errs.push('failed addTrade left a trade');
    await ctx.close();
  }
  // tools: known inputs give known outputs; journal delete; account storage that succeeds
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('tools pageerror: ' + e));
    const out = async () => (await p.locator('.tool-out').innerText()).replace(/\s+/g, ' ');
    await p.goto(base + '#tool-risk'); await p.reload();
    await p.fill('#tool-risk-pct', '1'); await p.waitForTimeout(500);
    if ((await p.locator('.tool-warn').count()) !== 0) errs.push('risk 1% shows a warning');
    await p.fill('#tool-risk-pct', '5'); await p.waitForTimeout(500);
    if (!(await p.locator('.tool-warn').innerText()).includes('Above 2%')) errs.push('risk >2% warning missing');
    await p.goto(base + '#tool-scoreboard'); await p.reload();
    await p.fill('#tool-scoreboard-n', '100'); await p.waitForTimeout(500); // 40% x 200 - 60% x 100 = 20 a trade
    let o = await out(); if (!o.includes('Per trade ₱20') || !o.includes('₱2,000') || !o.includes('40 wins, 60 losses')) errs.push('scoreboard output: ' + o);
    await p.goto(base + '#tool-loan'); await p.reload();
    await p.fill('#tool-loan-amount', '50000'); await p.waitForTimeout(500);
    o = await out(); if (!o.includes('You owe ₱60,000') || !o.includes('₱25,000 left') || !o.includes('Short by ₱35,000')) errs.push('loan output: ' + o);
    // journal: two taps delete a trade
    await p.goto(base + '#tool-journal'); await p.reload();
    await p.fill('#tool-journal-pl', '-30'); await p.fill('#tool-journal-risk', '10'); await p.fill('#tool-journal-note', 'to delete');
    await p.click('#tool-journal-form button[type=submit]');
    await p.waitForFunction(() => KitaStore.trades.length === 1);
    const del = p.locator('.tool-trade button');
    await del.click(); if (await p.evaluate(() => KitaStore.trades.length) !== 1) errs.push('one tap deleted a trade');
    await del.click(); await p.waitForFunction(() => KitaStore.trades.length === 0, null, { timeout: 3000 }).catch(() => errs.push('two taps did not delete the trade'));
    if ((await p.locator('#tool-journal-list').innerText()).includes('to delete')) errs.push('deleted trade still listed');
    await ctx.close();
  }
  // account storage that works: writes go to the right paths, and existing data loads on boot
  {
    const fake = (seed) => () => {
      window.__sets = []; window.__dels = [];
      const mkdoc = path => ({ get: async () => (seed.docs[path] ? { exists: true, data: () => seed.docs[path] } : { exists: false, data: () => ({}) }), set: async v => { window.__sets.push([path, JSON.parse(JSON.stringify(v))]); }, delete: async () => { window.__dels.push(path); } });
      const db = { doc: mkdoc, collection: path => ({ get: async () => ({ docs: (seed.cols[path] || []).map(d => ({ data: () => d })) }), doc: id => mkdoc(path + '/' + id) }) };
      window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null };
    };
    const open = async seed => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on('pageerror', e => errs.push('account pageerror: ' + e)); await p.addInitScript(`(${fake.toString()})(${JSON.stringify(seed)})()`); return [ctx, p]; };
    let [ctx, p] = await open({ docs: {}, cols: {} });
    await p.goto(base + '#tool-journal'); await p.waitForSelector('#tool-journal-pl');
    if (await p.evaluate(() => KitaStore.mode) !== 'account') errs.push('store did not use the account');
    await p.fill('#tool-journal-pl', '40'); await p.fill('#tool-journal-risk', '20'); await p.click('#tool-journal-form button[type=submit]');
    await p.waitForFunction(() => __sets.length > 0, null, { timeout: 3000 }).catch(() => errs.push('no trade write'));
    let sets = await p.evaluate(() => __sets), t = sets[0] || [];
    if (!/^data\/users\/u1\/lists\/trades\/[^/]+$/.test(t[0] || '') || t[1].id !== t[0].split('/').pop() || t[1].pl !== 40) errs.push('trade written wrong: ' + JSON.stringify(sets[0]));
    await p.evaluate(() => KitaStore.markLesson('x-lesson'));
    sets = await p.evaluate(() => __sets);
    if (!sets.some(s => s[0] === 'data/users/u1/progress' && s[1].done['x-lesson'])) errs.push('progress not written to data/users/u1/progress');
    await ctx.close();
    const trade = { id: 't9', date: '2026-01-02', market: 'Seeded', mode: 'real', pl: 70, risk: 10, followed: true, note: 'from db', createdAt: 1 };
    [ctx, p] = await open({ docs: { 'data/users/u1/progress': { done: { seeded: true }, steps: {} } }, cols: { 'data/users/u1/lists/trades': [trade] } });
    await p.goto(base + '#tool-journal'); await p.waitForSelector('#tool-journal-pl');
    await p.waitForFunction(() => KitaStore.trades.length === 1 && KitaStore.progress.done.seeded, null, { timeout: 3000 }).catch(() => errs.push('existing account data not loaded'));
    await p.waitForTimeout(300);
    if (!(await p.locator('#tool-journal-list').innerText()).includes('from db')) errs.push('loaded trade not listed');
    await ctx.close();
  }
  for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on('pageerror', e => errs.push('learn2 pageerror: ' + e));
    const tag = 'learn2 ' + w;
    const g = K.courses.find(c => c.id === 'basics').lessons.find(l => l.cards.some(k => k.v !== 'quiz' && /\b(spread|volatility|liquidity|slippage|stop-loss|limit order|market order)s?\b/i.test(k.b)));
    await p.goto(base + '#lesson-' + g.id); await p.waitForSelector('.lc');
    const idx = g.cards.findIndex(k => k.v !== 'quiz' && /\b(spread|volatility|liquidity|slippage|stop-loss|limit order|market order)s?\b/i.test(k.b));
    for (let i = 0; i < idx; i++) await p.click('#next');
    await p.waitForTimeout(500);
    const term = p.locator('.lc.act .term').first();
    if (!(await term.count())) errs.push(tag + ' no .term in ' + g.id);
    else {
      await term.click();
      if (!(await p.locator('.termpop').isVisible())) errs.push(tag + ' popover did not open');
      if (!(await p.locator('.termpop a[href^="#lesson-words"]').count())) errs.push(tag + ' popover has no Open lesson link');
      if (w === 390) { await p.screenshot({ path: path.resolve(__dirname, '../shots/learn2-popover.png') }); }
      await p.keyboard.press('Escape');
      if (await p.locator('.termpop').count()) errs.push(tag + ' Esc did not close popover');
      if (!(await p.evaluate(() => document.activeElement.classList.contains('term')))) errs.push(tag + ' focus did not return to term');
      await term.click(); await p.mouse.click(5, 5);
      if (await p.locator('.termpop').count()) errs.push(tag + ' outside tap did not close popover');
    }
    if (await p.locator('main h2 .term, #main h1 .term, .viz .term').count()) errs.push(tag + ' term inside heading or quiz');
    // wrong answer -> review -> right answer clears
    const q = g.cards.findIndex(k => k.v === 'quiz'), qa = g.cards[q].a, wrong = (qa + 1) % 3;
    await p.goto(base + '#lesson-' + g.id); await p.waitForSelector('.lc');
    for (let i = 0; i < q; i++) await p.click('#next');
    await p.waitForTimeout(500);
    await p.click('.lc.act [data-qo="' + wrong + '"]');
    if (await p.evaluate(() => KitaStore.progress.missed.length) !== 1) errs.push(tag + ' wrong answer not recorded');
    await p.click('.lc.act [data-qo="' + wrong + '"]');
    if (await p.evaluate(() => KitaStore.progress.missed.length) !== 1) errs.push(tag + ' missed not deduped');
    await p.click('.lc.act [data-qo="' + qa + '"]'); await p.waitForTimeout(100); // reading "why" and tapping the right one must not erase the mistake
    if (await p.evaluate(() => KitaStore.progress.missed.length) !== 1) errs.push(tag + ' re-tap after a wrong answer cleared the mistake');
    await p.goto(base + '#learn'); await p.reload();
    if (!(await p.locator('a[href="#review"]').innerText()).includes('(1)')) errs.push(tag + ' Learn lacks Review mistakes (1)');
    await p.goto(base + '#home'); await p.reload();
    if (!(await p.locator('.today').innerText()).includes('1 mistake') || !(await p.locator('.today a[href="#tool-journal"]').count()) || !(await p.locator('.today a[href^="#lesson-"]').count())) errs.push(tag + ' Today card wrong');
    if (w === 390) await p.screenshot({ path: path.resolve(__dirname, '../shots/learn2-home.png') });
    await p.goto(base + '#review'); await p.reload(); await p.waitForSelector('#rv .opt');
    if (!(await p.locator('#rv').innerText()).includes(g.cards[q].q)) errs.push(tag + ' review does not show the missed quiz');
    await p.click('#rv [data-qo="' + wrong + '"]'); await p.waitForSelector('#rvnext:not([hidden])');
    if (w === 390) await p.screenshot({ path: path.resolve(__dirname, '../shots/learn2-review.png') });
    await p.click('#rv [data-qo="' + qa + '"]'); await p.waitForTimeout(100);
    if (await p.evaluate(() => KitaStore.progress.missed.length) !== 1) errs.push(tag + ' review: right after wrong cleared the miss');
    await p.goto(base + '#review'); await p.reload(); await p.waitForSelector('#rv .opt');
    await p.click('#rv [data-qo="' + qa + '"]'); await p.waitForTimeout(100);
    if (await p.evaluate(() => KitaStore.progress.missed.length) !== 0) errs.push(tag + ' review: right on first try did not clear the miss');
    await p.click('#rvnext');
    if (!(await p.locator('#rv').innerText()).includes('All done')) errs.push(tag + ' review has no done state');
    await p.goto(base + '#learn'); await p.reload();
    if (await p.locator('a[href="#review"]').count()) errs.push(tag + ' Review entry still shown at 0');
    await ctx.close();
  }
  await b.close();
  const c = require('node:child_process').spawnSync('node', [path.resolve(__dirname, 'contrast.js')], { encoding: 'utf8' }); // text contrast >= 4.5:1, both themes
  if (c.status) errs.push('contrast:\n' + c.stderr);
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('smoke: ok (' + routes.length + ' routes x 4)');
})();
