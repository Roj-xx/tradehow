const { chromium } = require('playwright');
const path = require('node:path');
const K = (() => { global.window = global; require('../content.js'); return global.KITA; })();
const base = 'file://' + path.resolve(__dirname, '..', 'index.html');
const T = ['risk', 'scoreboard', 'journal', 'loan'];
const routes = ['home', 'learn', ...K.courses.map(c => 'course-' + c.id), ...K.courses.flatMap(c => c.lessons.map(l => 'lesson-' + l.id)),
  'setup', ...K.guides.map(g => 'guide-' + g.id), 'tools', ...T.map(t => 'tool-' + t), 'ask', 'sources'];
const shot = ['home', 'lesson-' + K.courses[0].lessons[0].id, 'guide-' + K.guides[0].id, 'tool-journal', 'ask'];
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
      if (shot.includes(r)) await p.screenshot({ path: path.resolve(__dirname, '../shots/' + r + '-' + w + '-' + scheme + '.png'), fullPage: true });
    }
    const L = K.courses[0].lessons;
    await p.goto(base + '#lesson-' + L[0].id); await p.reload();
    for (let i = 0; i < 40 && (await p.locator('#next').innerText()) !== 'Mark as done'; i++) await p.click('#next');
    await p.click('#next');
    if (!(await p.evaluate(() => location.hash)).endsWith(L[1].id)) errs.push(tag + ' mark as done did not move to next lesson');
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('smoke: ok (' + routes.length + ' routes x 4)');
})();
