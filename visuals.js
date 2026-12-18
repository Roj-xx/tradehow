(function () {
  const ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5v-17"/><path d="M9 7h7"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-1z"/><circle cx="16" cy="14" r="1"/>',
    tools: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    ask: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 10h5M9.5 13.5h3"/>',
    chart: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5a5 5 0 0 1 4.5 5.5"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5a3 3 0 0 0-5 1c0 3 5 1.5 5 4.5a3 3 0 0 1-5 1M12 6.5v11"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bank: '<path d="M3 9l9-6 9 6z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
    brain: '<path d="M12 5v15"/><path d="M12 5a3 3 0 0 0-5.5-1A3 3 0 0 0 4 8a3 3 0 0 0 .5 5A3 3 0 0 0 7 18a3 3 0 0 0 5 2"/><path d="M12 5a3 3 0 0 1 5.5-1A3 3 0 0 1 20 8a3 3 0 0 1-.5 5A3 3 0 0 1 17 18a3 3 0 0 1-5 2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    fire: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    sources: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  const icon = (name, size = 24) => '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';

  // motion helpers: transform/opacity only, every one a no-op under prefers-reduced-motion
  const calm = () => typeof matchMedia === 'undefined' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NUM = /\d[\d,]*(?:\.\d+)?/g;
  const fx = {
    calm,
    in(el) { if (!calm() && el && el.animate) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); },
    out(el, done) {
      if (calm() || !el.animate) return done();
      let f = 0; const fin = () => { if (!f) { f = 1; done(); } };
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = fin; setTimeout(fin, 300);
    },
    // tween every number in el from the ones in oldText (el's text before it was rewritten); needs the same count of numbers
    count(el, oldText) {
      if (!el) return;
      const id = el._fx = (el._fx || 0) + 1; el.removeAttribute('aria-busy');
      const nodes = [], w = document.createTreeWalker(el, 4); while (w.nextNode()) nodes.push(w.currentNode);
      const fin = nodes.map(n => n.data), a = (oldText || '').match(NUM) || [], b = fin.join('').match(NUM) || [];
      if (calm() || !b.length || a.length !== b.length || a.every((x, i) => x === b[i])) return;
      const t0 = performance.now(); el.setAttribute('aria-busy', 'true'); // keeps screen readers quiet until the final value
      const step = now => {
        if (el._fx !== id) return;
        const k = Math.min(1, (now - t0) / 280), e = 1 - Math.pow(1 - k, 3); let j = 0;
        nodes.forEach((n, i) => { n.data = k >= 1 ? fin[i] : fin[i].replace(NUM, () => { const x = j++, f = (b[x].split('.')[1] || '').length, v = parseFloat(a[x].replace(/,/g, '')) + (parseFloat(b[x].replace(/,/g, '')) - parseFloat(a[x].replace(/,/g, ''))) * e; return v.toLocaleString('en-US', { minimumFractionDigits: f, maximumFractionDigits: f, useGrouping: b[x].includes(',') }); }); });
        if (k < 1) requestAnimationFrame(step); else el.removeAttribute('aria-busy');
      };
      requestAnimationFrame(step);
    }
  };

  const P = n => '₱' + Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const PP = n => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const S = n => (n < 0 ? '−' : '+') + P(Math.abs(n));
  const sgn = n => n < 0 ? 'neg' : 'pos';
  const lb = (t, x, y, a = 'c', cls = '') => '<span class="lb a' + a + ' ' + cls + '" style="left:' + x + '%;top:' + y + '%">' + t + '</span>';
  const line = (pts, cls = '') => '<svg class="ln ' + cls + '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts.map(p => p.join(',')).join(' ') + '"/></svg>';
  const dot = (x, y, cls = '') => '<i class="dot ' + cls + '" style="left:' + x + '%;top:' + y + '%"></i>';
  const seg = (items, active) => '<div class="seg" role="group">' + items.map(([v, t]) => '<button type="button" data-seg="' + v + '" aria-pressed="' + (v === active) + '">' + t + '</button>').join('') + '</div>';
  const pane = (v, active, html) => '<div data-pane="' + v + '"' + (v === active ? '' : ' hidden') + '>' + html + '</div>';
  const slider = (id, label, min, max, step, val, extra = '') => '<div class="ctl"><label for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" ' + extra + '></div>';
  const wrap = (key, inner, attrs = '') => '<div class="viz viz-' + key + '" ' + attrs + '>' + inner + '</div>';
  const sq = (n, win) => Array.from({ length: n }, (_, i) => '<i class="sq ' + (i < win ? 'w' : 'l') + '"></i>').join('');

  // one candle: wick + body positioned as % of the min..max price range
  const cndl = (o, h, l, c, lo, hi) => {
    const y = v => ((hi - v) / (hi - lo)) * 100;
    return '<i class="wk" style="top:' + y(h) + '%;height:' + (y(l) - y(h)) + '%"></i><i class="bd" style="top:' + y(Math.max(o, c)) + '%;height:' + Math.max(1.5, Math.abs(y(o) - y(c))) + '%"></i>';
  };
  const CANDLES = [[100.2, 101.8, 99.6, 101.4], [101.4, 102.0, 100.1, 100.6], [100.6, 103.2, 100.4, 102.9], [102.9, 104.1, 101.7, 102.1], [102.1, 104.6, 101.9, 104.2], [104.2, 106.0, 103.4, 105.5], [105.5, 105.8, 103.0, 103.6], [103.6, 107.1, 103.3, 106.6]];
  const candleInfo = (i) => {
    const [o, h, l, c] = CANDLES[i], up = c >= o;
    return '<span class="pill ' + (up ? 'badge-up' : 'badge-down') + '">' + (up ? 'Up day' : 'Down day') + '</span> <b>Day ' + (i + 1) + '</b><div class="small">Opened ' + PP(o) + ', closed ' + PP(c) + '. High ' + PP(h) + ', low ' + PP(l) + '.</div>';
  };

  const smooth = pts => { // Catmull-Rom to cubic bezier path (viewBox units)
    let d = 'M' + pts[0].join(',');
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].join(',');
    }
    return d;
  };
  const noise = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  const rising = (n, amp) => Array.from({ length: n }, (_, i) => { const x = (i / (n - 1)) * 100; return [x, Math.min(94, Math.max(6, 82 - x * 0.62 + noise(i + n) * amp))]; });

  // outputs of interactive visuals: pure functions of numbers -> html
  const OUT = {
    scoreboard(v) {
      const wins = Math.round(v.win / 10), res = wins * v.rr * 100 - (10 - wins) * 100;
      return '<div class="sqs">' + sq(10, wins) + '</div><div class="small muted">' + wins + (wins === 1 ? ' win, ' : ' wins, ') + (10 - wins) + (wins === 9 ? ' loss' : ' losses') + ' · risking ' + P(100) + ' per trade</div><div class="big ' + sgn(res) + '">After 10 trades: ' + S(res) + '</div>';
    },
    onepct(v) {
      const r = (p) => v.acct * Math.pow(1 - p, 10), a = r(0.01), b = r(0.1);
      const bar = (lbl, val, cls) => '<div class="bar"><div class="small">' + lbl + '</div><div class="trk"><i class="' + cls + '" style="width:' + (val / v.acct * 100) + '%"></i></div><div class="small num"><b>' + P(Math.round(val)) + '</b> left (' + Math.round(val / v.acct * 100) + '%)</div></div>';
      return '<div class="big">1% = ' + P(v.acct * 0.01) + ' per trade</div><div class="small muted">After 10 losses in a row:</div>' + bar('Risk 1% per trade', a, 'up') + bar('Risk 10% per trade', b, 'dn');
    },
    leverage(v) {
      const x = 100 / v.lev;
      return '<div class="big">' + v.lev + '×</div><div class="trk tall"><i class="' + (v.lev > 10 ? 'dn' : 'up') + '" style="width:' + x + '%"></i></div><div class="msg">' + (v.lev === 1 ? 'Your coin would have to go to zero to wipe you out.' : 'A move of ' + (x % 1 ? x.toFixed(1) : x) + '% against you wipes out your money.') + '</div>';
    },
    loan(v) {
      const owe = v.amount * (1 + v.rate / 100 * v.months / 12), left = v.amount * (1 - Math.min(v.loss, 100) / 100), gap = owe - left;
      return '<div class="rows"><div><span class="muted">You\'ll owe</span><b class="num">' + P(Math.round(owe)) + '</b></div><div><span class="muted">You\'ll have</span><b class="num">' + P(Math.round(left)) + '</b></div><div class="gap"><span>Gap</span><b class="num">' + P(Math.round(gap)) + '</b></div></div>';
    }
  };
  const LEV = [1, 2, 5, 10, 20, 50, 100];
  const readers = {
    scoreboard: el => ({ win: +el.querySelector('[data-k=win]').value, rr: +el.querySelector('[data-k=rr]').value }),
    onepct: el => ({ acct: +el.querySelector('[data-k=acct]').value }),
    leverage: el => ({ lev: LEV[+el.querySelector('[data-k=lev]').value] || 1 }),
    loan: el => { const g = k => Math.max(0, parseFloat(el.querySelector('[data-k=' + k + ']').value) || 0); return { amount: g('amount'), rate: g('rate'), months: g('months'), loss: g('loss') }; }
  };
  const readouts = {
    scoreboard: (el, v) => { el.querySelector('[data-o=win]').textContent = v.win + '%'; el.querySelector('[data-o=rr]').textContent = '1 : ' + v.rr; },
    leverage: (el, v) => el.querySelector('[data-k=lev]').setAttribute('aria-valuetext', v.lev + 'x'),
    onepct: (el, v) => { el.querySelector('[data-o=acct]').textContent = P(v.acct); }
  };

  const R = {
    art(c) {
      const t = { blue: 'accent', green: 'up', red: 'down', orange: 'warn', gray: 'ink2' }[c.tone] || 'ink2';
      return wrap('art', '<div class="artbox" style="--tone:var(--' + t + ')">' + icon(c.icon, 88) + '<svg class="deco" viewBox="0 0 60 50" width="60" height="50" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 12v26M30 4v30M50 14v30"/></g><g fill="currentColor"><rect x="5" y="18" width="10" height="14" rx="2"/><rect x="25" y="12" width="10" height="16" rx="2"/><rect x="45" y="22" width="10" height="14" rx="2"/></g></svg></div>');
    },
    stat(c) {
      const n = String(c.n), sz = n.length <= 6 ? 'l' : n.length <= 11 ? 'm' : 's';
      return wrap('stat', '<div class="statbox"><div class="statn num ' + sz + '">' + n + '</div><i class="statln"></i></div>');
    },
    quiz(c) {
      return wrap('quiz', '<p class="qq">' + c.q + '</p><div class="opts">' + c.o.map((o, i) => '<button type="button" class="opt" data-qo="' + i + '">' + o + '</button>').join('') + '</div><div class="qres" aria-live="polite" hidden><span class="pill"></span> <span class="why">' + c.why + '</span></div>', 'data-a="' + c.a + '"');
    },
    candles() {
      const cols = CANDLES.map((d, i) => '<button type="button" class="cd ' + (d[3] >= d[0] ? 'up' : 'dn') + '" data-cd="' + i + '" aria-label="Day ' + (i + 1) + ', ' + (d[3] >= d[0] ? 'up' : 'down') + '" aria-pressed="' + (i === 5) + '">' + cndl(...d, 99, 108) + '</button>').join('');
      return wrap('candles', '<div class="plot cds">' + cols + '</div><div class="info" aria-live="polite">' + candleInfo(5) + '</div><div class="tiny muted">Sample chart · 1 candle = 1 day</div>');
    },
    anatomy() {
      const a = (t, d, y) => '<div class="ann" style="top:' + y + '%"><i></i><span><b>' + t + '</b> <span class="muted">' + d + '</span></span></div>';
      return wrap('anatomy', '<div class="anat"><div class="plot"><div class="big-c up"><i class="wk" style="top:8%;height:84%"></i><i class="bd" style="top:26%;height:44%"></i></div>' + a('High', 'highest price', 8) + a('Close', 'body top', 26) + a('Open', 'body bottom', 70) + a('Low', 'lowest price', 92) + '</div><div class="side"><div class="mini-c dn"><i class="wk" style="top:5%;height:90%"></i><i class="bd" style="top:25%;height:45%"></i></div><div class="tiny muted">On a red candle, open is at the top</div></div></div>');
    },
    trend() {
      const up = [[0, 82], [14, 56], [26, 68], [46, 36], [58, 50], [80, 16], [100, 28]];
      const dn = up.map(p => [p[0], 100 - p[1]]);
      const sw = [[0, 62], [12, 30], [26, 68], [40, 30], [54, 68], [68, 30], [82, 68], [100, 40]];
      return wrap('trend', seg([['up', 'Up'], ['down', 'Down'], ['side', 'Sideways']], 'up') +
        pane('up', 'up', '<div class="plot">' + line(up, 'up') + lb('Higher high', 80, 6, 'c', 'up') + lb('Higher low', 52, 72, 'c', 'dn') + dot(46, 36, 'up') + dot(80, 16, 'up') + dot(26, 68, 'dn') + dot(58, 50, 'dn') + '</div>') +
        pane('down', 'up', '<div class="plot">' + line(dn, 'dn') + lb('Lower high', 28, 8, 'c', 'dn') + lb('Lower low', 70, 90, 'c', 'dn') + dot(46, 64, 'dn') + dot(80, 84, 'dn') + dot(26, 32, 'up') + dot(58, 50, 'up') + '</div>') +
        pane('side', 'up', '<div class="plot"><i class="hl" style="top:30%"></i><i class="hl" style="top:68%"></i>' + line(sw, 'mid') + lb('Range: price bounces sideways', 50, 50, 'c', 'mid') + '</div>'));
    },
    sr() {
      const pts = [[0, 55], [10, 30], [20, 14], [30, 45], [40, 82], [50, 56], [60, 20], [70, 14], [80, 52], [90, 84], [100, 62]];
      return wrap('sr', '<div class="plot"><i class="band res"></i><i class="band sup"></i>' + line(pts, 'mid') + lb('Resistance: sellers step in', 3, 8, 'l', 'dn tag') + lb('Support: buyers step in', 97, 92, 'r', 'up tag') + '</div>');
    },
    timeframe() {
      const mk = (n, a) => '<div class="plot">' + line(rising(n, a), 'up') + '</div>';
      return wrap('timeframe', seg([['h', '1 hour'], ['d', '1 day'], ['w', '1 week']], 'd') + pane('h', 'd', mk(70, 38)) + pane('d', 'd', mk(30, 16)) + pane('w', 'd', mk(10, 4)) + '<div class="tiny muted">Same market, three zoom levels. Zoom out and the noise fades.</div>');
    },
    volume() {
      const d = [[100, 101, 99.5, 100.6], [100.6, 101.2, 99.8, 100.2], [100.2, 101.4, 100, 101.1], [101.1, 101.8, 100.6, 100.9], [100.9, 102.2, 100.7, 101.9], [101.9, 102.4, 101, 101.3], [101.3, 102.6, 101.1, 102.4], [102.4, 102.8, 101.6, 101.9], [101.9, 102.9, 101.5, 102.7], [102.7, 106.2, 102.5, 105.9], [105.9, 107, 105.2, 106.5], [106.5, 107.2, 105.4, 105.8]];
      const vol = [30, 24, 34, 26, 38, 28, 40, 26, 36, 100, 62, 44];
      const col = (x, i) => '<div class="vc' + (i === 9 ? ' hi' : '') + '"><div class="cdl ' + (x[3] >= x[0] ? 'up' : 'dn') + '">' + cndl(...x, 99, 107.5) + '</div><div class="vb"><i class="' + (x[3] >= x[0] ? 'up' : 'dn') + '" style="height:' + vol[i] + '%"></i></div></div>';
      return wrap('volume', '<div class="vol">' + d.map(col).join('') + lb('Breakout on high volume', 2, 4, 'l', 'up') + '</div><div class="tiny muted">Top: price candles · Bottom: volume (how much was traded)</div>');
    },
    scoreboard() {
      return wrap('scoreboard', slider('viz-sb-win', 'Win rate: <b data-o="win">40%</b>', 10, 90, 10, 40, 'data-k="win"') + slider('viz-sb-rr', 'Risk : reward <b data-o="rr">1 : 2</b>', 0.5, 4, 0.5, 2, 'data-k="rr"') + '<div class="out">' + OUT.scoreboard({ win: 40, rr: 2 }) + '</div>');
    },
    twotraders() {
      const row = (n, wins, loses, w, l, tot) => '<div class="tr"><div><b>' + n + '</b> <span class="small muted nw">' + wins + ' wins of ' + S(w) + '</span> <span class="small muted nw">' + loses + ' loss' + (loses > 1 ? 'es' : '') + ' of ' + S(l) + '</span></div><div class="sqs">' + sq(10, wins) + '</div><div class="big ' + sgn(tot) + '">' + S(tot) + '</div></div>';
      return wrap('twotraders', row('Trader A', 4, 6, 300, -100, 600) + row('Trader B', 9, 1, 50, -600, -150) + '<div class="tiny muted">Winning more often is not the same as making money.</div>');
    },
    onepct() {
      return wrap('onepct', slider('viz-op-acct', 'Your account: <b data-o="acct">' + P(5000) + '</b>', 1000, 50000, 500, 5000, 'data-k="acct"') + '<div class="out">' + OUT.onepct({ acct: 5000 }) + '</div>');
    },
    recovery() {
      const rows = [10, 25, 50, 75, 90].map(l => { const need = Math.round(l / (100 - l) * 100); return '<div class="rr"><b class="small">−' + l + '%</b><div class="bars"><i class="dn" style="width:' + l / 9 + '%"></i><i class="up" style="width:' + need / 9 + '%"></i></div><b class="small up num">+' + need + '%</b></div>'; }).join('');
      return wrap('recovery', rows + '<div class="tiny muted"><span class="key dn"></span> loss <span class="key up"></span> gain needed to get back to even</div>');
    },
    leverage() {
      return wrap('leverage', slider('viz-lev', 'Leverage', 0, 6, 1, 0, 'data-k="lev" aria-valuetext="1x"') + '<div class="out">' + OUT.leverage({ lev: 1 }) + '</div>');
    },
    spread() {
      return wrap('spread', '<div class="lad"><div class="rowp buy"><span>Buy at</span><b class="num">' + PP(102.5) + '</b></div><div class="gapb"><b>Spread ' + PP(1) + '</b><span class="small"> — you start ₱1 behind</span></div><div class="rowp sell"><span>Sell at</span><b class="num">' + PP(101.5) + '</b></div></div><div class="tiny muted">Buy and sell prices differ slightly. That gap is a cost you pay on every trade.</div>');
    },
    pair() {
      const box = (c, r) => '<div class="cur"><b>' + c + '</b><span class="tiny muted">' + r + '</span></div>';
      const price = (p, cls, note) => '<div class="pp"><div class="big num">1 EUR = ' + p + ' USD</div><div class="small ' + cls + '">' + note + '</div></div>';
      return wrap('pair', '<div class="pairrow">' + box('EUR', 'Base') + '<span class="arr" aria-hidden="true">→</span>' + box('USD', 'Quote') + '</div>' +
        pane('base', 'base', price('1.0800', 'muted', 'Pick a move below')) + pane('up', 'base', price('1.0850', 'up', 'Price up: you need more USD to buy 1 EUR')) + pane('down', 'base', price('1.0750', 'dn', 'Price down: you need fewer USD to buy 1 EUR')) +
        '<div class="seg" role="group"><button type="button" data-seg="up" aria-pressed="false">Euro gets stronger</button><button type="button" data-seg="down" aria-pressed="false">Euro gets weaker</button></div>');
    },
    sessions() {
      const seg = (s, e, cls, t) => '<i class="blk ' + cls + '" style="left:' + s / 24 * 100 + '%;width:' + (e - s) / 24 * 100 + '%">' + (t ? '<span>' + t + '</span>' : '') + '</i>';
      const row = (name, parts) => '<div class="srow"><div class="trk24">' + parts + '</div></div>';
      const ticks = [[0, '12am'], [6, '6am'], [12, '12pm'], [18, '6pm'], [24, '12am']].map(([h, t]) => '<span style="left:' + h / 24 * 100 + '%">' + t + '</span>').join('');
      return wrap('sessions', '<div class="sess"><div class="ovl"><i style="left:0;width:' + 100 / 24 + '%"></i><i style="left:' + 21 / 24 * 100 + '%;width:' + 300 / 24 + '%"></i></div>' +
        row('Sydney', seg(6, 15, 'a', 'Sydney')) + row('Tokyo', seg(8, 17, 'b', 'Tokyo')) + row('London', seg(16, 24, 'c', 'London') + seg(0, 1, 'c')) + row('New York', seg(21, 24, 'd') + seg(0, 6, 'd', 'New York')) +
        '<div class="axis">' + ticks + '</div>' + lb('Busiest', 87.5, -1, 'c', 'busy') + '</div><div class="tiny muted">Philippine time. Approximate; shifts 1 hour when the US and Europe change clocks.</div>');
    },
    emotions() {
      const pts = [[0, 66], [12, 56], [25, 42], [40, 28], [52, 50], [60, 58], [75, 78], [88, 62], [100, 48]];
      const mark = [[12, 56], [25, 42], [40, 28], [60, 58], [75, 78], [88, 62]];
      return wrap('emotions', '<div class="plot"><svg class="ln mid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + smooth(pts) + '"/></svg>' + mark.map(p => dot(p[0], p[1], 'mid')).join('') +
        lb('Hope', 12, 70, 'c') + lb('Excitement', 22, 34, 'r') + lb('<b>Greed</b><br>I can\'t miss this', 40, 11, 'c') + lb('Denial', 63, 46, 'l') + lb('<b>Panic</b><br>Sell everything', 75, 91, 'c') + lb('Hope again', 99, 34, 'r') + '</div>');
    },
    loan() {
      const f = (k, l, v) => '<div class="ctl"><label for="viz-loan-' + k + '">' + l + '</label><input type="number" inputmode="decimal" min="0" id="viz-loan-' + k + '" data-k="' + k + '" value="' + v + '"></div>';
      return wrap('loan', '<div class="grid2">' + f('amount', 'Borrowed (₱)', 50000) + f('rate', 'Interest per year (%)', 20) + f('months', 'Months', 12) + f('loss', '% lost while learning', 50) + '</div><div class="out">' + OUT.loan({ amount: 50000, rate: 20, months: 12, loss: 50 }) + '</div><div class="tiny muted">Most beginners lose money at first. Never trade money you borrowed.</div>');
    }
  };

  const keyOf = el => (el.className.match(/viz-(\w+)/) || [])[1];
  function mount(root) {
    if (!root || root.dataset.kvMounted) return;
    root.dataset.kvMounted = '1';
    root.addEventListener('click', e => {
      const viz = e.target.closest('.viz'); if (!viz) return;
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.seg) {
        viz.querySelectorAll('[data-seg]').forEach(x => x.setAttribute('aria-pressed', x === b));
        viz.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.seg; });
      } else if (b.dataset.cd !== undefined) {
        viz.querySelectorAll('[data-cd]').forEach(x => x.setAttribute('aria-pressed', x === b));
        const inf = viz.querySelector('.info'); inf.innerHTML = candleInfo(+b.dataset.cd); fx.in(inf);
      } else if (b.dataset.qo !== undefined) {
        const ok = +b.dataset.qo === +viz.dataset.a;
        viz.querySelectorAll('[data-qo]').forEach(x => x.classList.remove('right', 'wrong'));
        void b.offsetWidth; b.classList.add(ok ? 'right' : 'wrong'); // reflow so a repeat tap replays the pop or shake
        const r = viz.querySelector('.qres'), p = r.querySelector('.pill');
        r.hidden = false; p.textContent = ok ? 'Correct' : 'Not quite'; p.className = 'pill ' + (ok ? 'badge-up' : 'badge-down');
      }
    });
    root.addEventListener('input', e => {
      const viz = e.target.closest('.viz'); if (!viz || !e.target.dataset.k) return;
      const k = keyOf(viz), v = readers[k](viz);
      if (readouts[k]) readouts[k](viz, v);
      const out = viz.querySelector('.out'), old = out.textContent; out.innerHTML = OUT[k](v); fx.count(out, old);
    });
  }

  window.KitaVisuals = {
    ICONS, icon, mount, fx,
    render: card => (card && R[card.v]) ? R[card.v](card) : '<div class="viz viz-unknown"><div class="artbox" style="--tone:var(--ink2)">' + icon('chart', 64) + '</div></div>'
  };
})();
