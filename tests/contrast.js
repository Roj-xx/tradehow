// Fails on any visible text below 4.5:1 (3:1 for large text) on the main routes, both themes, phone and laptop.
// Gradients: every colour stop is tried behind the text and the worst one counts.
const path = require('node:path');
const K = (() => { global.window = global; require('../content.js'); return global.KITA; })();

// Runs in the page. Returns [{sel, text, ratio, fg, bg}] for every failing text node.
function audit() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  cv.canvas.width = cv.canvas.height = 1;
  const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  // canvas rounds alpha to 8 bits, so read alpha from the string when we can
  const parse = c => { const a = rgba(c), m = /\/\s*([\d.]+)(%?)\s*\)|rgba\([^)]*,\s*([\d.]+)\)/.exec(c); if (m) a[3] = m[3] != null ? +m[3] : (m[2] ? +m[1] / 100 : +m[1]); if (c === 'transparent') a[3] = 0; return a; };
  const over = (f, b) => { const a = f[3]; return [f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a), 1]; };
  const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const canvasBg = rgba(getComputedStyle(document.documentElement).backgroundColor).concat([]); const root = canvasBg[3] ? canvasBg : (getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' ? parse(getComputedStyle(document.body).backgroundColor) : [255, 255, 255, 1]);
  const bgs = (el, depth) => {
    if (!el || el === document.documentElement) return [root];
    const under = bgs(el.parentElement, depth + 1), cs = getComputedStyle(el);
    let out = under;
    const bc = parse(cs.backgroundColor);
    if (bc[3] > 0) out = under.map(u => over(bc, u));
    const bi = cs.backgroundImage;
    if (bi && bi !== 'none' && /gradient/.test(bi)) {
      for (const layer of bi.split(/,\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient)/).reverse()) { // bottom layer first
        const stops = (layer.match(/(rgba?|color|oklab|oklch|lab|lch|hsla?)\([^()]*\)/g) || []).map(parse), res = [];
        for (const u of out) for (const s of stops) res.push(over(s, u));
        if (res.length) out = res.filter((r, i) => res.findIndex(q => q.every((v, k) => Math.abs(v - r[k]) < 2)) === i).slice(0, 24);
      }
    }
    return out;
  };
  const fails = [], seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.trim(); if (!t) continue;
    const el = n.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect();
    if (!q.width || !q.height) continue;
    if (el.closest(':disabled,[aria-disabled=true]')) continue; // disabled controls are exempt (WCAG 1.4.3)
    let clip = false; for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) { if (getComputedStyle(a).overflowX === 'visible') continue; const z = a.getBoundingClientRect(); if (q.left >= z.right - 1 || q.right <= z.left + 1) { clip = true; break; } }
    if (clip) continue; // scrolled out of its clipping box (inactive lesson cards)
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let op = 1, hid = false, m = el; for (; m && m !== document.documentElement; m = m.parentElement) { const s = getComputedStyle(m); op *= +s.opacity; if (s.display === 'none' || m.hidden) hid = true; }
    if (hid || op === 0) continue;
    const isSvg = el instanceof SVGElement, col = isSvg ? cs.fill : cs.color; if (!col || col === 'none') continue;
    let fg = parse(col); fg[3] *= op;
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = size >= 24 || (size >= 18.66 && bold), need = large ? 3 : 4.5;
    let worst = 99, wb = null;
    for (const b of bgs(el, 0)) { const f = over(fg, b), x = ratio(f, b); if (x < worst) { worst = x; wb = b; } }
    if (worst < need - 0.005) {
      const key = el.tagName + '.' + el.className + '|' + t.slice(0, 30);
      if (!seen.has(key)) { seen.add(key); fails.push({ sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''), text: t.slice(0, 40), ratio: +worst.toFixed(2), need, fg: col, bg: wb && wb.slice(0, 3).map(Math.round).join(',') }); }
    }
  }
  return fails;
}
module.exports = { audit };

if (require.main === module) (async () => {
  const { chromium } = require('playwright');
  const base = 'file://' + path.resolve(__dirname, '..', 'index.html'), errs = [];
  const L = K.courses.flatMap(c => c.lessons);
  const routes = ['home', 'learn', 'course-' + K.courses[0].id, 'lesson-' + L[0].id, 'lesson-trend-ma', 'lesson-ai-good', 'setup', 'guide-' + K.guides[0].id, 'tools', 'tool-risk', 'tool-journal', 'tool-loan', 'ask', 'sources', 'book'];
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1, reducedMotion: 'reduce' }), p = await ctx.newPage();
    for (const r of routes) {
      await p.goto(base + '#' + r); await p.reload(); await p.waitForTimeout(150);
      if (r === 'learn') { await p.fill('#learn-q', 'stop'); await p.waitForTimeout(100); }
      for (const f of await p.evaluate(audit)) errs.push(w + '/' + scheme + ' #' + r + ': ' + f.ratio + ' (<' + f.need + ') ' + f.sel + ' "' + f.text + '" fg ' + f.fg + ' bg ' + f.bg);
      if (r.startsWith('lesson-')) for (let i = 0; i < 12 && (await p.locator('#next').innerText()) !== 'Mark as done'; i++) {
        await p.click('#next'); await p.waitForTimeout(80);
        for (const f of await p.evaluate(audit)) errs.push(w + '/' + scheme + ' #' + r + ' card ' + (i + 1) + ': ' + f.ratio + ' ' + f.sel + ' "' + f.text + '"');
      }
    }
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error([...new Set(errs)].slice(0, 400).join('\n') + (errs.length > 400 ? '\n... ' + errs.length + ' total' : '')); process.exit(1); }
  console.log('contrast: ok');
})();
