(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.esc = esc;

  // ---- KitaStore: account (claude db) > device (localStorage) > memory ----
  // progress = { done: {lessonId: true}, steps: {'guideId:i': true}, missed: [{lessonId, quizIndex, q}], plan?: {text, at}, drillBest }
  const subs = [];
  const notify = () => subs.slice().forEach(f => { try { f(); } catch (e) { /* a bad subscriber must not break the rest */ } });

  // Storage and backup files are untrusted: everything goes through these before use.
  const ID = /^[A-Za-z0-9_-]{1,80}$/, STEP = /^[A-Za-z0-9_-]{1,80}:\d{1,3}$/;
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const fin = (n, max) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= max;
  const str = (s, n) => typeof s === 'string' && s.length <= n;
  const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  function cleanTrade(t) {
    if (!isObj(t) || !ID.test(t.id) || !isDate(t.date) || (t.mode !== 'practice' && t.mode !== 'real') || !fin(t.pl, 1e12) || !fin(t.risk, 1e12) || !(t.risk > 0) || typeof t.followed !== 'boolean') return null;
    const market = t.market == null ? '' : t.market, note = t.note == null ? '' : t.note;
    if (!str(market, 40) || !str(note, 300)) return null;
    return { id: t.id, date: t.date, market, mode: t.mode, pl: t.pl, risk: t.risk, followed: t.followed, note, createdAt: fin(t.createdAt, 1e15) && t.createdAt >= 0 ? t.createdAt : 0 };
  }
  const cleanTrades = a => { const seen = new Set(); return (Array.isArray(a) ? a : []).map(cleanTrade).filter(t => t && !seen.has(t.id) && seen.add(t.id)); };
  const flags = (o, re) => { const r = {}; if (isObj(o)) Object.keys(o).slice(0, 5000).forEach(k => { if (o[k] === true && re.test(k)) r[k] = true; }); return r; };
  function clean(p) {
    p = isObj(p) ? p : {};
    const missed = (Array.isArray(p.missed) ? p.missed : []).filter(m => isObj(m) && ID.test(m.lessonId) && Number.isInteger(m.quizIndex) && m.quizIndex >= 0 && m.quizIndex < 1000).slice(-100)
      .map(m => m.q && str(m.q, 400) ? { lessonId: m.lessonId, quizIndex: m.quizIndex, q: m.q } : { lessonId: m.lessonId, quizIndex: m.quizIndex });
    const r = { done: flags(p.done, ID), steps: flags(p.steps, STEP), missed, drillBest: Number.isInteger(p.drillBest) && p.drillBest > 0 && p.drillBest <= 10 ? p.drillBest : 0 };
    if (isObj(p.plan) && str(p.plan.text, 3000) && fin(p.plan.at, 1e15)) r.plan = { text: p.plan.text, at: p.plan.at };
    return r;
  }
  // a quiz is matched by its question text when known, so reordering a lesson's cards keeps the mistake
  const sameMiss = (a, b) => a.lessonId === b.lessonId && (a.q && b.q ? a.q === b.q : a.quizIndex === b.quizIndex);
  // Union of two progress docs: nothing either side has is lost; the newer plan and the best drill score win.
  function mergeP(a, b) {
    const out = clean(a); b = clean(b);
    Object.assign(out.done, b.done); Object.assign(out.steps, b.steps);
    b.missed.forEach(m => { if (!out.missed.some(x => sameMiss(x, m))) out.missed.push(m); });
    out.missed = out.missed.slice(-100);
    if (b.plan && (!out.plan || b.plan.at > out.plan.at)) out.plan = b.plan;
    out.drillBest = Math.max(out.drillBest, b.drillBest);
    return out;
  }

  const store = { mode: 'memory', loaded: false, fallback: false, progress: clean(null), trades: [], subscribe(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; } };
  let be = null; // backend: { readP, writeP, readT, putT, delT }; null = memory only
  let tail = Promise.resolve(); // one storage job at a time
  const queue = fn => { const run = tail.then(fn); tail = run.catch(() => {}); return run; };

  const LS = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    put(k, v) { localStorage.setItem(k, JSON.stringify(v)); }, // throws when full or blocked, so the caller rolls back
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* blocked */ } }
  };
  function deviceBackend() {
    try { localStorage.setItem('kita.probe', '1'); localStorage.removeItem('kita.probe'); } catch (e) { return null; }
    const raw = () => { const a = LS.get('kita.trades'); return Array.isArray(a) ? a : []; };
    // every write re-reads first: another tab may have changed the list since this one loaded
    return { readP: async () => clean(LS.get('kita.progress')), writeP: async p => LS.put('kita.progress', p), readT: async () => cleanTrades(raw()),
      putT: async t => LS.put('kita.trades', raw().filter(x => !x || x.id !== t.id).concat(t)),
      delT: async id => LS.put('kita.trades', raw().filter(x => !x || x.id !== id)) };
  }
  async function accountBackend() {
    const c = window.claude;
    if (!c || !c.use) return null;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return null;
    const base = 'data/users/' + await user.id(), ref = db.doc(base + '/progress'), col = db.collection(base + '/lists/trades');
    const b = { readP: async () => { const s = await ref.get(); return clean(s.exists ? s.data() : null); }, writeP: p => ref.set(p),
      readT: async () => cleanTrades((await col.get()).docs.map(d => d.data())), putT: t => col.doc(t.id).set(t), delT: id => col.doc(id).delete() };
    b.first = await Promise.all([b.readP(), b.readT()]);
    return b;
  }
  const adopt = async (b, mode) => { const [p, t] = b.first || await Promise.all([b.readP(), b.readT()]); delete b.first; be = b; store.mode = mode; store.progress = p; store.trades = t; };
  // Device data (written while the account was unreachable, or before it existed) moves into the account.
  // The device copy is removed only after the account confirmed every write; a broken row keeps it for a later look.
  async function absorbDevice() {
    let has = false; try { has = localStorage.getItem('kita.trades') != null || localStorage.getItem('kita.progress') != null; } catch (e) { return; }
    if (!has) return;
    const raw = LS.get('kita.trades'), tr = cleanTrades(raw), ids = new Set(store.trades.map(t => t.id)), add = tr.filter(t => !ids.has(t.id));
    for (const t of add) await be.putT(t);
    const p = mergeP(await be.readP(), LS.get('kita.progress'));
    await be.writeP(p);
    store.progress = p; store.trades = store.trades.concat(add);
    LS.del('kita.progress');
    if (!Array.isArray(raw) || tr.length === raw.length) LS.del('kita.trades');
  }
  // plan and drill best used to live in their own device keys: copy them into progress once (the old keys stay as a read fallback)
  function migrateOld() {
    let plan = null, drill = 0;
    try { plan = localStorage.getItem('kita.plan'); drill = parseInt(localStorage.getItem('kita.drill'), 10) || 0; } catch (e) { return; }
    if (plan && !store.progress.plan) store.setPlan(plan.slice(0, 3000), 1).catch(() => {});
    if (drill > store.progress.drillBest) store.setDrillBest(Math.min(10, drill)).catch(() => {});
  }

  store.ready = (async () => {
    let timer;
    const acct = accountBackend().catch(() => 'err');
    const r = await Promise.race([acct, new Promise(res => { timer = setTimeout(() => res('slow'), 10000); })]);
    clearTimeout(timer);
    if (r && r !== 'slow' && r !== 'err') {
      await adopt(r, 'account');
      try { await absorbDevice(); } catch (e) { /* the device copy stays and is tried again next launch */ }
    } else {
      const d = deviceBackend();
      if (d) await adopt(d, 'device');
      if (d && r) { // the account exists but failed or is slow: save here and say so
        store.fallback = true;
        if (r === 'slow') acct.then(a => { if (a && a !== 'err') queue(async () => { await adopt(a, 'account'); await absorbDevice(); store.fallback = false; }).catch(() => {}).then(notify); });
      }
    }
    store.loaded = true;
    migrateOld();
    notify();
  })();

  // A failed write rolls the in-memory change back, shows a notice and rejects to the caller.
  function persist(fn, undo) {
    return Promise.resolve().then(fn).catch(() => {
      undo(); notify();
      if (typeof document !== 'undefined') {
        let n = document.getElementById('notice');
        if (!n) { n = document.createElement('div'); n.id = 'notice'; n.setAttribute('role', 'status'); document.body.append(n); }
        n.textContent = store.mode === 'account' ? "Couldn't save to your Claude account. Try again." : "Couldn't save on this device. Storage may be full.";
        clearTimeout(n._t); n._t = setTimeout(() => n.remove(), 6000);
      }
      throw Object.assign(new Error('save failed'), { kitaSave: true });
    });
  }
  let gen = 0, pend = 0; // gen bumps on every local change; pend counts progress writes in flight
  // Progress change: apply now, then re-read the stored doc, apply the same change to it and write that back,
  // so a change made on another device or tab since this page loaded is kept, not overwritten.
  async function changeP(op, undo) {
    await store.ready;
    gen++; op(store.progress); notify();
    if (!be) return;
    pend++;
    try {
      const p = await persist(() => queue(async () => { const q = await be.readP(); op(q); await be.writeP(q); return q; }), () => undo(store.progress));
      if (pend === 1 && JSON.stringify(p) !== JSON.stringify(store.progress)) { store.progress = p; notify(); }
    } finally { pend--; }
  }
  const flag = (bag, key, on) => p => { if (on) p[bag][key] = true; else delete p[bag][key]; };
  store.markLesson = async (id, done = true) => { await store.ready; const was = !!store.progress.done[id]; if (was === !!done) return; return changeP(flag('done', id, !!done), flag('done', id, was)); };
  store.toggleStep = async key => { await store.ready; const was = !!store.progress.steps[key]; return changeP(flag('steps', key, !was), flag('steps', key, was)); };
  // Quiz answered wrong (miss=true) is remembered; answered right it is forgotten. Deduped, newest 100.
  store.setMissed = async (lessonId, quizIndex, miss, q) => {
    await store.ready; const m = q ? { lessonId, quizIndex, q } : { lessonId, quizIndex }, old = store.progress.missed;
    if (miss === old.some(x => sameMiss(x, m))) return;
    return changeP(p => { p.missed = p.missed.filter(x => !sameMiss(x, m)).concat(miss ? [m] : []).slice(-100); }, p => { p.missed = old; });
  };
  store.setPlan = async (text, at) => { await store.ready; const old = store.progress.plan; return changeP(p => { p.plan = { text: String(text).slice(0, 3000), at: at || Date.now() }; }, p => { if (old) p.plan = old; else delete p.plan; }); };
  store.setDrillBest = async n => { await store.ready; const old = store.progress.drillBest; if (!(n > old)) return; return changeP(p => { p.drillBest = Math.max(p.drillBest, n); }, p => { p.drillBest = old; }); };
  store.addTrade = async t => { await store.ready; gen++; store.trades.push(t); notify(); return persist(() => be && queue(() => be.putT(t)), () => { store.trades = store.trades.filter(x => x !== t); }); };
  store.removeTrade = async id => { await store.ready; gen++; const old = store.trades.find(t => t.id === id); store.trades = store.trades.filter(t => t.id !== id); notify(); return persist(() => be && queue(() => be.delT(id)), () => { if (old) store.trades.push(old); }); };
  // Pick up changes made on another device or tab. Thrown away if a local change happened meanwhile (the next refresh catches up).
  store.refresh = async () => {
    if (!be || !store.loaded) return;
    const g = gen;
    try {
      const [p, t] = await queue(() => Promise.all([be.readP(), be.readT()]));
      if (g !== gen || pend) return;
      const key = x => x.map(y => JSON.stringify(y)).sort().join();
      if (JSON.stringify(p) === JSON.stringify(store.progress) && key(t) === key(store.trades)) return;
      store.progress = p; store.trades = t; notify();
    } catch (e) { /* offline or slow: keep what we have */ }
  };

  // ---- backup: one JSON file with everything; restore merges, never deletes ----
  const BACKUP_VERSION = 1;
  store.backup = () => ({ app: 'TradeHow', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), progress: clean(store.progress), trades: cleanTrades(store.trades) });
  // -> { data: { progress, trades, exportedAt }, skipped } or { error } (plain text for the owner)
  store.parseBackup = text => {
    const bad = { error: "That isn't a TradeHow backup file." };
    if (typeof text !== 'string') return bad;
    if (text.length > 5e6) return { error: 'That file is too big to be a TradeHow backup.' };
    let o; try { o = JSON.parse(text); } catch (e) { return bad; }
    if (!isObj(o) || o.app !== 'TradeHow') return bad;
    if (!Number.isInteger(o.version) || o.version < 1) return bad;
    if (o.version > BACKUP_VERSION) return { error: 'This backup comes from a newer TradeHow. Update this copy first.' };
    if ((o.trades != null && !Array.isArray(o.trades)) || (o.progress != null && !isObj(o.progress))) return bad;
    if (o.trades && o.trades.length > 20000) return { error: 'That backup has too many trades to be real.' };
    const trades = cleanTrades(o.trades), at = str(o.exportedAt, 40) && !isNaN(Date.parse(o.exportedAt)) ? o.exportedAt : '';
    return { data: { progress: clean(o.progress), trades, exportedAt: at }, skipped: (o.trades || []).length - trades.length };
  };
  // Merge a parsed backup in: trades by id (ones already here are kept), progress by union. Resolves to the number of trades added.
  store.importBackup = async data => {
    await store.ready;
    const ids = new Set(store.trades.map(t => t.id)), add = cleanTrades(data.trades).filter(t => !ids.has(t.id)), old = JSON.parse(JSON.stringify(store.progress));
    await changeP(p => { const m = mergeP(p, data.progress); Object.keys(p).forEach(k => delete p[k]); Object.assign(p, m); }, p => { Object.keys(p).forEach(k => delete p[k]); Object.assign(p, old); });
    if (add.length) {
      gen++; store.trades = store.trades.concat(add); notify();
      await persist(() => be && queue(async () => { for (const t of add) await be.putT(t); }), () => { store.trades = store.trades.filter(t => !add.includes(t)); });
    }
    return add.length;
  };
  window.KitaStore = store;
  window.KitaData = { clean, cleanTrade, cleanTrades, mergeP }; // for tests
  if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') store.refresh(); });
    addEventListener('focus', () => store.refresh());
    addEventListener('storage', e => { if (!e.key || /^kita\.(progress|trades)$/.test(e.key)) store.refresh(); });
  }

  // ---- Glossary: every "Words to know" card is a word (heading) and a meaning (body) ----
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function buildGlossary(K) {
    const map = {}; // lowercase term -> { word, meaning, lessonId }
    const w = K.courses.find(c => c.id === 'words');
    if (w) w.lessons.forEach(l => l.cards.forEach(k => {
      if (k.v === 'quiz') return;
      const e = { word: k.t, meaning: k.b, lessonId: l.id }, low = k.t.toLowerCase();
      map[low] = e;
      // "Bullish and bearish" also defines each part, unless the part is a short everyday word (ask, long, short)
      low.split(' and ').forEach(p => { if (p !== low && (p.length >= 6 || /[- ]/.test(p))) map[p] = e; });
    }));
    return map;
  }
  // Splits text into plain and term pieces: first occurrence of each glossary entry only (used = Set of entry words, shared per card).
  function splitTerms(text, map, used) {
    const keys = Object.keys(map).sort((a, b) => b.length - a.length);
    if (!keys.length) return [{ text }];
    const re = new RegExp('(?<![\\w-])(' + keys.map(reEsc).join('|') + ')(es|s)?(?![\\w-])', 'gi'), out = []; let at = 0, m;
    while ((m = re.exec(text))) {
      const e = map[m[1].toLowerCase()]; if (used.has(e)) continue;
      used.add(e);
      if (m.index > at) out.push({ text: text.slice(at, m.index) });
      out.push({ text: m[0], term: e }); at = m.index + m[0].length;
    }
    if (at < text.length) out.push({ text: text.slice(at) });
    return out;
  }
  window.KitaGlossary = { build: buildGlossary, split: splitTerms };

  if (typeof document === 'undefined') return;

  // ---- App ----
  const K = window.KITA, V = window.KitaVisuals, T = window.KitaTools, OFF = !!window.KitaOffline; // OFF: the self-hosted copy, no Claude
  const S = { fields: {}, toolHost: document.createElement('div'), lock: 0, dirty: false, pop: null, nav: null };
  const main = document.getElementById('main');
  const ic = (n, s) => V.icon(n, s);
  const svg = (p, s) => '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const chevR = svg('<path d="M9 6l6 6-6 6"/>'), chevL = svg('<path d="M15 6l-6 6 6 6"/>'), tick = svg('<path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/>', 16);
  const NAV = [['home', 'Home', 'home'], ['learn', 'Learn', 'book'], ['setup', 'Setup', 'wallet'], ['tools', 'Tools', 'tools'], ['ask', 'Ask', 'ask']];
  const CORE = ['basics', 'charts', 'risk'];
  const P = () => store.progress;
  const course = id => K.courses.find(c => c.id === id);
  const lessonDone = l => !!P().done[l.id];
  const doneCount = c => c.lessons.filter(lessonDone).length;
  const guideDone = g => g.steps.filter((s, i) => P().steps[g.id + ':' + i]).length;
  const bar = (a, b) => '<div class="bar" role="img" aria-label="' + a + ' of ' + b + '"><i' + (a ? '' : ' class="z"') + ' style="transform:translateX(-' + (b ? 100 - Math.round(100 * a / b) : 100) + '%)"></i></div>';
  const srcLinks = ids => { const l = (ids || []).map(i => K.sources[i]).filter(s => s && /^https:\/\//.test(s.url)); return l.length ? '<div class="src">' + l.map(s => '<a href="' + s.url + '" target="_blank" rel="noopener">' + s.name + '</a>').join('') + '</div>' : ''; };
  const item = (href, icon, title, sub, extra) => '<a class="item" href="' + href + '"><span class="tile">' + ic(icon, 24) + '</span><span class="grow"><h2 class="h3">' + title + '</h2><span class="small muted">' + sub + '</span>' + (extra || '') + '</span><span class="chev">' + chevR + '</span></a>';
  const back = (href, label) => '<a class="back" href="' + href + '">' + chevL + '<span class="bl">' + label + '</span></a>';
  // Learn search: plain substring over lesson titles and card text (tags stripped), case, accent and hyphen blind
  const norm = t => String(t).replace(/<[^>]*>/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-\u2010-\u2013]/g, ' ').replace(/\s+/g, ' ');
  const lessonText = l => norm(l.title + ' ' + l.cards.map(k => (k.t || '') + ' ' + (k.b || '')).join(' '));
  function searchHtml(q) {
    q = norm(q).trim(); if (!q) return '';
    const hits = [];
    K.courses.forEach(c => c.lessons.forEach(l => { if (lessonText(l).includes(q)) hits.push('<a href="#lesson-' + l.id + '"><span class="grow" style="flex:1"><h2 class="h3">' + esc(l.title) + '</h2><span class="small muted">' + esc(c.title) + ' · ' + l.mins + ' min</span></span><span class="chev">' + chevR + '</span></a>'); }));
    return hits.length ? '<p class="small muted" role="status">' + hits.length + (hits.length === 1 ? ' lesson' : ' lessons') + '</p><div class="list">' + hits.join('') + '</div>' : '<p class="muted" role="status">No lesson matches that. Try a shorter word, like "stop" or "risk".</p>';
  }

  // route -> { title, nav, html?, after? }
  function resolve(name) {
    let m;
    if (name === 'learn') return { title: 'Learn', nav: 'learn', html: learnV() };
    if (name === 'setup') return { title: 'Setup', nav: 'setup', html: setupV() };
    if (name === 'tools') return { title: 'Tools', nav: 'tools', html: toolsV() };
    if (name === 'review') return { title: 'Review mistakes', nav: 'learn', keep: true, html: back('#learn', 'Learn') + '<h1>Review mistakes</h1><div id="rv"></div>', after: wireReview };
    if (name === 'book') return { title: 'Book', nav: 'learn', host: 'book' };
    if (name === 'ask') return OFF ? { title: 'Ask', nav: 'ask', html: '<h1>Ask</h1><p class="muted lead">Ask needs Claude. Open TradeHow in the Claude app to ask questions. Everything else works here.</p>' } : { title: 'Ask', nav: 'ask', host: 'ask' };
    if (name === 'sources') return { title: 'Sources', html: '<h1>Sources</h1><div class="list">' + Object.values(K.sources).map(s => '<div class="srow"><a href="' + s.url + '" target="_blank" rel="noopener">' + s.name + '</a><span class="small muted">' + s.note + '</span></div>').join('') + '</div>' };
    if ((m = /^course-(.+)$/.exec(name)) && course(m[1])) return { title: course(m[1]).title, nav: 'learn', html: courseV(course(m[1])) };
    if ((m = /^lesson-(.+)$/.exec(name))) for (const c of K.courses) { const i = c.lessons.findIndex(l => l.id === m[1]); if (i >= 0) return { title: c.lessons[i].title, nav: 'learn', course: c.id, keep: true, html: lessonV(c, i), sync: () => paintCaps(c, i), after: () => wireLesson(c, i) }; }
    if ((m = /^guide-(.+)$/.exec(name)) && K.guides.find(g => g.id === m[1])) { const g = K.guides.find(x => x.id === m[1]); return { title: g.title, nav: 'setup', html: guideV(g), after: () => wireGuide(g) }; }
    if ((m = /^tool-(.+)$/.exec(name)) && T.list.find(t => t.id === m[1])) return { title: T.list.find(t => t.id === m[1]).title, nav: 'tools', host: m[1], html: back('#tools', 'Tools') };
    return { title: 'Your trading path', nav: 'home', name: 'home', html: homeV() };
  }

  function stages() {
    const tr = mode => T.stats(store.trades.filter(t => t.mode === mode));
    const pr = tr('practice'), rl = tr('real');
    const core = K.courses.filter(c => CORE.includes(c.id)), all = core.reduce((a, c) => a.concat(c.lessons), []), n = all.filter(lessonDone).length;
    const info = [
      { done: n === all.length, text: n + ' of ' + all.length + ' lessons done' },
      { done: pr.count >= 30 && pr.followedRate >= .8 && pr.expectancy > 0, text: pr.count + ' of 30 practice trades · ' + (pr.count ? Math.round(pr.followedRate * 100) + '%' : '—') + ' followed your rules' },
      { done: rl.count >= 30 && rl.followedRate >= .8, text: rl.count + ' of 30 real trades · ' + (rl.count ? Math.round(rl.followedRate * 100) + '%' : '—') + ' followed your rules' },
      { done: rl.spanDays >= 90 && rl.total > 0, text: rl.spanDays + ' of 90 days so far' }
    ];
    return { info, cur: info.findIndex(x => !x.done), core };
  }

  const nextLesson = () => K.courses.reduce((a, c) => a.concat(c.lessons), []).find(l => !lessonDone(l));
  const missedList = () => (P().missed || []).filter(m => quizOf(m));
  // by question text when saved (cards may have been reordered since), else by position
  function quizOf(m) { for (const c of K.courses) { const l = c.lessons.find(x => x.id === m.lessonId); if (l) { const k = m.q ? l.cards.find(x => x.v === 'quiz' && x.q === m.q) : l.cards[m.quizIndex]; return k && k.v === 'quiz' ? { c, l, k } : null; } } return null; }
  function todayV() {
    const nl = nextLesson(), n = missedList().length;
    return '<section class="today" aria-label="Today"><h2 class="h3">Today</h2>' +
      (nl ? '<a class="btn btn-primary" href="#lesson-' + nl.id + '">Continue: ' + nl.title + '</a>' : '<p class="small muted">All lessons done. Nice work.</p>') +
      (n ? '<a class="tl" href="#review">' + n + (n === 1 ? ' mistake' : ' mistakes') + ' to review' + chevR + '</a>' : '') +
      '<a class="tl" href="#tool-journal">Log today\'s practice trade' + chevR + '</a></section>';
  }
  function homeV() {
    const { info, cur, core } = stages();
    let cta = '';
    const next = nextLesson(); // the next unfinished lesson in any course, in course order
    if (next) cta = '<a class="btn btn-primary btn-block cta" href="#lesson-' + next.id + '">Continue: ' + next.title + '</a>';
    else { const g = K.guides.find(x => guideDone(x) < x.steps.length); if (g) cta = '<a class="btn btn-primary btn-block cta" href="#guide-' + g.id + '">Continue: ' + g.title + '</a>'; }
    const st = K.path.map((p, i) => {
      const d = info[i].done, now = i === cur, cls = d ? 'done' : now ? 'now' : 'lock';
      return '<div class="stage ' + cls + '"><span class="circ' + (d ? ' done' : '') + '">' + (d ? tick : '') + '</span><h2 class="h3">' + p.title + (p.free ? '<span class="pill badge-soft">Free</span>' : '') + (now ? '<span class="here">You are here</span>' : '') + '</h2><p class="small muted">' + p.b + '</p><p class="prog num">' + info[i].text + '</p></div>';
    }).join('');
    const truths = K.home.truths.map(c => '<div class="truth">' + V.render(c) + '<h2 class="h3">' + c.t + '</h2><p class="small">' + c.b + '</p>' + srcLinks(c.src) + '</div>').join('');
    const L = K.markets.labels;
    const rows = K.markets.rows.map(r => '<div class="card mk"><div class="head"><h2 class="h3">' + r.name + '</h2><span class="pill badge-soft">' + r.verdict + '</span></div><p class="small muted">' + r.note + '</p>' +
      Object.keys(L).map(k => '<div class="rate"><span>' + L[k] + '</span><span class="dots" role="img" aria-label="' + r.scores[k] + ' of 5">' + [1, 2, 3, 4, 5].map(n => '<i' + (n <= r.scores[k] ? ' class="on"' : '') + '></i>').join('') + '</span></div>').join('') + '</div>').join('');
    return '<h1>Your trading path</h1>' + todayV() + '<div class="stages">' + st + '</div>' + cta + '<h2>Three truths before you start</h2><div class="snap">' + truths + '</div><h2>Which market fits you</h2><div class="cards two">' + rows + '</div><div class="pick">' + K.markets.pick + '</div><p class="cta"><a href="#sources">See all sources</a></p>';
  }
  const ext = svg('<path d="M8 16 16 8M9 8h7v7"/>');
  const vlink = (v, withNote) => '<a class="vid" href="' + v.url + '" target="_blank" rel="noopener"><span class="tile">' + ic('play', 24) + '</span><span class="grow"><h2 class="h3">' + v.title + '</h2><span class="small muted">' + [v.channel || (withNote ? '' : 'YouTube'), withNote ? v.note : ''].filter(Boolean).join(' · ') + '</span></span><span class="ext">' + ext + '</span></a>';
  const videosOf = id => (K.videos || []).filter(v => /^https:\/\//.test(v.url) && v.lessons.includes(id));
  const learnV = () => '<h1>Learn</h1><form class="lsearch" role="search" autocomplete="off"><input type="search" id="learn-q" placeholder="Search lessons" aria-label="Search lessons" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false"><div id="learn-res" aria-live="polite"></div></form><div id="learn-all">' + (missedList().length ? '<div class="cards two rvc">' + item('#review', 'alert', 'Review mistakes (' + missedList().length + ')', 'Try the quiz questions you got wrong again.') + '</div>' : '') + '<div class="cards two">' + item('#book', 'book', 'Read it as a book', 'Every lesson, guide and chart, page by page. Download the PDF to print.') + K.courses.map(c => item('#course-' + c.id, c.icon, c.title, c.blurb, '<span class="small num">' + doneCount(c) + ' of ' + c.lessons.length + ' done</span>' + bar(doneCount(c), c.lessons.length))).join('') + '</div>' +
    '<h2>Videos</h2><p class="muted lead">Free videos worth your time. They open in a new tab.</p><div class="cards two">' + (K.videos || []).filter(v => /^https:\/\//.test(v.url)).map(v => vlink(v, true)).join('') + '</div></div>';
  const courseV = c => back('#learn', 'Learn') + '<h1>' + c.title + '</h1><p class="muted lead">' + c.blurb + '</p>' + (OFF && c.id === 'ai' ? '<p class="tool-warn">The AI tools need the Claude app. You can still read these lessons here.</p>' : '') + '<div class="list">' + c.lessons.map((l, i) => '<a href="#lesson-' + l.id + '"><span class="circ' + (lessonDone(l) ? ' done' + (S.pop === l.id ? ' pop' : '') : '') + '">' + (lessonDone(l) ? tick : i + 1) + '</span><span class="grow" style="flex:1"><h2 class="h3">' + l.title + '</h2><span class="small muted">' + l.mins + ' min</span></span><span class="muted">' + chevR + '</span></a>').join('') + '</div>';
  const setupV = () => '<h1>Setup</h1><p class="muted lead">Step-by-step guides for the Philippines</p><div class="cards two">' + K.guides.map(g => item('#guide-' + g.id, g.icon, g.title, g.blurb, '<span class="small num">' + guideDone(g) + ' of ' + g.steps.length + ' steps done</span>' + bar(guideDone(g), g.steps.length))).join('') + '</div>';
  const toolsV = () => '<h1>Tools</h1><div class="cards two">' + T.list.map(t => item('#tool-' + t.id, t.icon, t.title, t.blurb)).join('') + '</div>';
  const guideV = g => back('#setup', 'Setup') + '<h1>' + g.title + '</h1><p class="muted lead">' + g.blurb + '</p><div class="stack">' + g.steps.map((s, i) => '<div class="card chk"><button type="button" data-step="' + g.id + ':' + i + '" role="checkbox" aria-checked="' + !!P().steps[g.id + ':' + i] + '" aria-label="Mark step done: ' + esc(s.t) + '"><span class="circ' + (P().steps[g.id + ':' + i] ? ' done' + (S.pop === g.id + ':' + i ? ' pop' : '') : '') + '">' + (P().steps[g.id + ':' + i] ? tick : '') + '</span></button><div class="txt"><h2 class="h3">' + s.t + '</h2><p class="small">' + s.b + '</p>' + srcLinks(s.src) + '</div></div>').join('') + '</div>';
  function wireGuide() { main.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { S.pop = b.dataset.step; store.toggleStep(b.dataset.step).catch(() => {}); })); }

  const capCls = (c, i, j) => j === i ? 'cur' : lessonDone(c.lessons[j]) ? 'on' : '';
  const paintCaps = (c, i) => main.querySelectorAll('.caps i').forEach((e, j) => { e.className = capCls(c, i, j); }); // in place: the scroller keeps its position
  function lessonV(c, i) {
    const l = c.lessons[i];
    let j0 = 0;
    const cards = l.cards.map(k => '<article class="lc' + (j0++ ? '' : ' act') + (k.v === 'quiz' ? ' solo' : '') + '">' + V.render(k) + (k.v === 'quiz' ? '' : '<div class="txt"><h2>' + k.t + '</h2><p>' + k.b + '</p>' + srcLinks(k.src) + (k.go ? '<a class="btn golink" href="' + k.go.href + '">' + k.go.label + '</a>' : '') + (window.claude ? '<button type="button" class="btn askcard" data-ask="' + esc(l.title + ' — ' + k.t) + '">Ask about this card</button>' : '') + '</div>') + '</article>').join('');
    return '<div class="topbar">' + back('#course-' + c.id, c.title) + '<span class="small muted">Lesson ' + (i + 1) + ' of ' + c.lessons.length + '</span></div><div class="caps" aria-hidden="true">' +
      c.lessons.map((x, j) => '<i class="' + capCls(c, i, j) + '"></i>').join('') + '</div><h1>' + l.title + '</h1>' +
      '<div class="scroller" tabindex="0" role="region" aria-label="Lesson cards">' + cards + '</div><div class="pager" aria-hidden="true">' + l.cards.map(() => '<i></i>').join('') + '</div>' +
      '<p class="sr" id="card-live" role="status"></p><div class="nav2"><button type="button" class="btn" id="prev">Previous</button><button type="button" class="btn btn-primary" id="next">Next</button></div>' +
      (videosOf(l.id).length ? '<div class="watch"><h2>Watch</h2>' + videosOf(l.id).map(v => vlink(v)).join('') + '</div>' : '');
  }
  function wireLesson(c, i) {
    const l = c.lessons[i], sc = main.querySelector('.scroller'), cards = [...sc.children], dots = [...main.querySelectorAll('.pager i')];
    const prev = main.querySelector('#prev'), nextB = main.querySelector('#next'), last = cards.length - 1;
    let cur = 0;
    const live = main.querySelector('#card-live'), titles = l.cards.map(k => k.t || k.q || 'Quiz');
    const paint = () => { cards.forEach((x, j) => { x.classList.toggle('act', j === cur); x.inert = j !== cur; }); if (live.dataset.on) live.textContent = 'Card ' + (cur + 1) + ' of ' + cards.length + ': ' + titles[cur]; dots.forEach((d, j) => d.classList.toggle('on', j === cur)); prev.disabled = cur === 0; nextB.textContent = cur === last ? 'Mark as done' : 'Next'; };
    const go = j => {
      live.dataset.on = 1; cur = Math.max(0, Math.min(last, j)); S.lock = Date.now() + 500; paint();
      sc.scrollTo({ left: cards[cur].offsetLeft, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    };
    sc.addEventListener('scroll', () => { if (Date.now() < S.lock) return; const j = Math.round(sc.scrollLeft / (cards[0].offsetWidth + 16)); if (j !== cur) { cur = Math.min(last, j); paint(); } });
    sc.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
    main.querySelectorAll('.askcard').forEach(b => b.addEventListener('click', () => { window.__kitaAskContext = b.dataset.ask; location.hash = '#ask'; }));
    prev.addEventListener('click', () => go(cur - 1));
    nextB.addEventListener('click', () => {
      if (cur < last) return go(cur + 1);
      S.pop = l.id; store.markLesson(l.id).catch(() => {}); // not awaited: navigate at once, the write finishes in the background
      location.hash = i + 1 < c.lessons.length ? '#lesson-' + c.lessons[i + 1].id : '#course-' + c.id;
    });
    paint();
    if (c.id !== 'words') wrapTerms(cards);
  }

  // ---- tap-to-define: wrap the first use of each glossary word per card, on text nodes only ----
  function wrapTerms(cards) {
    const map = buildGlossary(K);
    cards.forEach(card => {
      const used = new Set(), p = card.querySelector('.txt > p'); if (!p) return;
      const nodes = []; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (!w.currentNode.parentElement.closest('a,button')) nodes.push(w.currentNode);
      nodes.forEach(n => {
        const parts = splitTerms(n.nodeValue, map, used); if (parts.length === 1 && !parts[0].term) return;
        const frag = document.createDocumentFragment();
        parts.forEach(x => { if (!x.term) return frag.append(x.text); const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.textContent = x.text; b._e = x.term; b.setAttribute('aria-haspopup', 'dialog'); frag.append(b); });
        n.replaceWith(frag);
      });
    });
  }
  let pop = null, popFor = null;
  function closePop(refocus) { if (!pop) return; pop.remove(); pop = null; if (refocus && popFor && popFor.isConnected) popFor.focus(); popFor = null; }
  function openPop(b) {
    closePop(); const e = b._e; popFor = b;
    pop = document.createElement('div'); pop.className = 'termpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', e.word);
    pop.innerHTML = '<h3>' + esc(e.word) + '</h3><p>' + esc(e.meaning) + '</p><a class="btn" href="#lesson-' + e.lessonId + '">Open lesson</a>';
    document.body.append(pop);
    const r = b.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    pop.style.left = Math.max(12, Math.min(vw - pw - 12, r.left + r.width / 2 - pw / 2)) + 'px';
    pop.style.top = (r.bottom + 8 + ph > vh - 12 ? Math.max(12, r.top - 8 - ph) : r.bottom + 8) + 'px';
    pop.querySelector('a').focus({ preventScroll: true });
  }

  // ---- mistakes: only the first tap on a quiz counts (per visit). Wrong is remembered; right on the first try,
  // in a lesson or in Review, forgets it. Tapping the right option after reading "why" changes nothing. ----
  const firstTap = new WeakSet();
  function onAnswer(btn) {
    const viz = btn.closest('.viz'); if (!viz) return;
    const ok = +btn.dataset.qo === +viz.dataset.a, rv = btn.closest('[data-mi]'), art = btn.closest('.lc');
    if (!firstTap.has(viz)) {
      firstTap.add(viz);
      let m = null;
      if (rv) m = rv._m;
      else if (art) {
        const id = (/^#lesson-(.+)$/.exec(location.hash) || [])[1], qi = [...art.parentNode.children].indexOf(art);
        const l = id && K.courses.reduce((a, c) => a || c.lessons.find(x => x.id === id), null), k = l && l.cards[qi];
        if (k && k.v === 'quiz') m = { lessonId: id, quizIndex: qi, q: k.q };
      }
      if (m) store.setMissed(m.lessonId, m.quizIndex, !ok, m.q).catch(() => {});
    }
    if (rv) rv.dispatchEvent(new CustomEvent('answered', { detail: ok }));
  }
  function wireReview() {
    const host = main.querySelector('#rv'); let q = [], i = 0;
    const show = () => {
      if (i >= q.length) { const left = missedList().length; host.innerHTML = '<div class="card rvdone"><h2 class="h3">All done</h2><p class="muted">' + (left ? left + ' still to get right. Come back any time.' : 'No mistakes left to review.') + '</p><a class="btn btn-primary" href="#learn">Back to Learn</a></div>'; return; }
      const { l, k } = quizOf(q[i]);
      host.innerHTML = '<p class="small muted num" role="status">Question ' + (i + 1) + ' of ' + q.length + ' · ' + esc(l.title) + '</p><div class="rvq" data-ml="' + esc(q[i].lessonId) + '" data-mi="' + q[i].quizIndex + '">' + V.render(k) + '<button type="button" class="btn btn-primary" id="rvnext" hidden>' + (i + 1 < q.length ? 'Next question' : 'Finish') + '</button></div>';
      host.querySelector('[data-mi]')._m = q[i];
      host.querySelector('[data-mi]').addEventListener('answered', () => { host.querySelector('#rvnext').hidden = false; });
      host.querySelector('#rvnext').addEventListener('click', () => { i++; show(); window.scrollTo(0, 0); });
    };
    store.ready.then(() => { if (host.isConnected) { q = missedList(); show(); } }); // storage may still be loading on a cold start
  }

  // ---- shell: nav, render, routing ----
  const navCache = {};
  const setHtml = (id, h) => { if (navCache[id] !== h) { navCache[id] = h; document.getElementById(id).innerHTML = h; return true; } return false; }; // untouched when unchanged
  function drawNav(active, courseId) {
    const link = n => '<a href="#' + n[0] + '"' + (active === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 24) + '<span>' + n[1] + '</span></a>';
    const h = NAV.map(link).join('');
    setHtml('side-nav', h);
    if (setHtml('tab-nav', h) && S.nav !== null && S.nav !== active) document.querySelectorAll('[aria-current=page] svg').forEach(v => v.classList.add('pop'));
    S.nav = active;
    setHtml('side-courses', active === 'learn' ? '<div class="sidec"><p>Courses</p>' + K.courses.map(c => '<a href="#course-' + c.id + '"' + (c.id === courseId ? ' aria-current="true"' : '') + '><span>' + c.title + '</span><span class="num">' + doneCount(c) + '/' + c.lessons.length + '</span></a>').join('') + '</div>' : '');
  }

  // mark the page's blocks (and the children of lists/grids) as entrance units, each delayed a little more (capped)
  function stagger() {
    let n = 0;
    [...main.children].forEach(c => (c.matches('.cards,.list,.stages,.stack,.snap') ? [...c.children] : [c]).forEach(u => { u.classList.add('u'); u.style.setProperty('--i', Math.min(n++, 8)); }));
  }
  let routeKey = null;
  // route changes cross-fade with the View Transitions API where it exists (and motion is allowed); otherwise the CSS rise in draw()
  function render() {
    const name = (location.hash || '#home').slice(1);
    if (routeKey !== null && routeKey !== name && document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const el = document.documentElement; el.classList.add('vt');
      const t = document.startViewTransition(() => draw(true));
      t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {}); // a newer navigation skips this one: fine
      t.finished.then(() => el.classList.remove('vt'), () => el.classList.remove('vt'));
    } else draw(false);
  }
  function draw(vt) {
    const name = (location.hash || '#home').slice(1), r = resolve(name);
    const courseId = r.course || (/^course-(.+)$/.exec(name) || [])[1];
    drawNav(r.nav, courseId);
    document.title = r.title + ' · TradeHow';
    const changed = routeKey !== name; routeKey = name;
    if (!r.host) T.cleanup(S.toolHost);
    // tool and ask hosts keep their own state (journal form, answers): draw them once per route
    if ((r.host || r.keep) && !changed) { if (r.sync) r.sync(); return; }
    if (changed) S.t = vt ? 0 : Date.now(); // the transition replaces the rise
    const anim = Date.now() - S.t < 700; // route change (and the quick redraw when storage loads) rises in; a later store redraw stays still
    main.classList.toggle('enter', anim);
    const focusStep = !changed && document.activeElement && document.activeElement.dataset.step;
    main.innerHTML = r.html || '';
    if (r.host === 'book') KitaBook.render(main);
    else if (r.host === 'ask') { main.innerHTML = '<h1>Ask</h1>'; main.append(S.toolHost); T.renderAsk(S.toolHost); }
    else if (r.host) { const h = document.createElement('h1'); h.textContent = r.title; main.append(h, S.toolHost); T.render(r.host, S.toolHost); }
    if (r.after) r.after();
    if (anim) stagger();
    S.pop = null;
    V.mount(main);
    Object.keys(S.fields).forEach(id => { const el = document.getElementById(id); if (el && 'value' in el && el.value !== S.fields[id]) { el.value = S.fields[id]; el.dispatchEvent(new Event('input', { bubbles: true })); } });
    if (focusStep) { const f = main.querySelector('[data-step="' + focusStep + '"]'); if (f) f.focus(); }
    if (changed) window.scrollTo(0, 0);
  }

  function start(data) {
    if (data && data.fields) S.fields = data.fields;
    if (data && data.hash && !location.hash) location.hash = data.hash;
    window.claude?.hot?.snapshot?.(() => ({ hash: location.hash, fields: S.fields }));
    document.addEventListener('click', e => {
      const opt = e.target.closest('.opt[data-qo]'); if (opt) onAnswer(opt);
      const t = e.target.closest('.term'); if (t) { if (pop && popFor === t) closePop(true); else openPop(t); return; }
      if (pop && !e.target.closest('.termpop')) closePop(false);
      else if (pop && e.target.closest('.termpop a')) closePop(false);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(true); });
    window.addEventListener('hashchange', () => closePop(false));
    document.addEventListener('input', e => { if (e.target.id) S.fields[e.target.id] = e.target.value; });
    const learnSearch = () => { const q = document.getElementById('learn-q'); if (!q) return; const all = document.getElementById('learn-all'), on = q.value.trim() !== ''; all.hidden = on; document.getElementById('learn-res').innerHTML = on ? searchHtml(q.value) : ''; };
    let sRaf = 0; // one search render per frame, however fast the typing
    document.addEventListener('input', e => { if (e.target.id !== 'learn-q') return; if (!e.target.value) return learnSearch(); if (!sRaf) sRaf = requestAnimationFrame(() => { sRaf = 0; learnSearch(); }); });
    document.addEventListener('submit', e => { if (e.target.classList.contains('lsearch')) { learnSearch(); const a = e.target.querySelector('.list a'); if (a) location.hash = a.getAttribute('href'); } });
    document.addEventListener('submit', e => { e.preventDefault(); [...e.target.elements].forEach(x => { if (x.id) delete S.fields[x.id]; }); });
    document.addEventListener('focusout', () => { if (S.dirty) setTimeout(() => { if (!document.activeElement || !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { S.dirty = false; render(); } }); });
    window.addEventListener('hashchange', render);
    window.addEventListener('unhandledrejection', e => { if (e.reason && e.reason.kitaSave) e.preventDefault(); }); // already shown in the notice
    // non-blocking: the account didn't load, so changes are kept on this device until it does
    const bar = document.createElement('p'); bar.id = 'syncbar'; bar.setAttribute('role', 'status'); bar.textContent = 'Saved on this device only \u2014 will sync when your account loads'; bar.hidden = true; document.body.append(bar);
    store.subscribe(() => { bar.hidden = !store.fallback; document.body.classList.toggle('fallback', store.fallback); });
    store.subscribe(() => { if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) S.dirty = true; else render(); });
    render();
    // Inter only matters off Apple devices (base.css lists the system font first); load it after first paint so it never blocks
    if (!/Mac|iPhone|iPad/.test(navigator.userAgent)) setTimeout(() => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; document.head.append(l); }, 300);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
