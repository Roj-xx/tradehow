const assert = require('node:assert');
global.window = global;

// ---- content ----
require('../content.js');
const K = window.KITA;
const VIS = 'art stat quiz candles anatomy trend sr timeframe volume scoreboard twotraders onepct recovery leverage spread pair sessions emotions loan'.split(' ');
const ICONS = 'home book wallet tools ask chart clock users scale alert shield coin phone key lock bank globe image brain check flag fire receipt sources'.split(' ');
const TONES = ['blue', 'green', 'red', 'orange', 'gray'];
const words = s => s.trim().split(/\s+/).length;
const uniq = (arr, what) => assert.strictEqual(new Set(arr).size, arr.length, 'duplicate ' + what + ' ids');

assert.strictEqual(VIS.length, 19);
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
console.log('content: ok');

// ---- visuals ----
require('../visuals.js');
{
  const V = window.KitaVisuals;
  for (const n of ICONS) assert(V.ICONS[n] && V.icon(n).startsWith('<svg'), 'icon ' + n);
  const all = [...K.home.truths, ...lessons.flatMap(l => l.cards)];
  for (const c of all) { const h = V.render(c); assert(h && h.includes('viz-' + c.v), 'render ' + c.v); }
  for (const k of VIS) assert(all.some(c => c.v === k), 'no card uses ' + k);
  assert(V.render({ v: 'nope' }).includes('viz'), 'unknown placeholder');
  console.log('visuals: ok');
}
