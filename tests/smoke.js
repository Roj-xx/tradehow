const { chromium } = require('playwright');
const path = require('node:path');
const K = (() => { global.window = global; require('../content.js'); return global.KITA; })();
const base = 'file://' + path.resolve(__dirname, '..', 'index.html');
const T = ['risk', 'scoreboard', 'journal', 'loan'];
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
    // lesson: a store change must not rebuild the scroller
    await p.goto(base + '#lesson-' + L[0].id); await p.reload();
    await p.click('#next'); await p.waitForFunction(() => document.querySelector('.scroller').scrollLeft > 50);
    await p.evaluate(() => KitaStore.toggleStep('x:0')); await p.waitForTimeout(200);
    if (await p.evaluate(() => document.querySelector('.scroller').scrollLeft) < 50) errs.push(tag + ' lesson scroller reset by store change');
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
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('smoke: ok (' + routes.length + ' routes x 4)');
})();
