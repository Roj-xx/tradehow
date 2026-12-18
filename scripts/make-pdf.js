// Usage: node scripts/make-pdf.js  -> writes TradeHow-guide.pdf from print.html (re-run after content changes)
const { chromium } = require('playwright'), path = require('node:path'), fs = require('node:fs');
(async () => {
  const root = path.resolve(__dirname, '..'), out = path.join(root, 'TradeHow-guide.pdf');
  const b = await chromium.launch(), p = await b.newPage({ colorScheme: 'light' }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.join(root, 'print.html'));
  await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  const sheets = await p.evaluate(() => document.querySelectorAll('.bk-sheet').length);
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('sheets:', sheets, ' size:', (fs.statSync(out).size / 1024).toFixed(0) + ' KB', ' ->', out);
})();
