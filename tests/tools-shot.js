const { chromium } = require('playwright');
const path = require('node:path');
const FAKE = `window.__calls = 0; window.claude = { use: async () => { const s = async (i, o) => { window.__calls++; const t = typeof i === 'string' ? i : ''; const x = 'OK Risk is 1%.\\nFix Add a stop-loss.'; o && o.onText && o.onText({ text: x }); return { text: t.includes('trading plan') ? '1. Market: crypto\\n2. Risk: 1% per trade' : x, truncated: false }; };
  s.json = async () => ({ questions: [0,1,2,3,4].map(n => ({ q: 'Question ' + n + '?', options: ['A','B','C','D'], answer: 1, why: 'Because B.' })) });
  s.limits = async () => ({ images: true }); return s; } };`;
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, 'tools.html'), errs = [];
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 }), p = await ctx.newPage();
    await ctx.addInitScript(FAKE); await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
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
    await p.evaluate(() => { window.claude = { use: async () => null }; }); await p.click('[data-t=ask]'); await p.click('#ask-go'); await p.fill('#ask-q', 'x'); await p.click('#ask-go');
    if (!(await p.locator('#ask-out').innerText()).includes("isn't available")) errs.push('ask fallback missing');
    await p.addScriptTag({ content: FAKE });
    for (const t of ['scoreboard', 'loan']) { await p.click('[data-t=' + t + ']'); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push('horizontal overflow at ' + w);
    // ---- AI tools ----
    const shot = n => p.screenshot({ path: path.resolve(__dirname, '../shots/tools-' + n + '-' + w + '-' + scheme + '.png'), fullPage: true });
    const txt = sel => p.locator(sel).innerText();
    await p.click('[data-t=coach]'); await p.click('#tool-coach-go');
    if (!(await txt('#tool-coach-out')).includes('at least 5')) errs.push('coach should refuse under 5 trades');
    await p.click('[data-t=journal]');
    for (let i = 0; i < 3; i++) { await p.locator('#tool-journal-pl').fill(i % 2 ? '-50' : '80'); await p.locator('#tool-journal-risk').fill('50'); await p.click('#tool-journal-form button[type=submit]'); }
    await p.click('[data-t=coach]'); await p.click('#tool-coach-go');
    await p.waitForFunction(() => /OK Risk/.test(document.querySelector('#tool-coach-out').textContent));
    await shot('coach');
    await p.click('[data-t=plan]'); await p.fill('#tool-plan-market', 'Crypto'); await p.click('#tool-plan-go');
    await p.waitForFunction(() => document.querySelector('#tool-plan-text') && document.querySelector('#tool-plan-text').value.includes('Risk: 1%'));
    await p.click('#tool-plan-save'); await p.click('#tool-plan-copy');
    if (!(await p.evaluate(() => KitaTools && document.querySelector('#tool-plan-text').value && /Saved/.test(document.querySelector('#tool-plan-save').parentNode.nextSibling.textContent)))) errs.push('plan not saved');
    await shot('plan');
    await p.click('[data-t=check]');
    for (const [k, v] of [['what', 'XYZ'], ['why', 'Rule: breakout'], ['entry', '100'], ['stop', '95'], ['target', '110'], ['account', '5000'], ['pct', '1']]) await p.fill('#tool-check-' + k, v);
    await p.click('#tool-check-go');
    await p.waitForFunction(() => /Fix Add a stop/.test(document.querySelector('#tool-check-out').textContent));
    if (!(await txt('#tool-check-out')).includes('10 units')) errs.push('check position size missing');
    await shot('check');
    await p.click('[data-t=quiz]'); await p.click('#tool-quiz-go');
    await p.waitForSelector('#tool-quiz-out h3');
    for (let i = 0; i < 5; i++) { await p.locator('#tool-quiz-out button').nth(1).click(); if (i === 0) await shot('quiz'); await p.locator('#tool-quiz-out button.btn-primary').click(); }
    if (!(await txt('#tool-quiz-out')).includes('5 of 5')) errs.push('quiz score wrong');
    await p.click('[data-t=chart]'); await p.click('#tool-chart-go');
    if (!(await txt('#tool-chart-out')).includes('Choose a chart')) errs.push('chart should ask for a file');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    await p.setInputFiles('#tool-chart-file', { name: 'c.png', mimeType: 'image/png', buffer: png });
    await p.click('#tool-chart-go');
    await p.waitForFunction(() => /OK Risk/.test(document.querySelector('#tool-chart-out').textContent));
    await shot('chart');
    await p.evaluate(() => { window.claude = { use: async () => null }; });
    for (const t of ['coach', 'quiz', 'chart', 'check', 'plan']) { await p.click('[data-t=' + t + ']'); await p.click('#tool-' + t + '-go'); if (!(await txt('#tool-' + t + '-out')).includes("isn't available")) errs.push(t + ' null-sample message missing'); }
    await p.evaluate(() => { window.__kitaAskContext = 'Support and resistance'; }); await p.click('[data-t=ask]');
    if (!(await p.inputValue('#ask-q')).startsWith('Explain: Support')) errs.push('ask context prefill missing');
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push('horizontal overflow (ai) at ' + w);
    await p.click('[data-t=journal]');
    await p.screenshot({ path: path.resolve(__dirname, '../shots/tools-' + w + '-' + scheme + '.png'), fullPage: true });
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('tools-shot: ok');
})();
