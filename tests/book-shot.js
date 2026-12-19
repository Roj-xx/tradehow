// node tests/book-shot.js : renders the flipbook at 390 and 1280, light and dark, and checks navigation and the PDF button
const { chromium } = require('playwright'), path = require('node:path'), fs = require('node:fs');
const root = path.resolve(__dirname, '..'), out = '/tmp/claude-0/s/684296521864/scratchpad';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } else console.log('ok  ', m); };
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    for (const fake of [true, false]) {
      if (!fake && scheme === 'dark') continue;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 }), p = await ctx.newPage(), tag = w + '-' + scheme;
      p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
      await p.setContent('<!doctype html><html><head><base href="https://example.test/"><meta name=viewport content="width=device-width,initial-scale=1"></head><body><main id="main" style="padding:12px"></main></body></html>');
      for (const f of ['base.css', 'visuals.css', 'book.css']) await p.addStyleTag({ path: path.join(root, f) });
      for (const f of ['content.js', 'visuals.js', 'book.js']) await p.addScriptTag({ path: path.join(root, f) });
      if (fake) await p.evaluate(() => { window.claude = { use: async n => n === 'downloads' ? { save: async () => { window.__saved = 1; } } : null }; });
      await p.evaluate(() => KitaBook.render(document.getElementById('main')));
      await p.waitForTimeout(300);
      const num = () => p.inputValue('.bk-pg'), cnt = await p.evaluate(() => KitaBook.pages().length);
      if (!fake) {
        // self-hosted copy (no Claude): a plain download link to the PDF; inside claude.ai without the capability: nothing
        ok(await p.getAttribute('a.bk-dl', 'href') === 'TradeHow-guide.pdf' && await p.getAttribute('a.bk-dl', 'download') !== null && await p.isVisible('a.bk-dl'), tag + ' plain PDF link without claude');
        await p.evaluate(() => { window.claude = { use: async () => null }; KitaBook.render(document.getElementById('main')); }); await p.waitForTimeout(200);
        ok(await p.isHidden('.bk-dl'), tag + ' download hidden in claude without the capability');
        await ctx.close(); continue;
      }
      ok(cnt > 50, tag + ' pages ' + cnt);
      ok(await p.isVisible('.bk-dl'), tag + ' download visible with fake claude');
      const miss = await p.evaluate(() => KITA.courses.filter(c => KitaBook.pages().index['course-' + c.id] == null).map(c => c.id));
      ok(!miss.length, tag + ' every course has a section ' + miss);
      const n0 = await num(); await p.click('.bk-next'); await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, 'book-' + tag + '-midturn.png') }); ok(await p.locator('.bk-leaf').count() === 1, tag + ' a leaf is turning'); await p.waitForTimeout(500); const n1 = await num();
      ok(n0 !== n1, tag + ' Next advances ' + n0 + ' -> ' + n1);
      await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(750); ok(await num() === n0, tag + ' ArrowLeft goes back');
      await p.click('.bk-toc-btn'); await p.waitForTimeout(100);
      const c = await p.evaluate(() => KitaBook.pages().index.contents + 1); ok((await num()).includes(String(c)), tag + ' Contents button -> page ' + c + ' (' + await num() + ')');
      const target = await p.evaluate(() => KitaBook.pages().index['course-risk'] + 1);
      await p.click('.bk-sheet a.bk-ref[data-pg="' + target + '"]'); await p.waitForTimeout(100);
      ok(await p.evaluate(t => [...document.querySelectorAll('.bk-base .bk-sheet footer')].some(f => f.textContent.trim() === String(t)), target), tag + ' contents link jumps to ' + target + ' (' + await num() + ')');
      const before = await num(), box = await p.locator('.bk-stage').boundingBox(), y = box.y + box.height / 2;
      await p.mouse.move(box.x + box.width * .8, y); await p.mouse.down(); await p.mouse.move(box.x + box.width * .5, y, { steps: 5 }); await p.mouse.move(box.x + box.width * .2, y, { steps: 5 }); await p.mouse.up();
      await p.waitForTimeout(750); ok(await num() !== before, tag + ' swipe left advances ' + before + ' -> ' + await num());
      await p.fill('.bk-pg', '120'); await p.press('.bk-pg', 'Enter'); await p.waitForTimeout(100);
      ok(await p.evaluate(() => !!document.querySelector('.bk-sheet footer') && [...document.querySelectorAll('.bk-base .bk-sheet footer')].some(f => f.textContent.trim() === '120')), tag + ' typing 120 jumps to page 120');
      await p.fill('.bk-pg', '99999'); await p.press('.bk-pg', 'Enter'); ok(await num() !== '99999', tag + ' out-of-range page is rejected');
      const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); ok(!over, tag + ' no horizontal overflow');
      await p.screenshot({ path: path.join(out, 'book-' + tag + '-lesson.png') });
      await p.evaluate(() => document.querySelector('.bk-toc-btn').click()); await p.waitForTimeout(100);
      await p.screenshot({ path: path.join(out, 'book-' + tag + '-contents.png') });
      if (scheme === 'light') { // download: the PDF is fetched relative to the page, so serve it by route
        await p.route('**/TradeHow-guide.pdf', r => r.fulfill({ body: Buffer.from('%PDF-1.4 test'), contentType: 'application/pdf' }));
        await p.click('.bk-dl'); await p.waitForTimeout(400);
        const st = await p.textContent('.bk-status'); ok(st === 'Saved' && await p.evaluate(() => window.__saved === 1), tag + ' download saved via fake claude: ' + st);
      }
      await ctx.close();
    }
  }
  await b.close();
  ok(!errs.length, 'no console errors ' + errs.join('|'));
  if (fails) process.exit(1); console.log('book-shot: all ok');
})();
