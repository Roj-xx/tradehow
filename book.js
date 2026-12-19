// TradeHow book mode: a flipbook (render) and a fixed list of A-sheet pages (pages), built only from KITA + KitaVisuals.
(function () {
  const TOC_PER = 18, W = 400, H = 566, BODY_H = 462, GAP = 12; // design size of one sheet in px; BODY_H = room for blocks
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const https = u => /^https:\/\//.test(u || '') ? u : '';
  const ref = (id, label) => '<a class="bk-ref" data-pg="§p:' + id + '§" href="#pg-§p:' + id + '§">' + label + '</a>';
  // authored text: escape everything, then re-create the only markup content.js uses, in-app lesson/guide links, as page references
  const txt = s => esc(s).replace(/&lt;a href=&quot;#(lesson|guide)-([a-z0-9-]+)&quot;&gt;(.*?)&lt;\/a&gt;/g, (_, k, id, t) => ref(k + '-' + id, t)).replace(/&lt;a href=&quot;[^&]*&quot;&gt;(.*?)&lt;\/a&gt;/g, '$1');
  const TONE = { blue: 'var(--accent)', green: 'var(--up)', red: 'var(--down)', orange: 'var(--warn)', gray: 'var(--ink2)' };
  let cache = null;

  function build() {
    const K = window.KITA, V = window.KitaVisuals, icon = (n, s) => V.icon(n, s);
    const secs = []; // {id, title, items:[{id?, title?, blocks:[{html, ans?}], kind?}]}; every item starts a new sheet
    const srcLine = ids => ids && ids.length ? '<p class="bk-src">Sources: ' + ids.map(i => esc(K.sources[i] ? K.sources[i].name : i)).join('; ') + '</p>' : '';
    const letter = i => String.fromCharCode(65 + i);
    const quizBlock = c => ({ html: '<div class="bk-b bk-quiz"><h3>Quick check</h3><p class="bk-q">' + txt(c.q) + '</p><ol type="A">' + c.o.map(o => '<li>' + txt(o) + '</li>').join('') + '</ol></div>', ans: letter(c.a), quiz: c });
    const cardBlock = c => {
      if (c.v === 'quiz') return quizBlock(c);
      const head = '<h3>' + txt(c.t) + '</h3><p>' + txt(c.b) + '</p>' + srcLine(c.src);
      if (c.v === 'art') return { html: '<div class="bk-b bk-art"><span class="bk-ic" style="color:' + (TONE[c.tone] || TONE.gray) + '">' + icon(c.icon, 30) + '</span><div>' + head + '</div></div>' };
      return { html: '<div class="bk-b bk-vz">' + head + V.render(c) + '</div>' };
    };

    // pane-wise static copies of a visual (one per segmented option); [] if it has no panes
    const panes = html => {
      const d = document.createElement('div'); d.innerHTML = html;
      const ps = [...d.querySelectorAll('[data-pane]')]; if (ps.length < 2) return [];
      return ps.map(p => {
        const e = document.createElement('div'); e.innerHTML = html;
        e.querySelectorAll('[data-pane]').forEach(x => { if (x.dataset.pane === p.dataset.pane) x.hidden = false; else x.remove(); });
        const b = e.querySelector('[data-seg="' + p.dataset.pane + '"]');
        e.querySelectorAll('[data-seg]').forEach(x => x.setAttribute('aria-pressed', x === b));
        return { label: b ? b.textContent : p.dataset.pane, html: e.innerHTML };
      });
    };

    // cover, contents, truths
    secs.push({ id: 'cover', items: [{ id: 'cover', kind: 'cover', blocks: [] }] });
    secs.push({ id: 'contents', items: [{ id: 'contents', title: 'Contents', blocks: [{ html: '§contents0§' }], more: 0 }] });
    const pathB = K.path.map(p => '<div class="bk-b bk-step"><span class="bk-box"></span><div><h3>' + txt(p.title) + (p.free ? ' (free)' : '') + '</h3><p>' + txt(p.b) + '</p></div></div>').join('');
    secs.push({ id: 'truths', items: [{ id: 'truths', title: 'Three honest truths', blocks: K.home.truths.map(cardBlock).concat([{ html: '<h2 class="bk-h2">Your path</h2>' }, { html: pathB }]) }] });

    // courses
    const answers = [];
    K.courses.forEach(c => {
      const items = [{ id: 'course-' + c.id, kind: 'course', title: c.title, course: c, blocks: [] }];
      c.lessons.forEach(l => {
        const blocks = l.cards.map(cardBlock);
        blocks[0].html = blocks[0].html.replace('<div class="bk-b', '<div class="bk-b bk-first');
        items.push({ id: 'lesson-' + l.id, title: l.title, blocks, sub: c.title, lesson: l });
        const qs = blocks.filter(b => b.quiz); if (qs.length) answers.push({ c, l, qs });
      });
      secs.push({ id: c.id, title: c.title, items });
    });

    // setup guides
    const gitems = [{ id: 'sec-guides', kind: 'index', title: 'Setup guides', blurb: 'Step by step, with a box to tick.', list: K.guides.map(g => ['guide-' + g.id, g.title, g.blurb]), blocks: [] }];
    K.guides.forEach(g => gitems.push({ id: 'guide-' + g.id, title: g.title, sub: 'Setup guides', blocks: [{ html: '<p class="bk-lead">' + txt(g.blurb) + '</p>' }].concat(g.steps.map(s => ({ html: '<div class="bk-b bk-step"><span class="bk-box"></span><div><h3>' + txt(s.t) + '</h3><p>' + txt(s.b) + '</p>' + srcLine(s.src) + '</div></div>' }))) }));
    secs.push({ id: 'guides', items: gitems });

    // chart gallery: every non-art visual of the charts and trend courses; segmented visuals once per option
    const gb = [], seen = {};
    K.courses.filter(c => c.id === 'charts' || c.id === 'trend').forEach(c => c.lessons.forEach(l => l.cards.forEach(k => {
      if (['art', 'quiz', 'stat'].includes(k.v) || seen[k.v]) return; seen[k.v] = 1;
      const html = V.render(k), ps = panes(html);
      if (!ps.length) gb.push({ html: '<div class="bk-b bk-vz"><h3>' + txt(k.t) + '</h3>' + html + '</div>' });
      else ps.forEach(p => gb.push({ html: '<div class="bk-b bk-vz"><h3>' + txt(k.t) + ': ' + esc(p.label) + '</h3>' + p.html + '</div>' }));
    })));
    secs.push({ id: 'gallery', items: [{ id: 'sec-gallery', title: 'Chart gallery', blocks: [{ html: '<p class="bk-lead">Every chart in the course in one place, one picture for each option.</p>' }].concat(gb) }] });

    // glossary: the words course already defines terms (heading = word, body = meaning)
    const wc = K.courses.find(c => c.id === 'words'), terms = [];
    if (wc) wc.lessons.forEach(l => l.cards.forEach(k => { if (k.v !== 'quiz' && k.t && k.b) terms.push(k); }));
    terms.sort((a, b) => a.t.localeCompare(b.t));
    if (terms.length) secs.push({ id: 'glossary', items: [{ id: 'sec-glossary', title: 'Glossary', blocks: terms.map(k => ({ html: '<div class="bk-b bk-term"><h3>' + txt(k.t) + '</h3><p>' + txt(k.b) + '</p></div>' })) }] });

    // videos, sources
    if (K.videos && K.videos.length) secs.push({ id: 'videos', items: [{ id: 'sec-videos', title: 'Videos', blocks: K.videos.map(v => ({ html: '<div class="bk-b bk-link"><h3>' + txt(v.title) + '</h3><p class="small">' + esc(v.channel || '') + (v.note ? (v.channel ? ' · ' : '') + txt(v.note) : '') + '</p>' + (https(v.url) ? '<p class="bk-url"><a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(v.url) + '</a></p>' : '') + '</div>' })) }] });
    secs.push({ id: 'sources', items: [{ id: 'sec-sources', title: 'Sources', blocks: Object.keys(K.sources).map(i => { const s = K.sources[i]; return { html: '<div class="bk-b bk-link"><h3>' + txt(s.name) + '</h3>' + (s.note ? '<p class="small">' + txt(s.note) + '</p>' : '') + (https(s.url) ? '<p class="bk-url"><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url) + '</a></p>' : '') + '</div>' }; }) }] });

    // answer key
    const ak = [];
    answers.forEach(a => { a.qs.forEach((b, i) => { ak.push({ html: '<div class="bk-b bk-ak"><span class="bk-akh">' + (i === 0 ? '<b>' + txt(a.c.title) + ': ' + txt(a.l.title) + '</b>' : '') + '</span><p><b>' + (i + 1) + '. ' + b.ans + '</b> ' + txt(b.quiz.o[b.quiz.a]) + '</p></div>' }); }); });
    secs.push({ id: 'answers', items: [{ id: 'sec-answers', title: 'Answer key', blocks: [{ html: '<p class="bk-lead">Quick-check answers, in lesson order.</p>' }].concat(ak) }] });
    secs[1].items[0].more = Math.max(0, Math.ceil(secs.filter(x => !/^(cover|contents|truths)$/.test(x.id)).length / TOC_PER) - 1); // one contents line per section
    return secs;
  }

  // measure blocks in a hidden sheet at the real width so packing matches what is drawn
  function packer() {
    const host = document.createElement('div'); host.className = 'bk-sheet bk-measure'; host.innerHTML = '<div class="bk-body"></div>'; document.body.appendChild(host);
    const body = host.firstChild;
    const height = html => { body.innerHTML = html.replace(/§p:[^§]+§/g, '000'); return body.getBoundingClientRect().height; };
    return {
      height, done: () => host.remove(),
      pack(blocks) {
        const out = []; let cur = [], used = 0;
        blocks.forEach(b => {
          let h = height(b.html) + GAP, raw = b.html, z = 1;
          for (let k = 0; k < 4 && h - GAP > BODY_H; k++) { // taller than a sheet: shrink it to fit (zoom re-flows, so measure again)
            z *= BODY_H / (h - GAP) * 0.97; b = { ...b, html: '<div class="bk-fit" style="zoom:' + z.toFixed(3) + '">' + raw + '</div>' }; h = height(b.html) + GAP;
          }
          if (cur.length && used + h > BODY_H + GAP) { out.push(cur); cur = []; used = 0; }
          cur.push(b); used += h;
        });
        if (cur.length) out.push(cur);
        return out;
      }
    };
  }

  function pages() {
    if (cache) return cache;
    const K = window.KITA, secs = build(), pk = packer(), pgs = [], idx = {};
    const add = (id, p) => { if (id && idx[id] == null) idx[id] = pgs.length; pgs.push(p); };
    const toc = [];
    secs.forEach(s => s.items.forEach(it => {
      const first = pgs.length;
      if (it.kind === 'cover') { add(it.id, { kind: 'cover', title: '', html: '' }); return; }
      if (it.kind === 'course' || it.kind === 'index') { // title block, then one row per lesson/guide so long lists flow onto more sheets
        const c = it.course || it, rows = it.kind === 'course' ? c.lessons.map(l => ['lesson-' + l.id, l.title]) : it.list.map(l => [l[0], l[1]]);
        it.blocks = [{ html: '<div class="bk-b bk-ctitle"><span class="bk-ic big">' + window.KitaVisuals.icon(c.icon || 'check', 44) + '</span><h1>' + esc(c.title) + '</h1><p class="bk-lead">' + txt(c.blurb) + '</p></div>' }]
          .concat(rows.map(r => ({ html: '<div class="bk-b bk-row">' + ref(r[0], esc(r[1])) + '<i></i><span>§p:' + r[0] + '§</span></div>' })));
        it.noTitle = true; toc.push([it.id, it.title]);
      }
      const h1 = it.noTitle ? '' : '<h2 class="bk-h1">' + esc(it.title) + '</h2>';
      if (it.id === 'contents') it.blocks[0].html = h1 + it.blocks[0].html;
      else it.blocks[0] = { ...it.blocks[0], html: h1 + it.blocks[0].html };
      let groups = it.id === 'contents' ? [it.blocks] : pk.pack(it.blocks);
      if (it.id === 'contents') for (let k = 1; k <= it.more; k++) groups.push([{ html: '<h2 class="bk-h1">Contents (continued)</h2>§contents' + k + '§' }]);
      groups.forEach((g, n) => {
        const ans = g.filter(b => b.ans).map(b => b.ans);
        add(n === 0 ? it.id : null, { kind: it.id === 'contents' ? 'contents' : 'page', title: it.title, sub: it.sub, cont: n > 0, cover: it.noTitle && n === 0, html: g.map(b => b.html).join(''), ans });
      });
      if (!it.noTitle && !/^(contents|truths)$/.test(it.id) && !/^(lesson|guide)-/.test(it.id)) toc.push([it.id, it.title]);
    }));
    pk.done();
    // contents body, then resolve every page token
    const lastK = secs[1].items[0].more;
    const tocHtml = k => '<ul class="bk-toc big">' + toc.slice(k * TOC_PER, k === lastK ? undefined : (k + 1) * TOC_PER).map(t => '<li>' + ref(t[0], esc(t[1])) + '<i></i><span>§p:' + t[0] + '§</span></li>').join('') + '</ul>';
    const num = id => idx[id] == null ? null : idx[id] + 1;
    const fix = h => h.replace(/§contents(\d)§/g, (m, k) => tocHtml(+k))
      .replace(/<a class="bk-ref" data-pg="§p:([^§]+)§" href="[^"]*">(.*?)<\/a>/g, (m, id, t) => num(id) ? m : t)
      .replace(/§p:([^§]+)§/g, (m, id) => num(id) || '');
    pgs.forEach((p, i) => { p.n = i + 1; p.html = fix(p.html); });
    cache = pgs; pgs.index = idx;
    return pgs;
  }

  const SPINE = '<svg aria-hidden="true" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v3M8 17v3M16 8v3M16 15v3"/><rect x="6" y="7" width="4" height="10" rx="1"/><rect x="14" y="11" width="4" height="4" rx="1"/></svg>';
  function sheet(i) {
    const p = pages()[i]; if (!p) return '<div class="bk-sheet bk-blank"></div>';
    const id = 'id="pg-' + p.n + '"';
    if (p.kind === 'cover') {
      const d = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
      return '<section class="bk-sheet bk-cover" ' + id + '><span class="bk-mark">' + SPINE + '</span><h1>TradeHow</h1><p class="bk-sub">The beginner’s trading book</p><p class="bk-date">' + esc(d) + '</p><p class="bk-disc">For learning only, not financial advice. Most people who trade lose money, so never trade with money you can’t afford to lose or have borrowed.</p></section>';
    }
    const head = p.kind === 'page' && !p.cover ? '<header>' + esc(p.sub ? p.sub + ' · ' + p.title : p.title) + (p.cont ? ' (continued)' : '') + '</header>' : '<header></header>';
    const ans = p.ans && p.ans.length ? '<div class="bk-flip">Answers: ' + p.ans.join(', ') + '</div>' : '';
    return '<section class="bk-sheet" ' + id + '>' + head + '<div class="bk-body">' + p.html + '</div>' + ans + '<footer>' + p.n + '</footer></section>';
  }

  // ---------------- flipbook UI ----------------
  function render(el) {
    const pgs = pages(), N = pgs.length, V = window.KitaVisuals;
    const I = n => V.icon(n, 20);
    el.innerHTML = '<div class="bk"><div class="bk-bar"><button type="button" class="btn bk-toc-btn">' + I('book') + 'Contents</button><span class="bk-status tiny muted" role="status" aria-live="polite"></span><button type="button" class="btn btn-primary bk-dl" hidden>Download PDF</button></div>' +
      '<div class="bk-stage" tabindex="0" aria-label="Book pages. Swipe or use the arrow keys."><div class="bk-book"><div class="bk-base"></div></div></div>' +
      '<div class="bk-nav"><button type="button" class="btn bk-prev" aria-label="Previous page">&#8249;</button><span class="bk-num num"><input class="bk-pg" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="go" aria-label="Page number, type to jump" autocomplete="off"> / ' + N + '</span><button type="button" class="btn bk-next" aria-label="Next page">&#8250;</button></div></div>';
    const $ = s => el.querySelector(s), stage = $('.bk-stage'), book = $('.bk-book'), base = $('.bk-base'), pg = $('.bk-pg'), status = $('.bk-status');
    let cur = 0, wide = false, s = 1, turn = null;
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = () => wide ? 2 : 1;
    const start = i => wide ? (i === 0 ? 0 : (i % 2 ? i : i - 1)) : i; // wide: cover alone on the right, then pairs (1,2) (3,4)
    const spread = c => wide ? (c === 0 ? [null, 0] : [c, c + 1 < N ? c + 1 : null]) : [c];
    const sh = i => i == null ? '<div class="bk-blank"></div>' : sheet(i);
    const fix = root => { root.querySelectorAll('a[href^="http"]').forEach(a => { a.tabIndex = -1; }); };
    const show = () => {
      cur = start(cur); base.innerHTML = spread(cur).map(sh).join(''); fix(base);
      if (document.activeElement !== pg) pg.value = cur + 1;
      $('.bk-prev').disabled = cur <= 0; $('.bk-next').disabled = cur + step() >= N;
    };
    const size = () => {
      const w = stage.clientWidth, h = stage.clientHeight; wide = w >= 1000;
      s = Math.max(0.3, Math.min((w - 24) / (W * step()), (h - 16) / H, 1.6));
      stage.style.setProperty('--s', s); stage.style.setProperty('--sh', Math.round(H * s) + 'px'); stage.style.setProperty('--sw', Math.round(W * s) + 'px');
      if (turn) end(true); show();
    };
    // A turn lifts one leaf off the book and rotates it about the spine. Underneath, the base already shows
    // what is uncovered as it goes. Narrow: the leaf is the whole page; wide: the outer half of the spread.
    const begin = dir => {
      const tgt = Math.max(0, start(cur) + dir * step());
      if ((dir > 0 && cur + step() >= N) || (dir < 0 && cur <= 0)) return null;
      const t = { dir, tgt, p: 0 };
      let under, front, back, side;
      if (!wide) { side = 'full'; if (dir > 0) { under = [tgt]; front = cur; back = null; } else { under = [cur]; front = tgt; back = null; } }
      else {
        const [L, R] = spread(cur), [L2, R2] = spread(tgt);
        if (dir > 0) { side = 'r'; under = [L, R2]; front = R; back = L2; } else { side = 'l'; under = [L2, R]; front = L; back = R2; }
      }
      base.innerHTML = under.map(sh).join(''); fix(base);
      const leaf = document.createElement('div'); leaf.className = 'bk-leaf ' + side;
      leaf.innerHTML = '<div class="bk-face f">' + sh(front) + '<i class="bk-shade"></i></div><div class="bk-face b">' + (back == null && !wide ? '<div class="bk-sheet bk-back"></div>' : sh(back)) + '<i class="bk-shade"></i></div>';
      fix(leaf); book.append(leaf);
      // narrow "previous" brings the page back from the left, so it starts fully turned
      t.from = !wide && dir < 0 ? -180 : 0; t.to = !wide && dir < 0 ? 0 : (side === 'l' ? 180 : -180);
      t.leaf = leaf; t.shade = [...leaf.querySelectorAll('.bk-shade')];
      turn = t; set(0); return t;
    };
    const set = p => { // p: 0 = untouched, 1 = turned
      const t = turn; t.p = p; const a = t.from + (t.to - t.from) * p;
      t.leaf.style.transform = 'rotateY(' + a + 'deg)';
      const k = Math.sin(Math.abs(a) / 180 * Math.PI); t.shade.forEach(e => { e.style.opacity = (k * 0.35).toFixed(3); });
      book.style.setProperty('--lift', k.toFixed(3));
    };
    const end = done => { const t = turn; if (!t) return; turn = null; t.leaf.remove(); book.style.setProperty('--lift', 0); if (done) cur = t.tgt; show(); };
    const run = (to, ms) => { // animate the current turn's p to 0 or 1, interruptible
      const t = turn; t.goal = to; const from = t.p, d = Math.max(120, ms * Math.abs(to - from)), t0 = performance.now();
      const ease = x => 1 - Math.pow(1 - x, 3);
      t.raf && cancelAnimationFrame(t.raf);
      const tick = now => { if (turn !== t) return; const x = Math.min(1, (now - t0) / d); set(from + (to - from) * ease(x)); if (x < 1) t.raf = requestAnimationFrame(tick); else end(to === 1); };
      t.raf = requestAnimationFrame(tick);
    };
    const jump = dir => {
      if (turn) end(turn.goal === 1); // a click mid-turn settles the last one at once, where it was heading
      if (reduce()) { const tgt = start(cur) + dir * step(); if (tgt >= 0 && tgt < N) { cur = tgt; show(); } return; }
      if (begin(dir)) run(1, 560);
    };
    const goTo = i => { if (turn) end(false); cur = Math.max(0, Math.min(N - 1, i)); show(); };
    $('.bk-prev').onclick = () => jump(-1); $('.bk-next').onclick = () => jump(1);
    $('.bk-toc-btn').onclick = () => goTo(pgs.index.contents);
    // editable page number: type a page and press Enter (or leave the field) to go there
    pg.addEventListener('focus', () => pg.select());
    const commit = () => { const n = parseInt(pg.value, 10); if (n >= 1 && n <= N) goTo(n - 1); else pg.value = cur + 1; };
    pg.addEventListener('change', commit);
    pg.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commit(); pg.blur(); } else if (e.key === 'Escape') { pg.value = cur + 1; pg.blur(); } });
    const keys = e => {
      if (!el.isConnected) { document.removeEventListener('keydown', keys); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') jump(1); else if (e.key === 'ArrowLeft') jump(-1);
    };
    document.addEventListener('keydown', keys);
    el.addEventListener('click', e => { const a = e.target.closest('[data-pg]'); if (a && !moved) { e.preventDefault(); goTo(+a.dataset.pg - 1); } });
    // drag: the leaf follows the finger; release past a third (or with a flick) finishes the turn
    let dn = null, moved = false;
    stage.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (turn) end(turn.goal === 1);
      dn = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, drag: false }; moved = false;
    });
    stage.addEventListener('pointermove', e => {
      if (!dn || e.pointerId !== dn.id) return; const dx = e.clientX - dn.x0, dy = e.clientY - dn.y0;
      if (!dn.drag) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        dn.drag = true; moved = true; dn.dir = dx < 0 ? 1 : -1; try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        if (!reduce()) begin(dn.dir);
      }
      const t = performance.now(); dn.v = (e.clientX - dn.lx) / Math.max(1, t - dn.lt); dn.lx = e.clientX; dn.lt = t;
      if (turn) set(Math.max(0, Math.min(1, -dn.dir * dx / (W * s * (wide ? 2 : 1.2)))));
    });
    const up = e => {
      if (!dn || e.pointerId !== dn.id) return; const d = dn; dn = null; if (!d.drag) return;
      setTimeout(() => { moved = false; }, 0);
      const flick = -d.dir * d.v > 0.4, back = -d.dir * d.v < -0.4;
      if (reduce()) { if (flick || Math.abs(e.clientX - d.x0) > W * s * 0.25) jump(d.dir); return; }
      if (turn) run((flick || turn.p > 0.33) && !back ? 1 : 0, 560);
    };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    new ResizeObserver(() => { if (stage.clientWidth) size(); }).observe(stage);
    size();
    // download
    (async () => {
      let d = null; try { d = await window.claude?.use?.('downloads'); } catch (_) {}
      const b = $('.bk-dl');
      if (!d) { // no Claude downloads: on the self-hosted copy a plain link works; inside claude.ai links can't download, so nothing
        if (window.claude) return;
        const a = document.createElement('a'); a.className = b.className; a.href = 'TradeHow-guide.pdf'; a.download = 'TradeHow-guide.pdf'; a.textContent = b.textContent; b.replaceWith(a); return;
      }
      b.hidden = false;
      b.onclick = async () => {
        b.disabled = true; status.textContent = 'Preparing…';
        try {
          const r = await fetch('TradeHow-guide.pdf'); if (!r.ok) throw new Error('fetch');
          const buf = await r.arrayBuffer();
          await d.save({ filename: 'TradeHow-guide.pdf', data: new Uint8Array(buf) });
          status.textContent = 'Saved';
        } catch (err) { status.textContent = /cancel|abort|dismiss/i.test((err && (err.name + ' ' + err.message)) || '') ? 'Download cancelled' : 'Couldn’t download — try again'; }
        b.disabled = false;
      };
    })();
  }

  window.KitaBook = { render, pages, sheet };
})();
