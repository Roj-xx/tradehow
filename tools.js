(function () {
  const r8 = x => Math.round(x * 1e8) / 1e8;
  const pos = (...a) => a.every(v => Number.isFinite(v) && v > 0);
  const calc = {
    positionSize({ account, riskPct, entry, stop }) {
      if (!pos(account, riskPct, entry, stop) || stop >= entry) return null;
      const riskAmt = account * riskPct / 100, units = riskAmt / (entry - stop), value = units * entry;
      return { riskAmt: r8(riskAmt), units: r8(units), value: r8(value), pctOfAccount: r8(value / account * 100) };
    },
    expectancy({ winRate, avgWin, avgLoss, trades }) {
      const wins = Math.round(winRate * trades), perTrade = r8(winRate * avgWin - (1 - winRate) * avgLoss);
      return { perTrade, total: r8(perTrade * trades), wins, losses: trades - wins };
    },
    loan({ amount, ratePct, months, lossPct }) {
      const owe = r8(amount * (1 + ratePct / 100 * months / 12)), left = r8(amount * (1 - lossPct / 100));
      return { owe, interest: r8(owe - amount), left, gap: r8(owe - left) };
    }
  };
  const day = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  function stats(trades) {
    const n = trades.length, w = trades.filter(t => t.pl > 0), l = trades.filter(t => t.pl < 0);
    const sum = a => a.reduce((s, t) => s + t.pl, 0), avg = (a, f) => a.length ? f / a.length : 0;
    const dates = trades.map(t => t.date).sort(), total = sum(trades);
    return {
      count: n, wins: w.length, losses: l.length, winRate: n ? w.length / n : 0,
      avgWin: avg(w, sum(w)), avgLoss: avg(l, -sum(l)), expectancy: avg(trades, total),
      avgR: avg(trades, trades.reduce((s, t) => s + t.pl / t.risk, 0)), total,
      followedRate: n ? trades.filter(t => t.followed).length / n : 0,
      firstDate: n ? dates[0] : null, lastDate: n ? dates[n - 1] : null,
      spanDays: n ? Math.round((day(dates[n - 1]) - day(dates[0])) / 864e5) : 0
    };
  }

  // ---- UI ----
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const peso = n => (n < 0 ? '-' : '') + '\u20B1' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const sgn = n => n > 0 ? 'var(--up)' : n < 0 ? 'var(--downBadge)' : 'var(--ink2)';
  const icon = (n, s) => window.KitaVisuals ? window.KitaVisuals.icon(n, s) : '';
  const list = [
    { id: 'risk', title: 'Risk calculator', blurb: 'How many units can you buy and still risk only a small slice?', icon: 'shield' },
    { id: 'scoreboard', title: 'Win rate vs payoff', blurb: 'See why winning less than half the time can still pay.', icon: 'scale' },
    { id: 'journal', title: 'Trade journal', blurb: 'Write down each trade and see your real numbers.', icon: 'book' },
    { id: 'loan', title: 'Loan reality check', blurb: 'What borrowed money costs when a trade goes wrong.', icon: 'alert' }
  ];
  // shortcut: stand-in store lives only in memory; the real KitaStore (app.js) wins once loaded.
  const mem = { mode: 'memory', trades: [], subs: [], ready: Promise.resolve(),
    addTrade(t) { this.trades.push(t); this.subs.forEach(f => f()); return Promise.resolve(); },
    removeTrade(id) { this.trades = this.trades.filter(t => t.id !== id); this.subs.forEach(f => f()); return Promise.resolve(); },
    subscribe(f) { this.subs.push(f); return () => { this.subs = this.subs.filter(x => x !== f); }; } };
  const store = () => window.KitaStore || mem;
  const field = (tool, id, label, val, extra) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><input id="tool-' + tool + '-' + id + '" value="' + esc(val) + '" ' + (extra || '') + ' inputmode="decimal"></div>';
  const num = (el, id, tool) => { const v = el.querySelector('#tool-' + tool + '-' + id).value.replace(/[,\u20B1\s]/g, ''); return v === '' ? NaN : Number(v); };
  const fx = () => window.KitaVisuals.fx;
  const live = (el, fn) => { const o = el.querySelector('.tool-out'); let q = 0, run = () => { q = 0; const old = o.textContent; fn(); fx().count(o, old); }; el.addEventListener('input', () => { if (!q) q = requestAnimationFrame(run); }, { signal: el._tAb.signal }); fn(); }; // one recompute per frame
  const shell = (el, title, body, out) => { el.innerHTML = '<div class="stack"><div class="card stack">' + body + '</div><div class="card stack tool-out" aria-live="polite">' + out + '</div></div>'; return el.querySelector('.tool-out'); };
  const big = (t, c) => '<p class="tool-big num"' + (c ? ' style="color:' + c + '"' : '') + '>' + t + '</p>';

  const tools = {
    risk(el) {
      const out = shell(el, 'Risk calculator', field('risk', 'account', 'Your money (\u20B1)', 5000) + field('risk', 'pct', 'Risk per trade (%)', 1) + field('risk', 'entry', 'Entry price (\u20B1)', 100) + field('risk', 'stop', 'Stop-loss price (\u20B1)', 95), '');
      live(el, () => {
        const g = i => num(el, i, 'risk'), p = calc.positionSize({ account: g('account'), riskPct: g('pct'), entry: g('entry'), stop: g('stop') });
        out.innerHTML = !p ? '<p class="muted">Fill in every box with a number above zero. The stop-loss must be lower than your entry price.</p>'
          : big('Risk ' + peso(p.riskAmt)) + big('Buy ' + p.units.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' units') +
            '<p class="muted">Worth ' + peso(p.value) + ' (' + Math.round(p.pctOfAccount * 100) / 100 + '% of your money)</p>' +
            (g('pct') > 2 ? '<p class="tool-warn">Above 2% is aggressive for a beginner.</p>' : '');
      });
    },
    scoreboard(el) {
      const out = shell(el, 'Win rate vs payoff', field('scoreboard', 'win', 'Win rate (%)', 40) + field('scoreboard', 'avgwin', 'Average win (\u20B1)', 200) + field('scoreboard', 'avgloss', 'Average loss (\u20B1)', 100) + field('scoreboard', 'n', 'Number of trades', 100), '');
      live(el, () => {
        const g = i => num(el, i, 'scoreboard'), wr = g('win') / 100;
        if (!(wr >= 0 && wr <= 1) || !(g('avgwin') >= 0) || !(g('avgloss') >= 0) || !(g('n') > 0)) { out.innerHTML = '<p class="muted">Enter a win rate from 0 to 100 and amounts of zero or more.</p>'; return; }
        const e = calc.expectancy({ winRate: wr, avgWin: g('avgwin'), avgLoss: g('avgloss'), trades: g('n') });
        out.innerHTML = big('Per trade ' + peso(e.perTrade), sgn(e.perTrade)) + big('Over ' + g('n') + ' trades ' + peso(e.total), sgn(e.total)) +
          '<p class="muted">' + e.wins + ' wins, ' + e.losses + ' losses. ' + (e.perTrade > 0 && wr < 0.5 ? 'You can win less than half your trades and still come out ahead.' : e.perTrade > 0 ? 'Your wins more than cover your losses.' : 'On these numbers you lose money over time.') + '</p>';
      });
    },
    loan(el) {
      const out = shell(el, 'Loan reality check', field('loan', 'amount', 'Amount borrowed (\u20B1)', 50000) + field('loan', 'rate', 'Interest per year (%)', 20) + field('loan', 'months', 'Months to repay', 12) + field('loan', 'loss', 'Your trading loss (%)', 50), '');
      live(el, () => {
        const g = i => num(el, i, 'loan'), a = g('amount'), ok = a > 0 && g('rate') >= 0 && g('months') > 0 && g('loss') >= 0 && g('loss') <= 100;
        if (!ok) { out.innerHTML = '<p class="muted">Fill in every box. Loss must be between 0 and 100.</p>'; return; }
        const c = calc.loan({ amount: a, ratePct: g('rate'), months: g('months'), lossPct: g('loss') });
        out.innerHTML = big('You owe ' + peso(c.owe)) + big('You\u2019ll have ' + peso(c.left) + ' left', 'var(--ink)') + big('Short by ' + peso(c.gap), 'var(--down)') +
          '<p class="muted">You borrow ' + peso(a) + ', pay ' + peso(c.interest) + ' interest, and lose ' + g('loss') + '%. You owe ' + peso(c.owe) + ' with only ' + peso(c.left) + ' left, so you must find ' + peso(c.gap) + ' elsewhere. Never trade borrowed money.</p>';
      });
    },
    journal(el) {
      const S = store(), d = new Date(), today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      let mode = 'practice';
      el.innerHTML = '<div class="stack"><form class="card stack" id="tool-journal-form" novalidate>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-date">Date</label><input id="tool-journal-date" type="date" value="' + today + '"></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-market">Market</label><input id="tool-journal-market" placeholder="Crypto, forex, stocks" maxlength="40"></div>' +
        '<div class="seg" role="group" aria-label="Practice or real"><button type="button" data-mode="practice" aria-pressed="true">Practice</button><button type="button" data-mode="real" aria-pressed="false">Real</button></div>' +
        field('journal', 'pl', 'Result (\u20B1, negative if you lost)', '', 'inputmode="text"') + field('journal', 'risk', 'Amount you risked (\u20B1)', '') +
        '<div class="row tool-chk"><input type="checkbox" id="tool-journal-followed" checked><label for="tool-journal-followed">I followed my rules</label></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-note">Note</label><textarea id="tool-journal-note" rows="2" maxlength="300"></textarea></div>' +
        '<p class="tool-warn" id="tool-journal-err" hidden></p><button class="btn btn-primary btn-block" type="submit">Add trade</button><p class="small muted" id="tool-journal-ok" role="status"></p><p class="tiny muted" id="tool-journal-where"></p></form>' +
        '<div class="card stack" id="tool-journal-stats"></div><div class="card stack" id="tool-journal-list"></div></div>';
      const $ = id => el.querySelector('#tool-journal-' + id);
      el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; el.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const pl = num(el, 'pl', 'journal'), risk = num(el, 'risk', 'journal'), err = $('err');
        if (!Number.isFinite(pl) || !(risk > 0) || !$('date').value) { err.textContent = 'Add a date, your result, and an amount risked above zero.'; err.hidden = false; return; }
        err.hidden = true;
        const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2);
        $('ok').textContent = '';
        try { await store().addTrade({ id, date: $('date').value, market: $('market').value.trim(), mode, pl, risk, followed: $('followed').checked, note: $('note').value.trim(), createdAt: Date.now() }); } catch (x) { return; } // failed: keep the fields so the owner can tap Add again
        ['pl', 'risk', 'note'].forEach(k => { $(k).value = ''; $(k).dispatchEvent(new Event('input', { bubbles: true })); });
        $('ok').textContent = 'Added'; fx().in($('ok'));
      });
      const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
      const seen = new Set(); let first = true;
      const draw = () => {
        const s = store(), tr = s.trades, where = { account: 'Saved to your Claude account, on all your devices', device: 'Saved on this device only' }[s.mode] || "Not saved \u2014 this view can't store data";
        $('where').textContent = where;
        const box = $('stats'), oldStats = box.textContent; box.replaceChildren(mk('h2', '', 'Your numbers'));
        for (const m of ['practice', 'real']) {
          const t = stats(tr.filter(x => x.mode === m)), row = mk('div', 'stack');
          row.style.gap = '4px'; row.append(mk('h3', '', m === 'practice' ? 'Practice' : 'Real'));
          row.append(mk('p', 'small muted num', t.count ? t.count + (t.count === 1 ? ' trade' : ' trades') + ' \u00B7 win rate ' + Math.round(t.winRate * 100) + '% \u00B7 avg win ' + peso(t.avgWin) + ' \u00B7 avg loss ' + peso(t.avgLoss) : 'No trades yet.'));
          if (t.count) { const p = mk('p', 'small num', 'Average per trade ' + peso(t.expectancy) + ' \u00B7 rules followed ' + Math.round(t.followedRate * 100) + '%'); p.style.color = sgn(t.expectancy); row.append(p); }
          box.append(row);
        }
        fx().count(box, oldStats);
        const L = $('list'); L.replaceChildren(mk('h2', '', 'Your trades'));
        if (!tr.length) L.append(mk('p', 'muted', 'Nothing here yet. Add your first trade above.'));
        [...tr].sort((a, b) => (b.date.localeCompare(a.date)) || (b.createdAt - a.createdAt)).forEach(t => {
          const row = mk('div', 'row tool-trade'), info = mk('div', 'stack'), del = mk('button', 'btn', 'Delete');
          info.style.cssText = 'gap:2px;flex:1';
          const head = mk('p', 'num', t.date + ' \u00B7 ' + (t.market || 'No market') + ' \u00B7 ' + (t.mode === 'real' ? 'Real' : 'Practice')), res = mk('p', 'num', peso(t.pl));
          res.style.color = sgn(t.pl); res.style.fontWeight = 600;
          info.append(head, res, mk('p', 'small muted', (t.followed ? 'Followed rules' : 'Broke rules') + (t.note ? ' \u00B7 ' + t.note : '')));
          del.setAttribute('aria-label', 'Delete trade from ' + t.date); del.addEventListener('click', () => {
            if (del._arm) { clearTimeout(del._arm); if (!del._gone) { del._gone = 1; fx().out(row, () => s.removeTrade(t.id).catch(() => {})); } return; }
            del.textContent = 'Tap again to delete'; del._arm = setTimeout(() => { del._arm = null; del.textContent = 'Delete'; }, 3000);
          });
          row.append(info, del); L.append(row);
          if (!first && !seen.has(t.id)) fx().in(row);
          seen.add(t.id);
        });
        first = false;
      };
      draw();
      const un = S.subscribe(draw);
      // shortcut: unsubscribes only when the element is re-rendered with a fresh journal; fine for a single-page app.
      if (el._tUn) el._tUn(); el._tUn = un;
    }
  };

  function cleanup(el) { if (el._tUn) { el._tUn(); el._tUn = null; } if (el._tAb) { el._tAb.abort(); el._tAb = null; } }
  function render(id, el) { cleanup(el); el._tAb = new AbortController(); (tools[id] || (() => { el.textContent = 'Unknown tool.'; }))(el); }

  const PROMPT = "You are a patient tutor for an absolute beginner in the Philippines who is learning trading. Answer in plain words in under 120 words. Use pesos in examples. Never recommend buying any specific coin or stock. Mention the risk when relevant. If the question needs current facts (licenses, prices, news), say so and suggest checking the BSP and SEC websites.\n\nQuestion: ";
  const history = [];
  function renderAsk(el) {
    cleanup(el);
    const chips = ["What's a pip?", 'What does bullish mean?', 'Is GCrypto safe for beginners?', 'How do I set a stop-loss?'];
    el.innerHTML = '<div class="stack"><div class="card stack"><label for="ask-q">Type your question</label><textarea id="ask-q" rows="3" maxlength="500"></textarea>' +
      '<div class="row">' + chips.map(c => '<button type="button" class="btn tool-chip" data-q="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<button type="button" class="btn btn-primary btn-block" id="ask-go">Ask</button><p class="tiny muted">Answers come from Claude and can be wrong. Double-check anything about money.</p></div>' +
      '<div class="card stack" id="ask-out" aria-live="polite" hidden></div><div class="stack" id="ask-hist"></div></div>';
    const q = el.querySelector('#ask-q'), go = el.querySelector('#ask-go'), out = el.querySelector('#ask-out'), hist = el.querySelector('#ask-hist');
    const drawHist = () => { hist.replaceChildren(); history.slice(cur ? 1 : 0).forEach(h => { const c = document.createElement('div'), a = document.createElement('p'), b = document.createElement('p'); c.className = 'card stack'; a.textContent = h.q; a.style.fontWeight = '600'; b.textContent = h.a; c.append(a, b); hist.append(c); }); };
    let cur = false; // the newest answer is already in the answer box, so keep it out of the list
    drawHist();
    el.querySelectorAll('.tool-chip').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; q.focus(); }));
    go.addEventListener('click', async () => {
      const question = q.value.trim(); if (!question) return;
      go.disabled = true; out.hidden = false; out.textContent = 'Thinking\u2026';
      try {
        const sample = await window.claude?.use?.('sample');
        if (!sample) { out.textContent = "Ask isn't available in this view."; return; }
        let ans = '';
        const res = await sample([{ role: 'user', content: PROMPT + question }], { onText: ({ text }) => { ans = text; out.textContent = text; } });
        ans = (res && res.text) || ans;
        out.textContent = ans ? ans + (res && res.truncated ? ' (answer was cut short)' : '') : 'No answer \u2014 try again.';
        if (ans) { history.unshift({ q: question, a: ans }); history.length = Math.min(history.length, 5); cur = true; drawHist(); }
      } catch (e) {
        const k = e && (e.code || e.message || e);
        out.textContent = k === 'not_granted' ? 'Ask needs permission \u2014 try again and allow it.' : k === 'rate_limited' ? 'Too many questions right now \u2014 try again in a minute.' : 'Something went wrong \u2014 try again.';
      } finally { go.disabled = false; }
    });
  }

  window.KitaTools = { list, render, renderAsk, calc, stats, cleanup };
})();
