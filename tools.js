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

  // Quote every cell; a leading = + - @ in free text is defused so Excel won't run it as a formula.
  const csvCell = (v, text) => { let c = String(v == null ? '' : v); if (text && /^[=+\-@\t\r]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; };
  const tradesCsv = tr => ['date,market,mode,result_php,risk_php,followed_rules,note'].concat([...tr].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).map(t =>
    [csvCell(t.date, 1), csvCell(t.market, 1), csvCell(t.mode), csvCell(t.pl), csvCell(t.risk), csvCell(t.followed ? 'yes' : 'no'), csvCell(t.note, 1)].join(','))).join('\r\n') + '\r\n';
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
      el.innerHTML = '<div class="stack"><div class="card stack" id="tool-journal-nudge" hidden><p><strong>3 losses in a row.</strong> Take a break today \u2014 losing streaks are when rules get broken.</p><a class="btn" href="#guide-losing-streak">Read: after a losing streak</a></div><form class="card stack" id="tool-journal-form" novalidate>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-date">Date</label><input id="tool-journal-date" type="date" value="' + today + '"></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-market">Market</label><input id="tool-journal-market" placeholder="Crypto, forex, stocks" maxlength="40"></div>' +
        '<div class="seg" role="group" aria-label="Practice or real"><button type="button" data-mode="practice" aria-pressed="true">Practice</button><button type="button" data-mode="real" aria-pressed="false">Real</button></div>' +
        field('journal', 'pl', 'Result (\u20B1, negative if you lost)', '', 'inputmode="text"') + field('journal', 'risk', 'Amount you risked (\u20B1)', '') +
        '<div class="row tool-chk"><input type="checkbox" id="tool-journal-followed" checked><label for="tool-journal-followed">I followed my rules</label></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-note">Note</label><textarea id="tool-journal-note" rows="2" maxlength="300"></textarea></div>' +
        '<p class="tool-warn" id="tool-journal-err" hidden></p><button class="btn btn-primary btn-block" type="submit">Add trade</button><p class="small muted" id="tool-journal-ok" role="status"></p><p class="tiny muted" id="tool-journal-where"></p></form>' +
        '<div class="card stack" id="tool-journal-stats"></div><div class="card stack" id="tool-journal-list"><div class="row"><button type="button" class="btn" id="tool-journal-csv" hidden>Export CSV</button><span class="small muted" id="tool-journal-csvst" role="status"></span></div></div></div>';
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
      const csvRow = $('csv').parentNode, csvSt = $('csvst');
      (async () => {
        let dl = null; try { dl = await window.claude?.use?.('downloads'); } catch (_) {}
        if (!dl) { csvRow.style.display = 'none'; return; }
        const b = $('csv'); b.hidden = false;
        b.onclick = async () => {
          b.disabled = true; csvSt.textContent = 'Preparing\u2026';
          try {
            if (!store().trades.length) { csvSt.textContent = 'No trades to export yet'; b.disabled = false; return; }
            await dl.save({ filename: 'tradehow-journal-' + today + '.csv', data: new TextEncoder().encode(tradesCsv(store().trades)) });
            csvSt.textContent = 'Saved';
          } catch (err) { csvSt.textContent = /cancel|abort|dismiss/i.test((err && (err.name + ' ' + err.message)) || '') ? 'Export cancelled' : 'Couldn\u2019t export \u2014 try again'; }
          b.disabled = false;
        };
      })();
      const draw = () => {
        const s = store(), tr = s.trades, where = { account: 'Saved to your Claude account, on all your devices', device: 'Saved on this device only' }[s.mode] || "Not saved \u2014 this view can't store data";
        $('where').textContent = where;
        const lastThree = [...tr].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).slice(-3);
        $('nudge').hidden = !(lastThree.length === 3 && lastThree.every(x => x.pl < 0));
        const box = $('stats'), oldStats = box.textContent; box.replaceChildren(mk('h2', '', 'Your numbers'));
        for (const m of ['practice', 'real']) {
          const t = stats(tr.filter(x => x.mode === m)), row = mk('div', 'stack');
          row.style.gap = '4px'; row.append(mk('h3', '', m === 'practice' ? 'Practice' : 'Real'));
          row.append(mk('p', 'small muted num', t.count ? t.count + (t.count === 1 ? ' trade' : ' trades') + ' \u00B7 win rate ' + Math.round(t.winRate * 100) + '% \u00B7 avg win ' + peso(t.avgWin) + ' \u00B7 avg loss ' + peso(t.avgLoss) : 'No trades yet.'));
          if (t.count) { const p = mk('p', 'small num', 'Average per trade ' + peso(t.expectancy) + ' \u00B7 rules followed ' + Math.round(t.followedRate * 100) + '%'); p.style.color = sgn(t.expectancy); row.append(p); }
          box.append(row);
        }
        fx().count(box, oldStats);
        const L = $('list'); L.replaceChildren(mk('h2', '', 'Your trades'), csvRow);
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

  // ---- AI tools (Claude `sample` capability) ----
  const BASE = "You are a patient tutor for an absolute beginner in the Philippines who is learning trading and has no income. Use plain words and short sentences. Use pesos (\u20B1) in examples. Never tell them to buy or sell a specific asset and never predict prices. Mention risk. If current facts are needed (licenses, prices, news), say to check the BSP and SEC websites. You teach; you do not give financial advice.\n\n";
  const NOTE = '<p class="tiny muted">AI can be wrong. It teaches; it doesn\u2019t give financial advice.</p>';
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const area = (tool, id, label, val, rows) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><textarea id="tool-' + tool + '-' + id + '" rows="' + (rows || 3) + '" maxlength="600">' + esc(val || '') + '</textarea></div>';
  const txt = (tool, id, label, val) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><input id="tool-' + tool + '-' + id + '" value="' + esc(val || '') + '" maxlength="120"></div>';
  const pick = (tool, id, label, opts) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><select id="tool-' + tool + '-' + id + '">' + opts.map(o => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join('') + '</select></div>';
  const errText = e => { const k = e && (e.code || e.message || e); return k === 'not_granted' ? 'AI needs permission \u2014 try again and allow it.' : k === 'rate_limited' ? 'Too many requests right now \u2014 try again in a minute.' : 'Something went wrong \u2014 try again.'; };
  const paras = (node, text) => { node.replaceChildren(); String(text || '').split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(s => node.append(mk('p', null, s))); };
  const saved = () => { try { return localStorage.getItem('kita.plan') || ''; } catch (e) { return ''; } };
  const aiShell = (el, tool, body, btnText) => {
    el.innerHTML = '<div class="stack"><div class="card stack">' + body + '<button type="button" class="btn btn-primary btn-block" id="tool-' + tool + '-go">' + btnText + '</button>' + NOTE + '</div><div class="card stack" id="tool-' + tool + '-out" aria-live="polite" hidden></div></div>';
    const go = el.querySelector('#tool-' + tool + '-go'), out = el.querySelector('#tool-' + tool + '-out');
    if (!(window.claude && window.claude.use)) { go.hidden = true; out.hidden = false; out.textContent = "AI isn't available in this view."; }
    return { go, out };
  };
  // One click = one call: no retry. fn(sample, signal, out) fills `out`; errors become a friendly line.
  const runAI = (el, go, out, fn) => go.addEventListener('click', async () => {
    go.disabled = true; out.hidden = false; out.textContent = 'Thinking\u2026';
    if (el._tCall) el._tCall.abort(); const ab = el._tCall = new AbortController();
    try {
      const sample = await window.claude?.use?.('sample');
      if (!sample) { out.textContent = "AI isn't available in this view."; return; }
      await fn(sample, ab.signal);
    } catch (e) { if (!ab.signal.aborted) out.textContent = errText(e); }
    finally { go.disabled = false; }
  });
  const ask1 = async (sample, signal, out, prompt, extra) => {
    let t = ''; const res = await sample(prompt, Object.assign({ signal, onText: ({ text }) => { t = text; paras(out, text); } }, extra));
    t = (res && res.text) || t; if (!t) { out.textContent = 'No answer \u2014 try again.'; return ''; }
    paras(out, t + (res && res.truncated ? ' (cut short)' : '')); return t;
  };
  const f$ = (el, tool, id) => el.querySelector('#tool-' + tool + '-' + id);
  const clip = (s, n) => String(s || '').slice(0, n);

  Object.assign(tools, {
    coach(el) {
      const { go, out } = aiShell(el, 'coach', '<p>Claude reads your journal and points out habits. It only sees your trades: date, market, result, risk, rules and a short note.</p>', 'Review my trades');
      runAI(el, go, out, async (sample, signal) => {
        const tr = [...store().trades].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt - a.createdAt));
        if (tr.length < 5) { out.textContent = 'Add at least 5 trades to your journal first. With fewer, there is nothing real to see yet.'; return; }
        const st = m => { const s = stats(tr.filter(x => x.mode === m)); return { trades: s.count, winRatePct: Math.round(s.winRate * 100), avgWin: Math.round(s.avgWin), avgLoss: Math.round(s.avgLoss), avgPerTrade: Math.round(s.expectancy), avgR: Math.round(s.avgR * 100) / 100, rulesFollowedPct: Math.round(s.followedRate * 100) }; };
        const last = tr.slice(0, 30).map(t => ({ date: t.date, market: clip(t.market, 40), mode: t.mode, pl: t.pl, risk: t.risk, followed: !!t.followed, note: clip(t.note, 120) }));
        await ask1(sample, signal, out, BASE + 'Here is the student\'s trade journal (amounts in pesos). Practice stats: ' + JSON.stringify(st('practice')) + '. Real stats: ' + JSON.stringify(st('real')) + '. Last trades, newest first: ' + JSON.stringify(last) + '\n\nGive: 1) three patterns you see (for example breaking rules after losses, risk too big, R multiple), 2) three concrete habits to try next week, 3) one encouraging line. Under 180 words. Plain text, short lines.');
      });
    },
    plan(el) {
      const sv = saved();
      const { go, out } = aiShell(el, 'plan',
        txt('plan', 'market', 'Market you will practice', '') + field('plan', 'risk', 'Max risk per trade (%)', 1) + field('plan', 'trades', 'Max trades per day', 2) +
        txt('plan', 'stop', 'When you stop for the day or week', 'After 2 losses in a day') + area('plan', 'entry', 'Your entry idea, in your own words', '', 2) + txt('plan', 'sl', 'How you set a stop', ''), 'Draft my plan');
      const box = mk('div', 'stack'), ta = mk('textarea'), row = mk('div', 'row'), save = mk('button', 'btn', 'Save plan'), copy = mk('button', 'btn', 'Copy'), st = mk('p', 'small muted'); const lb = mk('label', null, 'Your plan (you can edit it)');
      ta.id = 'tool-plan-text'; lb.htmlFor = ta.id; ta.rows = 12; ta.maxLength = 3000; save.type = copy.type = 'button'; save.id = 'tool-plan-save'; copy.id = 'tool-plan-copy'; st.setAttribute('role', 'status');
      row.append(save, copy); box.append(lb, ta, row, st); el.firstChild.append(Object.assign(mk('div', 'card stack'), {}));
      const card = el.firstChild.lastChild; card.append(box); card.hidden = !sv; ta.value = sv;
      save.addEventListener('click', () => { try { localStorage.setItem('kita.plan', ta.value); st.textContent = 'Saved on this device.'; } catch (e) { st.textContent = "Couldn't save here."; } });
      copy.addEventListener('click', () => { navigator.clipboard.writeText(ta.value).then(() => { st.textContent = 'Copied.'; }, () => { st.textContent = "Couldn't copy \u2014 select the text and copy it."; }); });
      runAI(el, go, out, async (sample, signal) => {
        const g = i => f$(el, 'plan', i).value.trim();
        const info = { market: g('market'), maxRiskPct: g('risk'), maxTradesPerDay: g('trades'), stopRule: g('stop'), entryIdea: g('entry'), howIStop: g('sl') };
        const res = await sample(BASE + 'Write a one-page trading plan for this student from their answers: ' + JSON.stringify(info) + '\nUse plain numbered sections: 1. Market and goal (practice first), 2. Risk per trade, 3. Entry rule, 4. Stop-loss and exit, 5. Daily and weekly stop, 6. Review after each trade. Keep their numbers; if a number is above 2% risk, say gently that it is high. Under 250 words. Plain text, no markdown symbols.', { signal });
        if (!res || !res.text) { out.textContent = 'No answer \u2014 try again.'; return; }
        out.hidden = true; ta.value = res.text; card.hidden = false; st.textContent = 'Draft ready. Edit it, then tap Save plan.'; fx().in(card);
      });
    },
    check(el) {
      const { go, out } = aiShell(el, 'check',
        txt('check', 'what', 'What you plan to trade', '') + area('check', 'why', 'Why (your reason)', '', 2) + field('check', 'entry', 'Entry price (\u20B1)', '') + field('check', 'stop', 'Stop-loss price (\u20B1)', '') + field('check', 'target', 'Target price (\u20B1)', '') + field('check', 'account', 'Account size (\u20B1)', '') + field('check', 'pct', 'Risk (%)', 1) +
        '<div class="seg" role="group" aria-label="Practice or real"><button type="button" data-mode="practice" aria-pressed="true">Practice</button><button type="button" data-mode="real" aria-pressed="false">Real</button></div>', 'Check my trade');
      let mode = 'practice';
      el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; el.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      runAI(el, go, out, async (sample, signal) => {
        const g = i => num(el, i, 'check'), p = calc.positionSize({ account: g('account'), riskPct: g('pct'), entry: g('entry'), stop: g('stop') });
        const rr = (g('target') - g('entry')) / (g('entry') - g('stop')), plan = saved();
        const head = mk('p', 'num', p ? 'Position size: ' + p.units.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' units (' + peso(p.value) + '), risking ' + peso(p.riskAmt) + '.' : 'Position size: fill in account, risk, and a stop below entry to see it.');
        head.style.fontWeight = '600';
        const body = mk('div', 'stack'); out.replaceChildren(head, body);
        await ask1(sample, signal, body, BASE + 'Check this planned trade ONLY against these beginner rules: (a) risk is at most 1% of the account, or the saved plan\'s limit; (b) there is a stop-loss; (c) reward to risk is at least 2 to 1; (d) the reason is a written rule, not a feeling; (e) say whether it is practice or real money (real money needs extra caution for a beginner). Trade: ' + JSON.stringify({ trade: clip(f$(el, 'check', 'what').value, 80), reason: clip(f$(el, 'check', 'why').value, 300), entry: g('entry'), stop: g('stop'), target: g('target'), account: g('account'), riskPct: g('pct'), rewardToRisk: Number.isFinite(rr) ? Math.round(rr * 100) / 100 : null, mode }) + (plan ? ' Saved plan: ' + clip(plan, 1500) : ' There is no saved plan.') + '\n\nAnswer as a short checklist, one line per rule, each starting with the word OK or Fix, then a short reason. Never say whether the trade will win or lose. No emoji. Under 120 words.');
      });
    },
    quiz(el) {
      const cs = (window.KITA && KITA.courses) || [];
      el.innerHTML = '<div class="stack"><div class="card stack">' + (cs.length ? pick('quiz', 'course', 'Course', cs.map(c => [c.id, c.title])) : '<p class="muted">No courses found.</p>') + pick('quiz', 'level', 'Difficulty', [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']]) + '<button type="button" class="btn btn-primary btn-block" id="tool-quiz-go"' + (cs.length ? '' : ' hidden') + '>Make 5 questions</button>' + NOTE + '</div><div class="card stack" id="tool-quiz-out" aria-live="polite" hidden></div></div>';
      const go = el.querySelector('#tool-quiz-go'), out = el.querySelector('#tool-quiz-out');
      if (!(window.claude && window.claude.use)) { go.hidden = true; out.hidden = false; out.textContent = "AI isn't available in this view."; }
      const play = qs => {
        let i = 0, score = 0;
        const draw = () => {
          out.replaceChildren();
          if (i >= qs.length) { const b = mk('button', 'btn btn-primary btn-block', 'New quiz'); b.addEventListener('click', () => { out.hidden = true; go.focus(); }); out.append(mk('h2', 'num', 'You got ' + score + ' of ' + qs.length), mk('p', 'muted', score >= 4 ? 'Strong. Keep practising with play money.' : 'Good start. Re-read the lesson cards, then try again.'), b); fx().in(out); return; }
          const q = qs[i]; out.append(mk('p', 'small muted num', 'Question ' + (i + 1) + ' of ' + qs.length), mk('h3', null, q.q));
          const fb = mk('p', null), opts = q.options.map((o, k) => { const b = mk('button', 'btn', o); b.style.cssText = 'justify-content:flex-start;text-align:left;height:auto;padding:10px 14px'; b.dataset.k = k; return b; });
          opts.forEach(b => b.addEventListener('click', () => {
            const ok = +b.dataset.k === q.answer; if (ok) score++;
            opts.forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.style.color = 'var(--up)'; });
            if (!ok) b.style.color = 'var(--down)';
            fb.textContent = (ok ? 'Right. ' : 'Not quite. ') + q.why; fx().in(fb);
            const nx = mk('button', 'btn btn-primary', i + 1 < qs.length ? 'Next' : 'See score'); nx.addEventListener('click', () => { i++; draw(); }); out.append(nx); nx.focus();
          }));
          out.append(...opts, fb); fx().in(out);
        };
        draw();
      };
      runAI(el, go, out, async (sample, signal) => {
        const c = cs.find(x => x.id === f$(el, 'quiz', 'course').value) || cs[0];
        const ctx = clip(c.lessons.map(l => l.title + ': ' + l.cards.map(k => k.t + '. ' + (k.b || '')).join(' ')).join('\n'), 6000);
        const v = await sample.json(BASE + 'Write 5 multiple-choice quiz questions, difficulty ' + f$(el, 'quiz', 'level').value + ', using ONLY this course text:\n' + ctx + '\n\nReply with JSON only, exactly this shape: {"questions":[{"q":"...","options":["a","b","c","d"],"answer":0,"why":"one short sentence"}]} with 4 options each and answer as the index 0 to 3 of the right option.', { signal });
        const qs = v && Array.isArray(v.questions) ? v.questions.slice(0, 5) : [];
        const okq = qs.length === 5 && qs.every(x => x && typeof x.q === 'string' && Array.isArray(x.options) && x.options.length === 4 && x.options.every(o => typeof o === 'string') && Number.isInteger(x.answer) && x.answer >= 0 && x.answer < 4 && typeof x.why === 'string');
        if (!okq) { out.textContent = "Couldn't make a proper quiz this time \u2014 try again."; return; }
        play(qs);
      });
    },
    chart(el) {
      const { go, out } = aiShell(el, 'chart', '<div class="stack" style="gap:4px"><label for="tool-chart-file">Screenshot of a price chart</label><input id="tool-chart-file" type="file" accept="image/*"></div><div id="tool-chart-prev"></div>' + txt('chart', 'q', 'Question (optional)', ''), 'Explain this chart');
      const file = f$(el, 'chart', 'file'), prev = el.querySelector('#tool-chart-prev'); let url = '';
      el._tAb.signal.addEventListener('abort', () => { if (url) URL.revokeObjectURL(url); });
      file.addEventListener('change', () => { if (url) URL.revokeObjectURL(url); url = ''; prev.replaceChildren(); const f = file.files[0]; if (!f) return; url = URL.createObjectURL(f); const im = mk('img'); im.src = url; im.alt = 'Your chart screenshot'; im.style.cssText = 'max-width:100%;max-height:260px;border-radius:12px;object-fit:contain'; prev.append(im); });
      runAI(el, go, out, async (sample, signal) => {
        const f = file.files[0]; if (!f) { out.textContent = 'Choose a chart screenshot first.'; return; }
        const lim = sample.limits ? await sample.limits() : {};
        if (!lim || !lim.images) { out.textContent = "Explaining images isn't available here."; return; }
        await ask1(sample, signal, out, BASE + 'The image is a price chart screenshot. In plain words describe: the trend direction, any obvious support or resistance, any pattern, and what a beginner should notice. Then say what you CANNOT know from a picture (news, the future, the real data). Do not predict and do not say to buy or sell. Under 150 words.' + (f$(el, 'chart', 'q').value.trim() ? ' Student question: ' + clip(f$(el, 'chart', 'q').value, 200) : ''), { images: [f] });
      });
    }
  });
  list.push(
    { id: 'coach', title: 'Journal coach', blurb: 'Claude reviews your trades and spots habits.', icon: 'brain' },
    { id: 'plan', title: 'Trading plan builder', blurb: 'Turn your answers into a one-page plan.', icon: 'flag' },
    { id: 'check', title: 'Pre-trade check', blurb: 'Check a trade against beginner rules first.', icon: 'check' },
    { id: 'quiz', title: 'Quiz me', blurb: 'Five questions from a course you pick.', icon: 'book' },
    { id: 'chart', title: 'Explain a chart', blurb: 'Upload a chart screenshot, get it in plain words.', icon: 'chart' });

  function cleanup(el) { if (el._tCall) { el._tCall.abort(); el._tCall = null; } if (el._tUn) { el._tUn(); el._tUn = null; } if (el._tAb) { el._tAb.abort(); el._tAb = null; } }
  function render(id, el) { cleanup(el); el._tAb = new AbortController(); (tools[id] || (() => { el.textContent = 'Unknown tool.'; }))(el); }

  const PROMPT = "You are a patient tutor for an absolute beginner in the Philippines who is learning trading. Answer in plain words in under 120 words. Use pesos in examples. Never recommend buying any specific coin or stock. Mention the risk when relevant. If the question needs current facts (licenses, prices, news), say so and suggest checking the BSP and SEC websites.\n\nQuestion: ";
  const history = [];
  function renderAsk(el) {
    cleanup(el);
    const ctx = typeof window.__kitaAskContext === 'string' ? window.__kitaAskContext.slice(0, 120) : '';
    window.__kitaAskContext = ''; // one-shot: a later plain visit to Ask shows no stale chip
    const chips = ctx ? ['Explain: ' + ctx, 'Give me an example in pesos', 'What can go wrong here?', 'Quiz me on this'] : ["What's a pip?", 'What does bullish mean?', 'Is GCrypto safe for beginners?', 'How do I set a stop-loss?'];
    el.innerHTML = '<div class="stack"><div class="card stack"><label for="ask-q">Type your question</label><textarea id="ask-q" rows="3" maxlength="500"></textarea>' +
      (ctx ? '<p class="small muted">Ask about\u2026</p>' : '') + '<div class="row">' + chips.map(c => '<button type="button" class="btn tool-chip" data-q="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<button type="button" class="btn btn-primary btn-block" id="ask-go">Ask</button><p class="tiny muted">AI can be wrong. It teaches; it doesn\u2019t give financial advice. Double-check anything about money.</p></div>' +
      '<div class="card stack" id="ask-out" aria-live="polite" hidden></div><div class="stack" id="ask-hist"></div></div>';
    const q = el.querySelector('#ask-q'), go = el.querySelector('#ask-go'), out = el.querySelector('#ask-out'), hist = el.querySelector('#ask-hist');
    const drawHist = () => { hist.replaceChildren(); history.slice(cur ? 1 : 0).forEach(h => { const c = document.createElement('div'), a = document.createElement('p'), b = document.createElement('p'); c.className = 'card stack'; a.textContent = h.q; a.style.fontWeight = '600'; b.textContent = h.a; c.append(a, b); hist.append(c); }); };
    let cur = false; // the newest answer is already in the answer box, so keep it out of the list
    drawHist(); if (ctx) q.value = 'Explain: ' + ctx;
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

  window.KitaTools = { list, render, renderAsk, calc, stats, cleanup, tradesCsv };
})();
