const { chromium } = require('playwright');
const path = require('node:path');
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, 'visuals.html'), errs = [];
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url);
    await p.click('.viz-candles [data-cd="2"]');
    await p.click('.viz-quiz [data-qo="0"]');
    await p.click('.viz-trend [data-seg="down"]');
    await p.locator('#viz-sb-win').fill('70');
    const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (over) errs.push('horizontal overflow at ' + w);
    await p.screenshot({ path: path.resolve(__dirname, '../shots/visuals-' + w + '-' + scheme + '.png'), fullPage: true });
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('visuals-shot: ok');
})();
