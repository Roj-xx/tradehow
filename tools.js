(function () {
  const r8 = x => Math.round(x * 1e8) / 1e8;
  const pos = (...a) => a.every(v => Number.isFinite(v) && v > 0);
  const calc = {
    positionSize({ account, riskPct, entry, stop }) {
      if (!pos(account, riskPct, entry, stop) || stop >= entry) return null;
      const riskAmt = account * riskPct / 100, units = riskAmt / (entry - stop), value = units * entry;
      // a position worth more than the account needs borrowed money (leverage): cap it at what the account can buy
      const capped = value > account, maxUnits = account / entry;
      return { riskAmt: r8(riskAmt), units: r8(units), value: r8(value), pctOfAccount: r8(value / account * 100), capped, maxUnits: r8(maxUnits), cappedRisk: r8(maxUnits * (entry - stop)) };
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
      avgR: (r => avg(r, r.reduce((s, t) => s + t.pl / t.risk, 0)))(trades.filter(t => t.risk > 0)), total,
      followedRate: n ? trades.filter(t => t.followed).length / n : 0,
      firstDate: n ? dates[0] : null, lastDate: n ? dates[n - 1] : null,
      spanDays: n ? Math.round((day(dates[n - 1]) - day(dates[0])) / 864e5) : 0
    };
  }

  // ---- UI ----
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const units = u => u.toLocaleString('en-US', u >= 1 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 });
  const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const newId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2);
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const peso = n => (n < 0 ? '-' : '') + '\u20B1' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const sgn = n => n > 0 ? 'var(--up)' : n < 0 ? 'var(--downBadge)' : 'var(--ink2)';
  const icon = (n, s) => window.KitaVisuals ? window.KitaVisuals.icon(n, s) : '';
  const list = [
    { id: 'risk', title: 'Risk calculator', blurb: 'How many units can you buy and still risk only a small slice?', icon: 'shield' },
    { id: 'scoreboard', title: 'Win rate vs payoff', blurb: 'See why winning less than half the time can still pay.', icon: 'scale' },
    { id: 'journal', title: 'Trade journal', blurb: 'Write down each trade and see your real numbers.', icon: 'book' },
    { id: 'loan', title: 'Loan reality check', blurb: 'What borrowed money costs when a trade goes wrong.', icon: 'alert' },
    { id: 'drill', title: 'Chart drill', blurb: 'Ten quick questions to train your eye on candles, trends and levels.', icon: 'chart' },
    { id: 'sim', title: 'Practice trading', blurb: 'Replay a made-up market candle by candle with fake money.', icon: 'play' }
  ];
  // shortcut: stand-in store lives only in memory; the real KitaStore (app.js) wins once loaded.
  const mem = { mode: 'memory', loaded: true, trades: [], progress: { drillBest: 0 }, subs: [], ready: Promise.resolve(),
    setPlan(text) { this.progress.plan = { text, at: Date.now() }; return Promise.resolve(); },
    setDrillBest(n) { this.progress.drillBest = Math.max(this.progress.drillBest, n); return Promise.resolve(); },
    addTrade(t) { this.trades.push(t); this.subs.forEach(f => f()); return Promise.resolve(); },
    removeTrade(id) { this.trades = this.trades.filter(t => t.id !== id); this.subs.forEach(f => f()); return Promise.resolve(); },
    subscribe(f) { this.subs.push(f); return () => { this.subs = this.subs.filter(x => x !== f); }; } };
  const store = () => window.KitaStore || mem;
  const field = (tool, id, label, val, extra) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><input id="tool-' + tool + '-' + id + '" value="' + esc(val) + '" ' + (extra || '') + ' inputmode="decimal"></div>';
  const num = (el, id, tool) => { const v = el.querySelector('#tool-' + tool + '-' + id).value.replace(/[,\u20B1%\s]/g, '').replace(/[\u2212\u2013]/g, '-'); return v === '' ? NaN : Number(v); };
  const fx = () => window.KitaVisuals.fx;
  const live = (el, fn) => { const o = el.querySelector('.tool-out'); let q = 0, run = () => { q = 0; const old = o.textContent; fn(); fx().count(o, old); }; el.addEventListener('input', () => { if (!q) q = requestAnimationFrame(run); }, { signal: el._tAb.signal }); fn(); }; // one recompute per frame
  const shell = (el, body, out) => { el.innerHTML = '<div class="stack"><div class="card stack">' + body + '</div><div class="card stack tool-out" aria-live="polite">' + out + '</div></div>'; return el.querySelector('.tool-out'); };
  const big = (t, c) => '<p class="tool-big num"' + (c ? ' style="color:' + c + '"' : '') + '>' + t + '</p>';

  // Quote every cell; a leading = + - @ in free text is defused so Excel won't run it as a formula.
  const csvCell = (v, text) => { let c = String(v == null ? '' : v); if (text && /^[=+\-@\t\r]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; };
  const tradesCsv = tr => ['date,market,mode,result_php,risk_php,followed_rules,note'].concat([...tr].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).map(t =>
    [csvCell(t.date, 1), csvCell(t.market, 1), csvCell(t.mode), csvCell(t.pl), csvCell(t.risk), csvCell(t.followed ? 'yes' : 'no'), csvCell(t.note, 1)].join(','))).join('\r\n') + '\r\n';
  const tools = {
    risk(el) {
      const out = shell(el, field('risk', 'account', 'Your money (\u20B1)', 5000) + field('risk', 'pct', 'Risk per trade (%)', 1) + field('risk', 'entry', 'Entry price (\u20B1)', 100) + field('risk', 'stop', 'Stop-loss price (\u20B1)', 95), '');
      live(el, () => {
        const g = i => num(el, i, 'risk'), p = calc.positionSize({ account: g('account'), riskPct: g('pct'), entry: g('entry'), stop: g('stop') });
        out.innerHTML = !p ? '<p class="muted">Fill in every box with a number above zero. The stop-loss must be lower than your entry price.</p>'
          : p.capped ? '<p class="tool-warn">That needs more money than you have \u2014 that would be leverage. Here is the most your ' + peso(g('account')) + ' can buy.</p>' +
            big('Buy at most ' + units(p.maxUnits) + ' units') + big('Risk ' + peso(p.cappedRisk)) +
            '<p class="muted">Worth ' + peso(g('account')) + ' (all of your money). To risk the full ' + peso(p.riskAmt) + ' you would need ' + peso(p.value) + '. Use a wider stop or a smaller risk instead.</p>'
          : big('Risk ' + peso(p.riskAmt)) + big('Buy ' + units(p.units) + ' units') +
            '<p class="muted">Worth ' + peso(p.value) + ' (' + Math.round(p.pctOfAccount * 100) / 100 + '% of your money)</p>' +
            (g('pct') > 2 ? '<p class="tool-warn">Above 2% is aggressive for a beginner.</p>' : '');
      });
    },
    scoreboard(el) {
      const out = shell(el, field('scoreboard', 'win', 'Win rate (%)', 40) + field('scoreboard', 'avgwin', 'Average win (\u20B1)', 200) + field('scoreboard', 'avgloss', 'Average loss (\u20B1)', 100) + field('scoreboard', 'n', 'Number of trades', 100), '');
      live(el, () => {
        const g = i => num(el, i, 'scoreboard'), wr = g('win') / 100;
        if (!(wr >= 0 && wr <= 1) || !(g('avgwin') >= 0) || !(g('avgloss') >= 0) || !(g('n') > 0) || !Number.isInteger(g('n'))) { out.innerHTML = '<p class="muted">Enter a win rate from 0 to 100, amounts of zero or more, and a whole number of trades.</p>'; return; }
        const e = calc.expectancy({ winRate: wr, avgWin: g('avgwin'), avgLoss: g('avgloss'), trades: g('n') });
        out.innerHTML = big('Per trade ' + peso(e.perTrade), sgn(e.perTrade)) + big('Over ' + g('n') + ' trades ' + peso(e.total), sgn(e.total)) +
          '<p class="muted">' + e.wins + ' wins, ' + e.losses + ' losses. ' + (e.perTrade > 0 && wr < 0.5 ? 'You can win less than half your trades and still come out ahead.' : e.perTrade > 0 ? 'Your wins more than cover your losses.' : 'On these numbers you lose money over time.') + '</p>';
      });
    },
    loan(el) {
      const out = shell(el, field('loan', 'amount', 'Amount borrowed (\u20B1)', 50000) + field('loan', 'rate', 'Interest per year (%)', 20) + field('loan', 'months', 'Months to repay', 12) + field('loan', 'loss', 'Your trading loss (%)', 50), '');
      live(el, () => {
        const g = i => num(el, i, 'loan'), a = g('amount'), ok = a > 0 && g('rate') >= 0 && g('months') > 0 && g('loss') >= 0 && g('loss') <= 100;
        if (!ok) { out.innerHTML = '<p class="muted">Fill in every box. Loss must be between 0 and 100.</p>'; return; }
        const c = calc.loan({ amount: a, ratePct: g('rate'), months: g('months'), lossPct: g('loss') });
        out.innerHTML = big('You owe ' + peso(c.owe)) + big('You\u2019ll have ' + peso(c.left) + ' left', 'var(--ink)') + big('Short by ' + peso(c.gap), 'var(--down)') +
          '<p class="muted">You borrow ' + peso(a) + ', pay ' + peso(c.interest) + ' interest, and lose ' + g('loss') + '%. You owe ' + peso(c.owe) + ' with only ' + peso(c.left) + ' left, so you must find ' + peso(c.gap) + ' elsewhere. Never trade borrowed money.</p>';
      });
    },
    journal(el) {
      const S = store(), today = ymd();
      let mode = 'practice';
      el.innerHTML = '<div class="stack"><div class="card stack" id="tool-journal-nudge" hidden><p><strong>3 losses in a row.</strong> Take a break today \u2014 losing streaks are when rules get broken.</p><a class="btn" href="#guide-losing-streak">Read: after a losing streak</a></div><form class="card stack" id="tool-journal-form" novalidate>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-date">Date</label><input id="tool-journal-date" type="date" value="' + today + '"></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-market">Market</label><input id="tool-journal-market" placeholder="Crypto, forex, stocks" maxlength="40"></div>' +
        '<div class="seg" role="group" aria-label="Practice or real"><button type="button" data-mode="practice" aria-pressed="true">Practice</button><button type="button" data-mode="real" aria-pressed="false">Real</button></div>' +
        field('journal', 'pl', 'Result (\u20B1, negative if you lost)', '', 'inputmode="text"') + field('journal', 'risk', 'Amount you risked (\u20B1)', '') +
        '<div class="row tool-chk"><input type="checkbox" id="tool-journal-followed" checked><label for="tool-journal-followed">I followed my rules</label></div>' +
        '<div class="stack" style="gap:4px"><label for="tool-journal-note">Note</label><textarea id="tool-journal-note" rows="2" maxlength="300"></textarea></div>' +
        '<p class="tool-warn" id="tool-journal-err" hidden></p><button class="btn btn-primary btn-block" type="submit">Add trade</button><p class="small muted" id="tool-journal-ok" role="status"></p><p class="tiny muted" id="tool-journal-where"></p></form>' +
        '<div class="card stack" id="tool-journal-stats"></div><div class="card stack" id="tool-journal-list"></div>' +
        '<div class="card stack" id="tool-journal-data"><h2>Back up your data</h2><p class="small muted">One file with your trades, finished lessons, guide steps, quiz mistakes, saved plan and drill best. Keep it in Files or Drive. Restore adds it back and never deletes anything.</p>' +
        '<div class="row tool-data-row"><button type="button" class="btn" id="tool-journal-backup" hidden>Back up</button><button type="button" class="btn" id="tool-journal-copy" hidden>Copy backup</button><label class="btn" id="tool-journal-restore" hidden>Restore<input type="file" id="tool-journal-file" class="tool-file" accept=".json,application/json,text/plain"></label><button type="button" class="btn" id="tool-journal-csv" hidden>Export CSV</button></div>' +
        '<details id="tool-journal-pastebox" hidden><summary>Restore from copied text</summary><div class="stack"><label for="tool-journal-paste">Paste the backup text</label><textarea id="tool-journal-paste" rows="3"></textarea><button type="button" class="btn" id="tool-journal-pastego">Check backup</button></div></details>' +
        '<div class="stack" id="tool-journal-preview" hidden><p id="tool-journal-pv"></p><div class="row"><button type="button" class="btn btn-primary" id="tool-journal-apply">Restore</button><button type="button" class="btn" id="tool-journal-cancel">Cancel</button></div></div>' +
        '<textarea id="tool-journal-copyout" rows="3" readonly hidden aria-label="Backup text"></textarea>' +
        '<p class="small muted" id="tool-journal-csvst" role="status"></p></div></div>';
      const $ = id => el.querySelector('#tool-journal-' + id);
      el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; el.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const pl = num(el, 'pl', 'journal'), risk = num(el, 'risk', 'journal'), err = $('err');
        if (!Number.isFinite(pl) || !(risk > 0) || !$('date').value) { err.textContent = 'Add a date, your result, and an amount risked above zero.'; err.hidden = false; return; }
        err.hidden = true;
        $('ok').textContent = '';
        try { await store().addTrade({ id: newId(), date: $('date').value, market: $('market').value.trim(), mode, pl, risk, followed: $('followed').checked, note: $('note').value.trim(), createdAt: Date.now() }); } catch (x) { return; } // failed: keep the fields so the owner can tap Add again
        ['pl', 'risk', 'note'].forEach(k => { $(k).value = ''; $(k).dispatchEvent(new Event('input', { bubbles: true })); });
        $('ok').textContent = 'Added'; fx().in($('ok'));
      });
      const seen = new Set(); let first = true;
      // ---- data: backup, restore, CSV ----
      const st = $('csvst'), say = t => { st.textContent = t; };
      const run = (b, fn) => async () => { b.disabled = true; try { await fn(); } catch (err) { say(/cancel|abort|dismiss/i.test((err && (err.name + ' ' + err.message)) || '') ? 'Save cancelled' : 'Couldn\u2019t save the file \u2014 try Copy backup instead'); } b.disabled = false; };
      const backupText = () => JSON.stringify(store().backup(), null, 1);
      (async () => {
        const fileOk = await canSave(), hasBackup = typeof S.backup === 'function';
        if (fileOk) { $('csv').hidden = false; if (hasBackup) $('backup').hidden = false; }
        if (hasBackup) { $('copy').hidden = false; $('restore').hidden = false; $('pastebox').hidden = false; }
        if (!fileOk && !hasBackup) { $('data').hidden = true; return; }
      })();
      $('csv').onclick = run($('csv'), async () => {
        if (!store().trades.length) return say('No trades to export yet');
        say('Preparing\u2026'); await saveFile('tradehow-journal-' + ymd() + '.csv', tradesCsv(store().trades), 'text/csv'); say('Saved');
      });
      $('backup').onclick = run($('backup'), async () => { say('Preparing\u2026'); await saveFile('tradehow-backup-' + ymd() + '.json', backupText(), 'application/json'); say('Backup saved. Keep the file somewhere safe.'); });
      $('copy').onclick = () => {
        const t = backupText(), box = $('copyout');
        const show = () => { box.value = t; box.hidden = false; box.focus(); box.select(); say('Copy this text and keep it in Notes.'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => { box.hidden = true; say('Backup copied. Paste it into Notes to keep it.'); }, show); else show();
      };
      let pending = null;
      const check = text => {
        const r = store().parseBackup(text); pending = null; $('preview').hidden = true;
        if (r.error) return say(r.error);
        const d = r.data, ids = new Set(store().trades.map(t => t.id)), fresh = d.trades.filter(t => !ids.has(t.id)).length, n = (o, w) => o + ' ' + w + (o === 1 ? '' : 's');
        const parts = [n(d.trades.length, 'trade') + ' (' + fresh + ' new)', n(Object.keys(d.progress.done).length, 'finished lesson'), n(Object.keys(d.progress.steps).length, 'guide step'), n(d.progress.missed.length, 'quiz mistake')];
        if (d.progress.plan) parts.push('a saved plan');
        const when = d.exportedAt ? ' from ' + new Date(d.exportedAt).toLocaleDateString('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
        $('pv').textContent = 'Backup' + when + ': ' + parts.join(', ') + '.' + (r.skipped ? ' ' + n(r.skipped, 'broken trade') + ' will be skipped.' : '') + ' Nothing here will be deleted.';
        pending = d; $('preview').hidden = false; say(''); $('apply').focus();
      };
      $('file').addEventListener('change', async () => {
        const f = $('file').files[0]; $('file').value = '';
        if (!f) return;
        if (f.size > 5e6) return say('That file is too big to be a TradeHow backup.');
        try { check(await f.text()); } catch (_) { say('Couldn\u2019t read that file.'); }
      });
      $('pastego').onclick = () => check($('paste').value.trim());
      $('cancel').onclick = () => { pending = null; $('preview').hidden = true; say('Nothing changed.'); };
      $('apply').onclick = run($('apply'), async () => {
        if (!pending) return; const d = pending; pending = null; $('preview').hidden = true; say('Restoring\u2026');
        try { const added = await store().importBackup(d); $('paste').value = ''; say('Restored. ' + added + (added === 1 ? ' trade' : ' trades') + ' added; lessons and steps merged.'); }
        catch (_) { say('Couldn\u2019t restore everything. Check your connection and try again.'); }
      });
      const draw = () => {
        const s = store(), tr = s.trades;
        $('where').textContent = !s.loaded ? '' : { account: 'Saved to your Claude account, on all your devices', device: s.fallback ? 'Saved on this device only for now \u2014 it moves to your account when that loads' : 'Saved on this device only. Back up now and then (below).' }[s.mode] || "Not saved \u2014 this view can't store data";
        // a streak counts within one kind: practice and real money are different games
        const streak = m => { const l = tr.filter(x => x.mode === m).sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).slice(-3); return l.length === 3 && l.every(x => x.pl < 0); };
        $('nudge').hidden = !(streak('practice') || streak('real'));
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
  // Files: the claude.ai `downloads` capability where it exists; on the self-hosted copy (no Claude) a plain <a download>.
  // Inside claude.ai an <a download> is blocked, so there it's the capability or nothing.
  const downloads = async () => { try { return await window.claude?.use?.('downloads'); } catch (_) { return null; } };
  const canSave = async () => !!(await downloads()) || !window.claude;
  async function saveFile(name, text, mime) {
    const dl = await downloads();
    if (dl) return dl.save({ filename: name, data: new TextEncoder().encode(text) });
    if (window.claude) throw new Error('no downloads');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.hidden = true;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ---- AI tools (Claude `sample` capability) ----
  const BASE = "You are a patient tutor for an absolute beginner in the Philippines who is learning trading and has no income. Use plain words and short sentences. Use pesos (\u20B1) in examples. Never tell them to buy or sell a specific asset and never predict prices. Mention risk. If current facts are needed (licenses, prices, news), say to check the BSP and SEC websites. You teach; you do not give financial advice.\n\n";
  const NOTE = '<p class="tiny muted">AI can be wrong. It teaches; it doesn\u2019t give financial advice.</p>';
  const area = (tool, id, label, val, rows) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><textarea id="tool-' + tool + '-' + id + '" rows="' + (rows || 3) + '" maxlength="600">' + esc(val || '') + '</textarea></div>';
  const txt = (tool, id, label, val) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><input id="tool-' + tool + '-' + id + '" value="' + esc(val || '') + '" maxlength="120"></div>';
  const pick = (tool, id, label, opts) => '<div class="stack" style="gap:4px"><label for="tool-' + tool + '-' + id + '">' + label + '</label><select id="tool-' + tool + '-' + id + '">' + opts.map(o => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join('') + '</select></div>';
  const errText = e => { const k = e && (e.code || e.message || e); return k === 'not_granted' ? 'AI needs permission \u2014 try again and allow it.' : k === 'rate_limited' ? 'Too many requests right now \u2014 try again in a minute.' : 'Something went wrong \u2014 try again.'; };
  const paras = (node, text) => { node.replaceChildren(); String(text || '').split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(s => node.append(mk('p', null, s))); };
  // the plan lives in progress (account or device); the old device key is read only if progress has none
  const old = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const saved = () => { const p = store().progress && store().progress.plan; return (p && p.text) || old('kita.plan') || ''; };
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

  // Chart uploads: images only, at most 15 MB, sent as a JPEG no longer than 1600 px on its long side.
  const MAX_IMG = 15 * 1024 * 1024, MAX_SIDE = 1600;
  const imageProblem = f => !/^image\//.test(f.type || '') ? 'That file isn\u2019t a picture. Choose a screenshot (PNG or JPEG).' : f.size > MAX_IMG ? 'That picture is over 15 MB. Take a screenshot of the chart instead.' : '';
  async function shrinkImage(f) {
    let src = null;
    try { src = await createImageBitmap(f); } catch (_) { /* older Safari, HEIC: fall back to <img> */ }
    if (!src) src = await new Promise((res, rej) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('decode')); }; im.src = u; });
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, k = Math.min(1, MAX_SIDE / Math.max(w, h));
    if (!(w > 0 && h > 0)) throw new Error('decode');
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
    const b = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
    if (!b) throw new Error('encode');
    return new File([b], 'chart.jpg', { type: 'image/jpeg' });
  }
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
      if (store().ready) store().ready.then(() => { const v = saved(); if (v && !ta.value) { ta.value = v; card.hidden = false; } }); // cold start: storage may load after this draws
      save.addEventListener('click', () => {
        const S = store();
        if (!S.setPlan) { try { localStorage.setItem('kita.plan', ta.value); st.textContent = 'Saved on this device.'; } catch (e) { st.textContent = "Couldn't save here."; } return; }
        save.disabled = true;
        S.setPlan(ta.value).then(() => { st.textContent = S.mode === 'account' ? 'Saved to your Claude account.' : 'Saved.'; }, () => { st.textContent = "Couldn't save. Copy it so it isn't lost."; }).then(() => { save.disabled = false; });
      });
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
        '<p class="small muted">Claude sees this trade and your saved plan, if you have one.</p>' + txt('check', 'what', 'What you plan to trade', '') + area('check', 'why', 'Why (your reason)', '', 2) + field('check', 'entry', 'Entry price (\u20B1)', '') + field('check', 'stop', 'Stop-loss price (\u20B1)', '') + field('check', 'target', 'Target price (\u20B1)', '') + field('check', 'account', 'Account size (\u20B1)', '') + field('check', 'pct', 'Risk (%)', 1) +
        '<div class="seg" role="group" aria-label="Practice or real"><button type="button" data-mode="practice" aria-pressed="true">Practice</button><button type="button" data-mode="real" aria-pressed="false">Real</button></div>', 'Check my trade');
      let mode = 'practice';
      el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; el.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      runAI(el, go, out, async (sample, signal) => {
        const g = i => num(el, i, 'check'), p = calc.positionSize({ account: g('account'), riskPct: g('pct'), entry: g('entry'), stop: g('stop') });
        const rr = (g('target') - g('entry')) / (g('entry') - g('stop')), plan = saved();
        const head = mk('p', 'num', !p ? 'Position size: fill in account, risk, and a stop below entry to see it.' : p.capped ? 'That needs more money than you have \u2014 that would be leverage. The most you can buy is ' + units(p.maxUnits) + ' units (' + peso(g('account')) + '), risking ' + peso(p.cappedRisk) + '.' : 'Position size: ' + units(p.units) + ' units (' + peso(p.value) + '), risking ' + peso(p.riskAmt) + '.');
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
      const { go, out } = aiShell(el, 'chart', '<div class="stack" style="gap:4px"><label for="tool-chart-file">Screenshot of a price chart</label><input id="tool-chart-file" type="file" accept="image/*"></div><p class="tool-warn" id="tool-chart-err" role="alert" hidden></p><div id="tool-chart-prev"></div>' + txt('chart', 'q', 'Question (optional)', ''), 'Explain this chart');
      const file = f$(el, 'chart', 'file'), prev = el.querySelector('#tool-chart-prev'), err = f$(el, 'chart', 'err'); let url = '';
      el._tAb.signal.addEventListener('abort', () => { if (url) URL.revokeObjectURL(url); });
      file.addEventListener('change', () => {
        if (url) URL.revokeObjectURL(url); url = ''; prev.replaceChildren(); err.hidden = true;
        const f = file.files[0]; if (!f) return;
        const bad = imageProblem(f); if (bad) { err.textContent = bad; err.hidden = false; file.value = ''; return; }
        url = URL.createObjectURL(f); const im = mk('img'); im.src = url; im.alt = 'Your chart screenshot'; im.style.cssText = 'max-width:100%;max-height:260px;border-radius:12px;object-fit:contain'; prev.append(im);
      });
      runAI(el, go, out, async (sample, signal) => {
        const f = file.files[0]; if (!f) { out.textContent = 'Choose a chart screenshot first.'; return; }
        const bad = imageProblem(f); if (bad) { out.textContent = bad; return; }
        const lim = sample.limits ? await sample.limits() : {};
        if (!lim || !lim.images) { out.textContent = "Explaining images isn't available here."; return; }
        let img; try { img = await shrinkImage(f); } catch (_) { out.textContent = 'Couldn\u2019t read that picture. Try a PNG or JPEG screenshot.'; return; }
        await ask1(sample, signal, out, BASE + 'The image is a price chart screenshot. In plain words describe: the trend direction, any obvious support or resistance, any pattern, and what a beginner should notice. Then say what you CANNOT know from a picture (news, the future, the real data). Do not predict and do not say to buy or sell. Under 150 words.' + (f$(el, 'chart', 'q').value.trim() ? ' Student question: ' + clip(f$(el, 'chart', 'q').value, 200) : ''), { images: [img] });
      });
    }
  });
  // ---- Practice tools: chart drill + trading sim (all local, no AI) ----
  const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const mkCandle = (o, c, r, wick) => ({ o, c, h: Math.max(o, c) * (1 + r() * wick), l: Math.min(o, c) * (1 - r() * wick) });
  // drift/vol per candle (fractions); gapP chance of an overnight gap of 2-5%
  function walk(r, n, start, drift, vol, gapP) {
    const out = []; let p = start;
    for (let i = 0; i < n; i++) {
      let o = p; if (gapP && r() < gapP) o = p * (1 + (r() < 0.5 ? -1 : 1) * (0.02 + r() * 0.03));
      const c = o * (1 + drift + vol * gauss(r)); out.push(mkCandle(o, c, r, vol * 0.6)); p = c;
    }
    return out;
  }
  // price bouncing between floor s and ceiling t; lows are flat on s so "support" is real
  function bounce(r, n, s, t) {
    const per = 6 + r() * 3, ph = r() * 6.28, out = []; let p = (s + t) / 2;
    for (let i = 0; i < n; i++) {
      const mid = (s + t) / 2, amp = (t - s) / 2 * 0.92, c = Math.min(t * 0.997, Math.max(s * 1.004, mid + amp * Math.sin(ph + i * 6.283 / per) + (t - s) * 0.04 * gauss(r)));
      const k = mkCandle(p, c, r, 0.004); k.l = Math.max(k.l, s); k.h = Math.min(k.h, t); out.push(k); p = c;
    }
    return out;
  }
  const pickOf = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const SVGNS = 'http://www.w3.org/2000/svg';
  // candles: [{o,h,l,c}]; lines: [{p, cls, label, dash}]; mark: index to outline
  function chartSvg(cs, lines, mark, label) {
    const W = 340, H = 300, pad = 10, rm = lines.some(l => l.label) ? 62 : 20, lab = lines.some(l => l.label);
    let hi = Math.max(...cs.map(k => k.h), ...lines.map(l => l.p)), lo = Math.min(...cs.map(k => k.l), ...lines.map(l => l.p));
    const sp = (hi - lo) * 0.06 || 1; hi += sp; lo -= sp;
    const y = p => (pad + (hi - p) / (hi - lo) * (H - 2 * pad)).toFixed(1), step = (W - pad - rm) / cs.length, bw = Math.max(2, step * 0.62), x = i => pad + step * (i + 0.5);
    let s = '<svg class="pc-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '" preserveAspectRatio="xMidYMid meet">';
    cs.forEach((k, i) => {
      const cls = k.c >= k.o ? 'pc-up' : 'pc-dn', top = y(Math.max(k.o, k.c)), bh = Math.max(1.5, Math.abs(y(k.o) - y(k.c)));
      s += '<g class="' + cls + '"><line x1="' + x(i).toFixed(1) + '" x2="' + x(i).toFixed(1) + '" y1="' + y(k.h) + '" y2="' + y(k.l) + '"/><rect x="' + (x(i) - bw / 2).toFixed(1) + '" y="' + top + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.2"/></g>';
    });
    if (mark != null) { const k = cs[mark], hw = Math.min(step * 0.7, 14); s += '<rect class="pc-mark" x="' + (x(mark) - hw).toFixed(1) + '" y="' + (+y(k.h) - 6) + '" width="' + (hw * 2).toFixed(1) + '" height="' + (+y(k.l) - +y(k.h) + 12) + '" rx="6"/>'; }
    lines.forEach(l => {
      s += '<line class="pc-line ' + l.cls + '" x1="' + pad + '" x2="' + (W - rm + (lab ? 4 : 0)) + '" y1="' + y(l.p) + '" y2="' + y(l.p) + '"' + (l.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
      if (l.label) s += '<text class="pc-lab ' + l.cls + '" x="' + (W - rm + 7) + '" y="' + (+y(l.p) + 5) + '">' + esc(l.label) + '</text>';
    });
    return s + '</svg>';
  }

  // ---- drill ----
  function drillQ(r) {
    const type = ['candle', 'trend', 'break', 'support'][Math.floor(r() * 4)], start = 80 + r() * 200;
    if (type === 'candle') {
      const cs = walk(r, 8, start, 0, 0.022, 0), up = r() < 0.5, k = cs[7], mag = 0.02 + r() * 0.025;
      cs[7] = mkCandle(k.o, k.o * (1 + (up ? mag : -mag)), r, 0.01);
      return { q: 'Is the outlined candle bullish or bearish?', cs, lines: [], mark: 7, o: ['Bullish', 'Bearish'], a: up ? 0 : 1, why: up ? 'It closed higher than it opened, so buyers won that period. Green means bullish.' : 'It closed lower than it opened, so sellers won that period. Red means bearish.' };
    }
    if (type === 'trend') {
      const kind = Math.floor(r() * 3); let cs;
      for (let i = 0; i < 60; i++) {
        cs = kind === 2 ? bounce(r, 28, start, start * 1.09) : walk(r, 28, start, kind === 0 ? 0.012 : -0.012, 0.014, 0);
        const net = (cs[27].c - cs[0].o) / cs[0].o; if (kind === 2 ? Math.abs(net) < 0.04 : kind === 0 ? net > 0.15 : net < -0.15) break;
      }
      return { q: 'Which way is the trend?', cs, lines: [], o: ['Up', 'Down', 'Sideways'], a: kind, why: ['Highs and lows keep climbing, so this is an uptrend.', 'Highs and lows keep falling, so this is a downtrend.', 'Price bounces between the same two levels, so it is sideways.'][kind] };
    }
    if (type === 'break') {
      const lvl = start * 1.08, fake = r() < 0.5, cs = bounce(r, 24, start, lvl), p = cs[23].c;
      const c1 = lvl * (fake ? 0.992 : 1.018), c2 = lvl * (fake ? 0.968 : 1.036);
      const k1 = mkCandle(p, c1, r, 0.004), k2 = mkCandle(c1, c2, r, 0.004);
      if (fake) k1.h = lvl * 1.025; k1.h = Math.max(k1.h, lvl * 1.004); cs.push(k1, k2);
      return { q: 'Price tested the line. Did it break out or fake out?', cs, lines: [{ p: lvl, cls: 'pc-lv', dash: true }], o: ['Breakout', 'Fake-out'], a: fake ? 1 : 0, why: fake ? 'It poked above the line but closed back under it. That is a fake-out.' : 'Price closed above the line and kept going. That is a breakout.' };
    }
    const s = start, t = s * 1.1, cs = bounce(r, 30, s, t);
    const ps = shuffle(r, [s, (s + t) / 2, t * 1.035]), a = ps.indexOf(s), L = ['A', 'B', 'C'];
    return { q: 'Which line is support? Price bounced up from it again and again.', cs, lines: ps.map((p, i) => ({ p, cls: 'pc-l' + i, label: L[i], dash: true })), o: ['Line A', 'Line B', 'Line C'], a, why: 'Line ' + L[a] + ' is the floor: price dipped to it and bounced up several times.' };
  }
  // best score lives in progress (account or device); the old device key is still read as a fallback
  const bestDrill = v => {
    const S = store();
    if (v == null) return Math.max((S.progress && S.progress.drillBest) || 0, Number(old('kita.drill')) || 0);
    if (S.setDrillBest) S.setDrillBest(v).catch(() => {}); else try { localStorage.setItem('kita.drill', String(v)); } catch (_) { /* blocked */ }
  };

  function drill(el) {
    let seed = (window.__kitaDrillSeed != null ? window.__kitaDrillSeed : (Date.now() ^ (Math.random() * 4294967296))) >>> 0, r, n, score, q, answered;
    el.innerHTML = '<div class="stack"><div class="card stack" id="tool-drill-box"></div></div>';
    const box = el.querySelector('#tool-drill-box');
    const start = () => { r = rngOf(seed); n = 0; score = 0; ask(); };
    const ask = () => {
      q = drillQ(r); answered = false; n++;
      box.innerHTML = '<div class="row tool-pc-head"><strong id="tool-drill-count">Question ' + n + ' of 10</strong><span class="pill tool-pc-score" id="tool-drill-score">Score ' + score + '</span></div>' +
        '<p class="tool-pc-q" id="tool-drill-q"></p>' + chartSvg(q.cs, q.lines, q.mark, 'Price chart for the question') +
        '<div class="tool-pc-opts" role="group" aria-label="Answers"></div><div class="tool-pc-fb" id="tool-drill-fb" role="status" aria-live="polite"></div>';
      box.querySelector('#tool-drill-q').textContent = q.q;
      const opts = box.querySelector('.tool-pc-opts'); opts.style.setProperty('--cols', q.o.length);
      q.o.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn tool-pc-opt'; b.dataset.i = i; b.textContent = t; opts.appendChild(b); });
      opts.addEventListener('click', e => { const b = e.target.closest('.tool-pc-opt'); if (b && !answered) answer(+b.dataset.i, opts); });
    };
    const answer = (i, opts) => {
      answered = true; const ok = i === q.a; if (ok) score++;
      opts.querySelectorAll('.tool-pc-opt').forEach(b => { b.disabled = true; if (+b.dataset.i === q.a) b.classList.add('is-right'); else if (+b.dataset.i === i) b.classList.add('is-wrong'); });
      box.querySelector('#tool-drill-score').textContent = 'Score ' + score;
      const fb = box.querySelector('#tool-drill-fb'); fb.dataset.ok = ok ? '1' : '0'; fb.className = 'tool-pc-fb ' + (ok ? 'is-right' : 'is-wrong');
      const p = document.createElement('p'); p.innerHTML = '<strong>' + (ok ? 'Right.' : 'Not quite.') + '</strong> '; p.appendChild(document.createTextNode(q.why));
      const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn-primary btn-block'; nb.id = 'tool-drill-next'; nb.textContent = n >= 10 ? 'See my score' : 'Next question';
      nb.onclick = n >= 10 ? finish : ask; fb.replaceChildren(p, nb); fx().in && fx().in(fb); nb.focus({ preventScroll: true });
    };
    const finish = () => {
      const old = bestDrill(), best = Math.max(old, score); if (score > old) bestDrill(score);
      box.innerHTML = '<p class="tool-big" id="tool-drill-final"></p><p id="tool-drill-best" class="muted"></p><p class="small muted">Charts are made up. Real ones are messier, so keep practising.</p><button type="button" class="btn btn-primary btn-block" id="tool-drill-again">Play again</button>';
      box.querySelector('#tool-drill-final').textContent = score + ' out of 10';
      box.querySelector('#tool-drill-best').textContent = score > old ? 'New best score!' : 'Best score: ' + best + ' out of 10';
      box.querySelector('#tool-drill-again').onclick = () => { seed = (seed + 7919 + Math.floor(Math.random() * 1e6)) >>> 0; start(); };
    };
    start();
  }

  // ---- sim ----
  const SIM_PAST = 40, SIM_TOTAL = 160;
  function simSeries(seed) {
    const r = rngOf(seed), out = []; let p = 100 + r() * 150;
    while (out.length < SIM_TOTAL) {
      const len = 18 + Math.floor(r() * 18), reg = pickOf(r, ['up', 'down', 'range', 'range']), s = p;
      const part = reg === 'range' ? bounce(r, len, s * 0.96, s * 1.04) : walk(r, len, s, reg === 'up' ? 0.004 : -0.004, 0.011, 0.07);
      if (reg === 'range') part[0].o = p; // keep continuity; bounce starts mid-range, so a small jump is fine
      out.push(...part); p = part[part.length - 1].c;
    }
    return out.slice(0, SIM_TOTAL);
  }
  // Long trade fill on one candle: stop is checked first (worst case). A gap past a level fills at the open.
  function simFill(k, stop, target) {
    if (k.o <= stop) return { px: k.o, why: k.o < stop ? 'gap' : 'stop' };
    if (k.l <= stop) return { px: stop, why: 'stop' };
    if (k.o >= target) return { px: k.o, why: 'target' };
    if (k.h >= target) return { px: target, why: 'target' };
    return null;
  }
  const ppeso = (v, sign) => (v < 0 ? '\u2212' : sign && v > 0 ? '+' : '') + '\u20B1' + Math.abs(v).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fx2 = v => v.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function sim(el) {
    let seed = (window.__kitaSimSeed != null ? window.__kitaSimSeed : (Date.now() ^ (Math.random() * 4294967296))) >>> 0;
    let cs, idx, bal, trade, done, saved, touched, timer = null;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.innerHTML = '<div class="stack"><div class="card stack"><div class="tool-pc-stats" id="tool-sim-stats"></div><div id="tool-sim-chart"></div>' +
      '<div class="row"><button type="button" class="btn btn-primary" id="tool-sim-next">Next candle</button><div class="row tool-chk"><input type="checkbox" id="tool-sim-auto"' + (reduce ? ' disabled' : '') + '><label for="tool-sim-auto">Auto-play</label></div><button type="button" class="btn" id="tool-sim-new">New market</button></div>' +
      '<p class="small muted" id="tool-sim-end" role="status"></p></div><div class="card stack" id="tool-sim-order"></div>' +
      '<p class="small muted">Fake money. Real markets are harder: fees, slippage and your emotions.</p></div>';
    const $ = id => el.querySelector('#tool-sim-' + id), signal = el._tAb.signal;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } $('auto').checked = false; };
    signal.addEventListener('abort', stop);
    const last = () => cs[idx - 1].c;
    const lines = () => trade && !done ? [{ p: trade.entry, cls: 'pc-en', label: 'Entry', dash: true }, { p: trade.stop, cls: 'pc-sl', label: 'Stop', dash: true }, { p: trade.target, cls: 'pc-tp', label: 'Target', dash: true }] : [];
    const openPL = () => trade && !done ? trade.units * (last() - trade.entry) : 0;
    const draw = () => {
      $('chart').innerHTML = chartSvg(cs.slice(Math.max(0, idx - 60), idx), lines(), null, 'Practice market, ' + idx + ' candles shown');
      const pl = openPL();
      $('stats').innerHTML = '<div><span class="small muted">Balance</span><strong id="tool-sim-bal">' + ppeso(bal) + '</strong></div><div><span class="small muted">Price</span><strong>' + fx2(last()) + '</strong></div><div><span class="small muted">Open P/L</span><strong id="tool-sim-pl" class="' + (pl > 0 ? 'pc-pos' : pl < 0 ? 'pc-neg' : '') + '">' + (trade && !done ? ppeso(pl, true) : '\u2014') + '</strong></div>';
      const end = idx >= cs.length; $('next').disabled = end; if (end) { stop(); $('end').textContent = 'End of this market. Tap New market to try another.'; } else $('end').textContent = (cs.length - idx) + ' candles left';
    };
    const defaults = () => { if (touched || done || trade) return; const s = $('stop'), t = $('target'); if (s) { s.value = (last() * 0.98).toFixed(2); t.value = (last() * 1.04).toFixed(2); } };
    const order = () => {
      const o = $('order');
      if (done) {
        o.innerHTML = '<p class="tool-big" id="tool-sim-result"></p><p id="tool-sim-why"></p><div class="row tool-chk"><input type="checkbox" id="tool-sim-followed" checked><label for="tool-sim-followed">I followed my plan</label></div>' +
          '<div class="stack" style="gap:4px"><label for="tool-sim-note">Note (optional)</label><textarea id="tool-sim-note" rows="2" maxlength="300"></textarea></div><button type="button" class="btn btn-primary btn-block" id="tool-sim-save">Save to journal</button><p class="small muted" id="tool-sim-saved" role="status"></p><p class="small muted">Tap Next candle to keep watching, or start a new trade.</p>';
        const R = done.pl / trade.risk; $('result').textContent = ppeso(done.pl, true) + '  (' + (R >= 0 ? '+' : '\u2212') + Math.abs(R).toFixed(2) + ' R)';
        $('why').textContent = (done.why === 'gap' ? 'Your stop filled lower: price gapped past ' + fx2(trade.stop) + ' and filled at ' + fx2(done.px) + '. That is slippage; real stops can slip like this.' : done.why === 'stop' ? 'Your stop at ' + fx2(trade.stop) + ' was hit.' : done.why === 'target' ? 'Your target was hit' + (done.px > trade.target ? ' and filled higher at ' + fx2(done.px) + '.' : '.') : done.why === 'sold' ? 'You sold at the current price.' : 'The market ended, so the trade closed at the last price.');
        $('save').onclick = async () => {
          if (saved) return; saved = true; $('save').disabled = true;
          try { await store().addTrade({ id: newId(), date: ymd(), market: 'Practice sim', mode: 'practice', pl: Math.round(done.pl * 100) / 100, risk: Math.round(trade.risk * 100) / 100, followed: $('followed').checked, note: $('note').value.trim(), createdAt: Date.now() }); $('saved').textContent = 'Saved to your journal as a practice trade.'; }
          catch (_) { saved = false; $('save').disabled = false; $('saved').textContent = 'Could not save. Try again.'; }
        };
        return;
      }
      if (trade) {
        o.innerHTML = '<div class="tool-pc-stats"><div><span class="small muted">Entry</span><strong>' + fx2(trade.entry) + '</strong></div><div><span class="small muted">Stop</span><strong>' + fx2(trade.stop) + '</strong></div><div><span class="small muted">Target</span><strong>' + fx2(trade.target) + '</strong></div></div>' +
          '<p class="small muted">' + units(trade.units) + ' units, risking ' + ppeso(trade.risk) + (trade.capped ? ' (capped by your balance)' : '') + '. Tap Next candle and wait for the stop or target.</p><button type="button" class="btn" id="tool-sim-sell">Sell now at ' + fx2(last()) + '</button>';
        $('sell').onclick = () => close({ px: last(), why: 'sold' }); return;
      }
      o.innerHTML = '<strong>Buy (long only)</strong><p class="small muted">You buy at the current price. A stop-loss is required.</p>' +
        field('sim', 'stop', 'Stop-loss price (\u22122%)', '', '') + field('sim', 'target', 'Target price (+4%)', '', '') + field('sim', 'risk', 'Risk per trade (% of balance)', '1', '') +
        '<p class="tool-warn" id="tool-sim-err" hidden></p><button type="button" class="btn btn-primary btn-block" id="tool-sim-buy">Buy at ' + fx2(last()) + '</button>';
      touched = false; defaults();
      $('buy').onclick = () => {
        const sl = num(el, 'stop', 'sim'), tp = num(el, 'target', 'sim'), rp = num(el, 'risk', 'sim'), e = last(), err = $('err');
        const bad = !(sl > 0 && sl < e) ? 'Stop must be below the current price.' : !(tp > e) ? 'Target must be above the current price.' : !(rp > 0 && rp <= 100) ? 'Risk must be between 0 and 100 percent.' : bal <= 0 ? 'Your fake balance is empty. Tap New market.' : '';
        if (bad) { err.textContent = bad; err.hidden = false; return; }
        const ps = calc.positionSize({ account: bal, riskPct: rp, entry: e, stop: sl }); if (!ps) { err.textContent = 'Check your numbers.'; err.hidden = false; return; }
        const n = ps.capped ? ps.maxUnits : ps.units, risk = n * (e - sl);
        if (!(risk >= 0.01)) { err.textContent = 'That risks less than one centavo. Use a bigger risk % or a wider stop.'; err.hidden = false; return; }
        trade = { entry: e, stop: sl, target: tp, units: n, risk, capped: ps.capped }; done = null; saved = false; order(); draw();
      };
    };
    const close = f => { const pl = trade.units * (f.px - trade.entry); bal += pl; done = { px: f.px, why: f.why, pl }; stop(); order(); draw(); };
    const step = () => {
      if (idx >= cs.length) return;
      if (done) { trade = null; done = null; order(); } // moving on after a closed trade starts a fresh ticket
      const k = cs[idx++];
      if (trade && !done) { const f = simFill(k, trade.stop, trade.target); if (f) { draw(); return close(f); } if (idx >= cs.length) { draw(); return close({ px: k.c, why: 'end' }); } }
      draw(); defaults();
    };
    const reset = () => { stop(); cs = simSeries(seed); idx = SIM_PAST; bal = 10000; trade = null; done = null; saved = false; touched = false; draw(); order(); };
    el.addEventListener('input', e => { if (e.target.id === 'tool-sim-stop' || e.target.id === 'tool-sim-target') touched = true; }, { signal });
    $('next').onclick = step; $('new').onclick = () => { seed = (seed + 104729 + Math.floor(Math.random() * 1e6)) >>> 0; reset(); };
    $('auto').addEventListener('change', e => { if (e.target.checked) { if (timer) clearInterval(timer); timer = setInterval(step, 600); } else stop(); });
    reset();
  }
  Object.assign(tools, { drill, sim });
  const practice = { gen: simSeries, fill: simFill, question: seed => drillQ(rngOf(seed)), PAST: SIM_PAST };
  list.push(
    { id: 'coach', title: 'Journal coach', blurb: 'Claude reviews your trades and spots habits.', icon: 'brain' },
    { id: 'plan', title: 'Trading plan builder', blurb: 'Turn your answers into a one-page plan.', icon: 'flag' },
    { id: 'check', title: 'Pre-trade check', blurb: 'Check a trade against beginner rules first.', icon: 'check' },
    { id: 'quiz', title: 'Quiz me', blurb: 'Five questions from a course you pick.', icon: 'book' },
    { id: 'chart', title: 'Explain a chart', blurb: 'Upload a chart screenshot, get it in plain words.', icon: 'chart' });

  function cleanup(el) { if (el._tCall) { el._tCall.abort(); el._tCall = null; } if (el._tUn) { el._tUn(); el._tUn = null; } if (el._tAb) { el._tAb.abort(); el._tAb = null; } }
  function render(id, el) { cleanup(el); el._tAb = new AbortController(); (tools[id] || (() => { el.textContent = 'Unknown tool.'; }))(el); }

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
    if (!(window.claude && window.claude.use)) { go.hidden = true; out.hidden = false; out.textContent = "Ask isn't available in this view."; }
    const drawHist = () => { hist.replaceChildren(); history.slice(cur ? 1 : 0).forEach(h => { const c = document.createElement('div'), a = document.createElement('p'), b = document.createElement('p'); c.className = 'card stack'; a.textContent = h.q; a.style.fontWeight = '600'; b.textContent = h.a; c.append(a, b); hist.append(c); }); };
    let cur = false; // the newest answer is already in the answer box, so keep it out of the list
    drawHist(); if (ctx) q.value = 'Explain: ' + ctx;
    el.querySelectorAll('.tool-chip').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; q.focus(); }));
    go.addEventListener('click', async () => {
      const question = q.value.trim(); if (!question) return;
      go.disabled = true; out.hidden = false; out.textContent = 'Thinking\u2026';
      if (el._tCall) el._tCall.abort(); const ab = el._tCall = new AbortController();
      try {
        const sample = await window.claude?.use?.('sample');
        if (!sample) { out.textContent = "Ask isn't available in this view."; return; }
        let ans = '';
        const res = await sample(BASE + 'Answer the student\'s question in under 120 words.\n\nQuestion: ' + question, { signal: ab.signal, onText: ({ text }) => { ans = text; out.textContent = text; } });
        ans = (res && res.text) || ans;
        out.textContent = ans ? ans + (res && res.truncated ? ' (answer was cut short)' : '') : 'No answer \u2014 try again.';
        if (ans) { history.unshift({ q: question, a: ans }); history.length = Math.min(history.length, 5); cur = true; drawHist(); }
      } catch (e) { if (!ab.signal.aborted) out.textContent = errText(e); } finally { go.disabled = false; }
    });
  }

  window.KitaTools = { list, render, renderAsk, calc, stats, cleanup, tradesCsv, practice, units, BASE };
})();
