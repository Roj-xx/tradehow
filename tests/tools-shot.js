const { chromium } = require('playwright');
const path = require('node:path');
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, 'tools.html'), errs = [];
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url);
    await p.locator('#tool-risk-account').fill('5000');
    if (!(await p.locator('#host').innerText()).includes('10 units')) errs.push('no "10 units" at ' + w);
    await p.click('[data-t=journal]');
    await p.locator('#tool-journal-market').fill('Crypto <b>x</b>');
    await p.locator('#tool-journal-pl').fill('-120');
    await p.locator('#tool-journal-risk').fill('100');
    await p.locator('#tool-journal-note').fill('Moved my stop');
    await p.click('#tool-journal-form button[type=submit]');
    const list = await p.locator('#tool-journal-list').innerText();
    if (!list.includes('Crypto <b>x</b>') || !list.includes('-\u20B1120')) errs.push('trade not listed at ' + w);
    if (await p.locator('#tool-journal-pl').getAttribute('inputmode') !== 'text') errs.push('result field needs a minus-capable keyboard');
    await p.locator('#tool-journal-pl').fill('-100'); await p.locator('#tool-journal-risk').fill('50');
    await p.click('#tool-journal-form button[type=submit]');
    if (!(await p.locator('#tool-journal-list').innerText()).includes('-\u20B1100')) errs.push('-100 not listed as a loss at ' + w);
    await p.click('[data-t=ask]'); await p.click('#ask-go'); await p.fill('#ask-q', 'x'); await p.click('#ask-go');
    if (!(await p.locator('#ask-out').innerText()).includes("isn't available")) errs.push('ask fallback missing');
    for (const t of ['scoreboard', 'loan']) { await p.click('[data-t=' + t + ']'); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push('horizontal overflow at ' + w);
    await p.click('[data-t=journal]');
    await p.screenshot({ path: path.resolve(__dirname, '../shots/tools-' + w + '-' + scheme + '.png'), fullPage: true });
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('tools-shot: ok');
})();
