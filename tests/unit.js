const assert = require('node:assert');
global.window = global;

// ---- content ----
require('../content.js');
const K = window.KITA;
const VIS = 'art stat quiz candles anatomy trend sr timeframe volume scoreboard twotraders onepct recovery leverage spread pair sessions emotions loan trendstruct trendline ma srflip breakout range reversal continuation volconfirm mtf'.split(' ');
const ICONS = 'home book wallet tools ask chart clock users scale alert shield coin phone key lock bank globe image brain check flag fire receipt sources play'.split(' ');
const TONES = ['blue', 'green', 'red', 'orange', 'gray'];
const words = s => s.trim().split(/\s+/).length;
const uniq = (arr, what) => assert.strictEqual(new Set(arr).size, arr.length, 'duplicate ' + what + ' ids');

assert.strictEqual(VIS.length, 29);
for (const [id, s] of Object.entries(K.sources)) {
  assert(s.name && s.note, 'source ' + id);
  assert(s.url.startsWith('https://'), 'source url ' + id);
}
const chkSrc = (x, w) => (x.src || []).forEach(id => assert(K.sources[id], 'unknown src ' + id + ' in ' + w));
const chkCard = (c, w) => {
  assert(c.t && c.b && c.v, 'card fields in ' + w);
  assert(VIS.includes(c.v), 'visual ' + c.v + ' in ' + w);
  assert(words(c.b) <= 45, 'body > 45 words in ' + w + ': ' + c.t);
  if (c.v === 'art') { assert(ICONS.includes(c.icon), 'icon in ' + w); assert(TONES.includes(c.tone), 'tone in ' + w); }
  if (c.v === 'stat') assert(c.n, 'stat n in ' + w);
  if (c.v === 'quiz') {
    assert(c.q && c.why, 'quiz text in ' + w);
    assert.strictEqual(c.o.length, 3, 'quiz options in ' + w);
    assert(Number.isInteger(c.a) && c.a >= 0 && c.a < 3, 'quiz a in ' + w);
  }
  chkSrc(c, w);
};
assert.strictEqual(K.home.truths.length, 3);
K.home.truths.forEach(c => chkCard(c, 'home'));
uniq(K.courses.map(c => c.id), 'course');
const lessons = K.courses.flatMap(c => c.lessons);
uniq(lessons.map(l => l.id), 'lesson');
K.courses.forEach(c => { assert(c.title && c.blurb && ICONS.includes(c.icon), 'course ' + c.id); });
lessons.forEach(l => { assert(l.title && l.mins > 0 && l.cards.length, 'lesson ' + l.id); l.cards.forEach(c => chkCard(c, l.id)); });
// every trend and styles lesson ends on a quiz; the trend course is not a learn-stage course
for (const id of ['trend', 'styles']) { const c = K.courses.find(x => x.id === id); assert(c && c.lessons.length >= 10, 'course ' + id); c.lessons.forEach(l => assert.strictEqual(l.cards[l.cards.length - 1].v, 'quiz', 'no closing quiz in ' + l.id)); }
assert.strictEqual(K.courses.findIndex(c => c.id === 'trend'), K.courses.findIndex(c => c.id === 'charts') + 1);
assert.strictEqual(K.videos.length, 9); uniq(K.videos.map(v => v.id), 'video');
K.videos.forEach(v => { assert(v.title && v.note && typeof v.channel === 'string', 'video ' + v.id); assert(v.url.startsWith('https://'), 'video url ' + v.id); assert(v.lessons.length, 'video lessons ' + v.id); v.lessons.forEach(id => assert(lessons.some(l => l.id === id), 'video ' + v.id + ' lesson ' + id)); });
assert.deepStrictEqual(['basics', 'charts', 'risk'].filter(id => !K.courses.find(c => c.id === id)), []);
uniq(K.guides.map(g => g.id), 'guide');
K.guides.forEach(g => {
  assert(g.title && g.blurb && ICONS.includes(g.icon) && g.steps.length, 'guide ' + g.id);
  g.steps.forEach(s => { assert(s.t && s.b, 'step in ' + g.id); chkSrc(s, g.id); });
});
assert.deepStrictEqual(K.path.map(p => p.id), ['learn', 'practice', 'small', 'grow']);
K.path.forEach(p => assert(p.title && p.b && typeof p.free === 'boolean'));
assert.deepStrictEqual(Object.keys(K.markets.labels), ['legal', 'small', 'calm', 'exit']);
assert(K.markets.rows.length && K.markets.pick);
K.markets.rows.forEach(r => {
  assert(r.name && r.verdict && r.note);
  for (const k of Object.keys(K.markets.labels)) assert(Number.isInteger(r.scores[k]) && r.scores[k] >= 1 && r.scores[k] <= 5, 'score ' + r.name + ' ' + k);
});
// ai course: right after styles, 8 lessons each ending on a quiz; go-links point to known routes
{
  const ai = K.courses.find(c => c.id === 'ai');
  assert(ai && ai.lessons.length === 8, 'ai course');
  assert.strictEqual(K.courses.findIndex(c => c.id === 'ai'), K.courses.findIndex(c => c.id === 'styles') + 1);
  const routes = new Set(['ask', ...['coach', 'plan', 'check', 'quiz', 'chart'].map(t => 'tool-' + t), ...lessons.map(l => 'lesson-' + l.id)]);
  ai.lessons.forEach(l => { assert.strictEqual(l.cards[l.cards.length - 1].v, 'quiz', 'no closing quiz in ' + l.id); l.cards.forEach(k => { if (k.go) assert(routes.has(k.go.href.slice(1)) && k.go.label, 'bad go link in ' + l.id); }); });
  const hrefs = ai.lessons.flatMap(l => l.cards).filter(k => k.go).map(k => k.go.href);
  for (const h of ['#ask', '#tool-quiz', '#tool-coach', '#tool-plan', '#tool-check', '#tool-chart']) assert(hrefs.includes(h), 'ai course missing link ' + h);
}
console.log('content: ok');


// ---- visuals ----
require('../visuals.js');
{
  const V = window.KitaVisuals;
  for (const n of ICONS) assert(V.ICONS[n] && V.icon(n).startsWith('<svg'), 'icon ' + n);
  const all = [...K.home.truths, ...lessons.flatMap(l => l.cards)];
  for (const c of all) { const h = V.render(c); assert(h && h.includes('viz-' + c.v), 'render ' + c.v); }
  for (const k of VIS) assert(all.some(c => c.v === k), 'no card uses ' + k);
  for (const k of ['trendstruct', 'trendline', 'srflip', 'breakout', 'range', 'reversal', 'continuation', 'volconfirm', 'mtf']) { const h = V.render({ v: k }); assert(h.includes('<svg class="cv"') && h.includes('data-seg'), 'chart ' + k); assert(!/NaN|undefined|Infinity/.test(h), 'bad number in ' + k); }
  { const h = V.render({ v: 'ma' }); assert(h.includes('Crossed up') && h.includes('Crossed down') && !/NaN|undefined/.test(h), 'ma default crosses'); }
  assert(V.render({ v: 'nope' }).includes('viz'), 'unknown placeholder');
  console.log('visuals: ok');
}

// ---- tools ----
require('../tools.js');
{
  const T = window.KitaTools, near = (a, b) => assert(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
  assert.deepStrictEqual(T.list.map(t => t.id), ['risk', 'scoreboard', 'journal', 'loan', 'drill', 'sim', 'coach', 'plan', 'check', 'quiz', 'chart']);
  assert.deepStrictEqual(T.calc.positionSize({ account: 5000, riskPct: 1, entry: 100, stop: 95 }), { riskAmt: 50, units: 10, value: 1000, pctOfAccount: 20, capped: false, maxUnits: 50, cappedRisk: 250 });
  // tiny units: a small BTC buy in pesos must not print "0 units"
  { const p = T.calc.positionSize({ account: 1000, riskPct: 1, entry: 5000000, stop: 4500000 }); assert.strictEqual(T.units(p.units), '0.00002'); assert.strictEqual(p.value, 100); assert(!p.capped); }
  assert.strictEqual(T.units(10), '10'); assert.strictEqual(T.units(1234.56789), '1,234.5679'); assert.strictEqual(T.units(0.000123456), '0.0001235');
  // over the account = leverage: capped at what the account can buy, the same rule the sim uses
  { const p = T.calc.positionSize({ account: 5000, riskPct: 1, entry: 100, stop: 99.5 }); assert(p.capped); assert.strictEqual(p.pctOfAccount, 200); assert.strictEqual(p.maxUnits, 50); assert.strictEqual(p.cappedRisk, 25); }
  // avgR ignores a zero risk instead of going to Infinity
  assert.strictEqual(T.stats([{ pl: 10, risk: 0, followed: true, date: '2026-01-01' }, { pl: 20, risk: 10, followed: true, date: '2026-01-02' }]).avgR, 2);
  // Ask uses the shared safety preamble
  assert(/never predict prices/.test(T.BASE) && /do not give financial advice/.test(T.BASE) && /Never tell them to buy or sell/.test(T.BASE));
  for (const bad of [{ stop: 100 }, { stop: 120 }, { account: 0 }, { riskPct: -1 }, { entry: NaN }]) assert.strictEqual(T.calc.positionSize({ account: 5000, riskPct: 1, entry: 100, stop: 95, ...bad }), null);
  assert.deepStrictEqual(T.calc.expectancy({ winRate: 0.4, avgWin: 200, avgLoss: 100, trades: 100 }), { perTrade: 20, total: 2000, wins: 40, losses: 60 });
  assert.deepStrictEqual(T.calc.loan({ amount: 50000, ratePct: 20, months: 12, lossPct: 50 }), { owe: 60000, interest: 10000, left: 25000, gap: 35000 });
  const s = T.stats([{ pl: 300, risk: 100, followed: true, date: '2026-01-01' }, { pl: -100, risk: 100, followed: true, date: '2026-01-11' }, { pl: -100, risk: 100, followed: false, date: '2026-01-31' }]);
  assert.strictEqual(s.count, 3); assert.strictEqual(s.wins, 1); assert.strictEqual(s.losses, 2);
  near(s.winRate, 1 / 3); assert.strictEqual(s.avgWin, 300); assert.strictEqual(s.avgLoss, 100);
  near(s.expectancy, 100 / 3); near(s.avgR, 1 / 3); assert.strictEqual(s.total, 100); near(s.followedRate, 2 / 3);
  assert.strictEqual(s.firstDate, '2026-01-01'); assert.strictEqual(s.lastDate, '2026-01-31'); assert.strictEqual(s.spanDays, 30);
  const z = T.stats([]); assert.strictEqual(z.count, 0); assert.strictEqual(z.winRate, 0); assert.strictEqual(z.firstDate, null); assert.strictEqual(z.spanDays, 0);
  const p = T.stats([{ pl: 0, risk: 10, followed: true, date: '2026-01-01' }]); assert.strictEqual(p.count, 1); assert.strictEqual(p.wins + p.losses, 0);
  const csv = T.tradesCsv([{ date: '2026-01-02', market: '=SUM(A1)', mode: 'real', pl: -50, risk: 20, followed: false, note: 'say "hi", ok\nnext', createdAt: 2 }, { date: '2026-01-01', market: 'FX', mode: 'practice', pl: 80, risk: 20, followed: true, note: '', createdAt: 1 }]);
  assert.strictEqual(csv, 'date,market,mode,result_php,risk_php,followed_rules,note\r\n"2026-01-01","FX","practice","80","20","yes",""\r\n"2026-01-02","\'=SUM(A1)","real","-50","20","no","say ""hi"", ok\nnext"\r\n');
  console.log('tools: ok');
}

// ---- glossary ----
require('../app.js');
{
  const G = window.KitaGlossary, map = G.build(K);
  assert(map['slippage'] && map['bullish'] && map['stop-loss'] && map['limit order'], 'glossary words');
  assert(!map['ask'] && !map['long'], 'short everyday words are not terms');
  assert(map['bullish'] === map['bullish and bearish'] && /rise/.test(map['bullish'].meaning) && map['bullish'].lessonId === 'words-direction');
  const used = new Set(), parts = G.split('Slippage hurts. More slippages, a Limit order and a limit order. Not slippagey.', map, used);
  assert.deepStrictEqual(parts.filter(p => p.term).map(p => p.text), ['Slippage', 'Limit order'], 'first occurrence only, per word');
  assert.strictEqual(parts.map(p => p.text).join(''), 'Slippage hurts. More slippages, a Limit order and a limit order. Not slippagey.');
  assert.strictEqual(G.split('Stop-losses help', map, new Set()).filter(p => p.term).length, 1, 'plural s');
  assert.strictEqual(G.split('one, two', map, new Set()).length, 1);
  // headings are never passed to split: wrapTerms only reads the card paragraph (checked in smoke)
  console.log('glossary: ok');
}

// ---- store data rules: validation, merge, backup ----
{
  const D = window.KitaData, S = window.KitaStore;
  const t0 = { id: 'a1', date: '2026-01-02', market: 'BTC', mode: 'real', pl: -5, risk: 10, followed: true, note: 'x', createdAt: 5 };
  assert.deepStrictEqual(D.cleanTrade(t0), t0);
  for (const bad of [{ id: '../x' }, { id: 'a/b' }, { id: '' }, { date: '2026-02-30' }, { date: '2026-1-2' }, { date: undefined }, { mode: 'margin' }, { pl: NaN }, { pl: '5' }, { risk: 0 }, { risk: -1 }, { followed: 'yes' }, { market: 'x'.repeat(41) }, { note: 'x'.repeat(301) }, { note: {} }])
    assert.strictEqual(D.cleanTrade({ ...t0, ...bad }), null, 'bad trade accepted: ' + JSON.stringify(bad));
  assert.deepStrictEqual(D.cleanTrades([t0, { ...t0, pl: 9 }, null, 'x']), [t0], 'dedupe by id, drop junk');
  const p = D.clean({ done: { 'basics-what': true, 'x y': true, 'ok-1': 'yes', __proto__: { evil: true } }, steps: { 'g:1': true, 'g:x': true }, missed: [{ lessonId: 'l', quizIndex: 2, q: 'Q?' }, { lessonId: 'l', quizIndex: -1 }, { lessonId: '<b>', quizIndex: 1 }], plan: { text: 'p', at: 3 }, drillBest: 11, extra: 1 });
  assert.deepStrictEqual(p, { done: { 'basics-what': true }, steps: { 'g:1': true }, missed: [{ lessonId: 'l', quizIndex: 2, q: 'Q?' }], drillBest: 0, plan: { text: 'p', at: 3 } });
  const m = D.mergeP({ done: { a: true }, steps: {}, missed: [{ lessonId: 'l', quizIndex: 1, q: 'Q' }], plan: { text: 'old', at: 1 }, drillBest: 4 }, { done: { b: true }, steps: { 'g:0': true }, missed: [{ lessonId: 'l', quizIndex: 3, q: 'Q' }, { lessonId: 'm', quizIndex: 0 }], plan: { text: 'new', at: 2 }, drillBest: 3 });
  assert.deepStrictEqual(m, { done: { a: true, b: true }, steps: { 'g:0': true }, missed: [{ lessonId: 'l', quizIndex: 1, q: 'Q' }, { lessonId: 'm', quizIndex: 0 }], drillBest: 4, plan: { text: 'new', at: 2 } }, 'union, newer plan, best drill, same question deduped');
  // backup round trip (memory store in Node)
  (async () => {
    await S.ready;
    await S.addTrade(t0); await S.markLesson('basics-what'); await S.setPlan('my plan'); await S.setDrillBest(7); await S.setMissed('basics-what', 3, true, 'Q?');
    const text = JSON.stringify(S.backup()), r = S.parseBackup(text);
    assert(!r.error && r.skipped === 0 && r.data.trades.length === 1 && r.data.progress.done['basics-what'] && r.data.progress.plan.text === 'my plan' && r.data.progress.drillBest === 7 && r.data.progress.missed.length === 1);
    // restore into a store that already has other data: merged, nothing lost, no duplicate trade
    await S.removeTrade('a1'); await S.markLesson('basics-what', false); await S.markLesson('other'); await S.addTrade({ ...t0, id: 'b2' });
    assert.strictEqual(await S.importBackup(r.data), 1);
    assert.deepStrictEqual(S.trades.map(t => t.id).sort(), ['a1', 'b2']); assert(S.progress.done['basics-what'] && S.progress.done.other);
    assert.strictEqual(await S.importBackup(r.data), 0, 'second restore adds nothing');
    // invalid and malicious files
    const bk = o => JSON.stringify({ app: 'TradeHow', version: 1, ...o });
    for (const bad of ['', 'nope', '[]', 'null', '{"app":"Other","version":1}', bk({ version: 2 }), bk({ version: '1' }), bk({ trades: {} }), bk({ progress: [] }), 'x'.repeat(5e6 + 1)]) assert(S.parseBackup(bad).error, 'accepted: ' + bad.slice(0, 40));
    const evil = S.parseBackup(bk({ exportedAt: 'not a date', progress: { done: { '<img src=x onerror=alert(1)>': true, ok: true }, plan: { text: 5, at: 1 } }, trades: [{ ...t0, id: 'x/../../progress' }, { ...t0, id: 'ok1', note: '<script>alert(1)</script>' }, { ...t0, id: 'ok2', pl: 1e300 }], __proto__: { polluted: true } }));
    assert(!evil.error && evil.skipped === 2 && evil.data.exportedAt === '' && !evil.data.progress.plan);
    assert.deepStrictEqual(Object.keys(evil.data.progress.done), ['ok']);
    assert.deepStrictEqual(evil.data.trades.map(t => t.id), ['ok1'], 'path-like ids and absurd numbers rejected; text kept as text');
    assert.strictEqual(({}).polluted, undefined);
    console.log('store data: ok');
  })().catch(e => { console.error(e); process.exit(1); });
}

// ---- offline copy: the service worker caches every file index.html loads ----
{
  const fs = require('node:fs'), path = require('node:path'), dir = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
  const core = JSON.parse(sw.match(/const CORE = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  const used = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  for (const f of used) { assert(core.includes(f), 'sw.js CORE misses ' + f); assert(fs.existsSync(path.join(dir, f)), 'missing file ' + f); }
  for (const f of core) if (f !== './') assert(fs.existsSync(path.join(dir, f)), 'CORE lists missing ' + f);
  assert(!core.includes('TradeHow-guide.pdf'), 'the 3 MB PDF must not block install');
  assert(html.indexOf('offline.js') < html.indexOf('app.js'), 'offline.js must load before app.js');
  console.log('offline: ok');
}
