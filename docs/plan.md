# TradeHow — beginner trading guide (implementation plan)

> Named **Kita** while it was being built; the app is now **TradeHow** (internal names `KitaStore`, `kita.*` keys stay). The task sections further down are the original build plan; the Spec, Global Constraints, Shared interfaces and "Data, backup and the offline copy" sections describe the app as it is now.

## Spec

Kita is a personal learning site for one person: an absolute beginner, a student in the Philippines with no income, who wants trading to become a real income source someday. It must be honest: most retail traders lose; risk management comes first; never trade borrowed money. It covers trading basics, reading charts (candles, trends, support/resistance), risk, crypto, forex and NFTs, with Philippines-specific rules and platforms, setup guides, a path with checkpoints, tools (calculators, trade journal) and an "Ask" box that answers questions in plain words.

Style: short text, many visuals, interactive, "iOS" look. One design with two themes: Daylight (light) and Night (dark), following the viewer's theme. Separate phone layout (bottom tab bar) and laptop layout (left sidebar). Working name was **Kita** (Tagalog for "earnings"); the app is called **TradeHow**.

It is hosted as a private claude.ai artifact made of plain files served from one folder (relative paths), with account storage through the `db` capability. The owner opens it on an iPhone (Claude app) and on a laptop. An optional self-hosted copy of the same folder runs on GitHub Pages as an offline app (no Claude there: device storage only, no AI).

## Global Constraints

1. Plain HTML/CSS/JS. No build step, no framework, no runtime npm packages. Scripts are classic scripts (not modules) loaded in this order at the end of index.html `<body>`: `offline.js`, `content.js`, `visuals.js`, `book.js`, `tools.js`, `app.js`. Stylesheets: `base.css` (shared tokens + base components), then `visuals.css`, `book.css`, `tools.css`, `styles.css`. `sw.js` (service worker, offline copy only) must list every file index.html loads; bump its `V` on every change.
2. No file may touch the DOM at load time except app.js's boot (guarded by `typeof document !== 'undefined'`). Each module only assigns its global (`window.KITA`, `window.KitaVisuals`, `window.KitaTools`, `window.KitaStore`) so Node can load it in tests with `global.window = global`.
3. Platform rules (the artifact's content security policy and sandbox): no remote images (draw with inline SVG/HTML); only Google Fonts may load from outside; no fetch to other hosts; no alert/confirm/prompt; no window.open (use `<a href target="_blank" rel="noopener">`); inside claude.ai files are saved only through the `downloads` capability (an `<a download>` is blocked there); on the self-hosted copy a plain `<a download>` is used; forms use `preventDefault()`. Hash routes are plain `#name` (ASCII letters, digits, hyphens) — never `#/x`, `?`, or `key=value`, and never the names settings, sidebar, customize, upgrade, downloads or comment-anything.
4. Look: use base.css variables only for colour (`--bg --card --card2 --ink --ink2 --line --accent --accentSoft --accentInk --up --down --upBadge --downBadge --onBadge --warn --warnSoft`). Up = green (`--up`), down = red (`--down`), everywhere. Font is `var(--font)`. Text never below 13px; body 17px on phone. Card radius `var(--r)` (22px). Touch targets ≥ 44px; visible focus; motion disabled under prefers-reduced-motion (base.css does this). Icons are inline stroke SVGs (viewBox 0 0 24 24, stroke currentColor, stroke-width 1.8, round caps/joins), never emoji. Gradients are wanted for a premium feel, defined once in styles.css (`--g-btn`, `--g-card`, `--g-pick`, `--g-bar`, `--g-page`, `--g-glow`, tile tones `--t-blue/green/orange/red/purple`); text sits on flat or deepened colours so contrast stays ≥ 4.5:1 (tests/contrast.js). Accent colours: `--accent` blue, `--btn` for primary buttons, plus the tile tones. No coloured left-border cards, no tracked-uppercase eyebrows, no "01/02/03" numbering. Nothing may widen a 360px-wide screen.
5. Copy: plain words for an absolute beginner; card body at most 45 words; pesos as ₱ (U+20B1); sentence case; no hype. Every statistic or claim about Philippine rules carries a source id from `KITA.sources`.
6. Security: text from content.js is authored and may be inserted as HTML. Anything from storage, the journal form or Ask answers is inserted with `textContent` or escaped with `window.esc` (escapes & < > " '). Links only `https://`.
7. Tests (all must pass before each commit): `node tests/unit.js` (no dependencies; loads the scripts with `global.window = global`) and, once index.html exists, `node tests/smoke.js` (Playwright is preinstalled: `require('playwright')`, `chromium.launch()` with no options). Screenshots go in `shots/` (git-ignored). Use deviceScaleFactor 1.

## Shared interfaces (exact)

### content.js → `window.KITA`
```
KITA = { home, courses, guides, path, markets, sources }
home    = { truths: [card] }                       // 3 cards shown on Home
course  = { id, title, blurb, icon, lessons: [lesson] }
lesson  = { id, title, mins, cards: [card] }       // ids unique across all courses
card    = { t: 'heading', b: 'body ≤45 words', v: visualKey, src?: [sourceId], ...params }
guide   = { id, title, blurb, icon, steps: [{ t, b, src?: [sourceId] }] }
path    = [{ id, title, b, free: boolean }]        // exactly 4 stages: learn, practice, small, grow
markets = { labels: {legal, small, calm, exit}, rows: [{ name, verdict, note, scores: {legal, small, calm, exit} }], pick }  // scores 1..5
sources = { [id]: { name, url, note } }            // url starts with https://
```
Visual keys and their params (rendered by visuals.js):
`art {icon, tone}` (tone: blue|green|red|orange|gray), `stat {n, s}`, `quiz {q, o:[3 options], a: correctIndex, why}`, `candles`, `anatomy`, `trend`, `sr`, `timeframe`, `volume`, `scoreboard`, `twotraders`, `onepct`, `recovery`, `leverage`, `spread`, `pair`, `sessions`, `emotions`, `loan`. The last fifteen take no params.
Icon names (visuals.js `ICONS`): home, book, wallet, tools, ask, chart, clock, users, scale, alert, shield, coin, phone, key, lock, bank, globe, image, brain, check, flag, fire, receipt, sources.

### visuals.js → `window.KitaVisuals`
```
KitaVisuals = { ICONS: {name: '<path…/>…'}, icon(name, size=24) -> '<svg…>' string,
                render(card) -> HTML string for the card's visual area,
                mount(root) -> void }   // wires interactivity inside root via event delegation; idempotent
```

### tools.js → `window.KitaTools`
```
KitaTools = { list: [{id, title, blurb, icon}],          // ids: risk, scoreboard, journal, loan, drill, sim, coach, plan, check, quiz, chart (the last five use Claude `sample`)
              render(id, el) -> void,                       // draws one tool into el
              renderAsk(el) -> void,
              calc: { positionSize({account, riskPct, entry, stop}) -> {riskAmt, units, value, pctOfAccount, capped, maxUnits, cappedRisk},  // capped: value > account (= leverage); calculator, pre-trade check and sim all cap at maxUnits
                      expectancy({winRate, avgWin, avgLoss, trades}) -> {perTrade, total, wins, losses},
                      loan({amount, ratePct, months, lossPct}) -> {owe, interest, left, gap} },
              stats(trades) -> {count, wins, losses, winRate, avgWin, avgLoss, expectancy, avgR, total, followedRate, firstDate, lastDate, spanDays} }
```
`stats([])` returns zeros (and null dates). `avgLoss` is a positive number. `winRate`/`followedRate` are 0..1. `avgR` is the mean of `pl / risk`. `spanDays` is whole days from first to last trade date.

### app.js → `window.KitaStore`, `window.esc`
```
KitaStore = { ready: Promise<void>, mode: 'account'|'device'|'memory', loaded, fallback,   // fallback: account failed/slow, saving on the device
              progress: { done: {lessonId: true}, steps: {'guideId:stepIndex': true}, missed: [{lessonId, quizIndex, q}], plan?: {text, at}, drillBest: 0..10 },
              trades: [trade],
              markLesson(id, done=true), toggleStep(key), setMissed(lessonId, quizIndex, miss, q), setPlan(text), setDrillBest(n),
              addTrade(trade), removeTrade(id), refresh(),                 // all return Promises; a failed write rolls back and shows a notice
              backup() -> object, parseBackup(text) -> {data, skipped} | {error}, importBackup(data) -> Promise<tradesAdded>,
              subscribe(fn) -> unsubscribe }   // fn() after any change
trade = { id, date: 'YYYY-MM-DD', market, mode: 'practice'|'real', pl: number (₱), risk: number (₱ > 0), followed: boolean, note, createdAt: ms }
```
Storage: if `window.claude?.use` exists, `db = await claude.use('db')` and `user = await claude.use('user')`; when both are non-null, `id = await user.id()`; progress doc `data/users/<id>/progress`; trades collection `data/users/<id>/lists/trades` (doc id = trade.id). Otherwise localStorage keys `kita.progress` / `kita.trades` inside try/catch; otherwise memory. A 10-second timeout falls back to device storage. Never write starter data on load.

## Data, backup and the offline copy (current)

- Everything read from storage or a backup file goes through `clean()` / `cleanTrade()` (app.js): ids `[A-Za-z0-9_-]{1,80}`, real `YYYY-MM-DD` dates, finite numbers, risk > 0, length limits (market 40, note 300, plan 3000), unknown keys dropped. Bad rows are skipped, never rendered.
- Progress writes re-read the stored doc, apply the same change, and write it back (no stale overwrite across devices or tabs). Device trade writes re-read the list first. The app refreshes on `visibilitychange`, `focus` and the `storage` event.
- The saved plan and drill best live in the progress doc. The old `kita.plan` / `kita.drill` keys are copied in once and still read as a fallback.
- If the account fails or is slow on claude.ai, data is saved on the device and a small banner says "Saved on this device only — will sync when your account loads". When the account loads (later in the session or next launch), device data is merged in (trades by id, progress by union) and the device copy is cleared only after the account confirmed every write.
- Journal → "Back up your data": Back up (JSON file `{app:'TradeHow', version:1, exportedAt, progress, trades}`), Copy backup, Restore (file or pasted text: strict validation, preview, merge — never deletes), Export CSV. Files go through the `downloads` capability on claude.ai, a plain `<a download>` on the self-hosted copy.
- Self-hosted copy (`offline.js`: github.io, localhost or 127.0.0.1, and no `window.claude`): sets `window.KitaOffline`, hides Ask, the AI tools and every link into them (the AI course stays readable with a note), shows a plain PDF link in Book, registers `sw.js`.
- Quiz mistakes: only the first tap on a quiz per visit counts. Wrong is remembered; right on the first try (in a lesson or in Review) clears it. Mistakes match by question text, so reordering cards keeps them.
- Every AI call starts from the shared safety preamble `BASE` (tools.js): no buy/sell advice, no price predictions, not financial advice. Chart uploads: images only, ≤ 15 MB, shrunk to a JPEG ≤ 1600 px before sending.
- Tests: `node tests/unit.js`, then `tests/smoke.js`, `tools-shot.js`, `journal-shot.js`, `practice-shot.js`, `book-shot.js`, `data-shot.js` (storage, backup, offline copy).

Routes: `#home` (default), `#learn`, `#course-<courseId>`, `#lesson-<lessonId>`, `#setup`, `#guide-<guideId>`, `#tools`, `#tool-<toolId>`, `#ask`, `#sources`.

Path stage rules (app.js; uses `KitaTools.stats`):
- learn: every lesson of courses `basics`, `charts`, `risk` is done.
- practice: practice trades ≥ 30, their followedRate ≥ 0.8 and expectancy > 0.
- small: real trades ≥ 30 and their followedRate ≥ 0.8.
- grow: real trades span ≥ 90 days and real total > 0.
Current stage = first stage not done.

---

### Task 1: Content (content.js)

Create `content.js` defining `window.KITA` exactly per the interface, and `tests/unit.js` with a content section. Write tight, friendly copy from the outline below (keep the facts and numbers exactly; you may tighten wording). Card body ≤ 45 words.

**Sources** (ids → name, url):
- esma: ESMA — CFD restrictions, 2018 (74–89% of retail CFD accounts lose money) — https://www.esma.europa.eu/node/84933
- brazil: Chague, De-Losso & Giovannetti, "Day Trading for a Living?" (2019) — 97% of Brazilians who day traded 300+ days lost money — https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101
- sec-forex-2018: Philstar — SEC urges public to stop engaging in FX trading (2018) — https://www.philstar.com/business/2018/11/05/1865871/sec-urges-public-stop-engaging-fx-trading
- sec-forex-2026: Manila Bulletin — Exness, HFM flagged by SEC for unlicensed trading (Jan 2026) — https://mb.com.ph/2026/01/08/exness-hfm-flagged-by-sec-for-unlicensed-trading
- sec-casp: Baker McKenzie — SEC rules for crypto-asset service providers (2025) — https://insightplus.bakermckenzie.com/bm/capital-markets/philippines-sec-issues-rules-and-guidelines-on-crypto-asset-service-providers-casp
- sec-flag10: BitPinas — SEC flags 10 unregistered crypto exchanges (Aug 2025) — https://bitpinas.com/regulation/sec-flags-10/
- telco-block: CoinGeek — PH telcos block unregistered crypto platforms on SEC order — https://coingeek.com/ph-telcos-block-unregistered-crypto-platforms-on-sec-order
- vasp-list: BitPinas — List of licensed virtual asset service providers in the Philippines — https://bitpinas.com/feature/list-licensed-virtual-currency-exchanges-philippines/
- bsp: Bangko Sentral ng Pilipinas (official site; check the current VASP list) — https://www.bsp.gov.ph/
- bsp-warning: PIA — BSP cautions public against unregistered and foreign VASPs (2022) — https://mirror.pia.gov.ph/press-releases/2022/08/17/bangko-sentral-cautions-the-public-against-engaging-with-unregistered-and-foreign-virtual-asset-service-providers
- coinsph-2026: Cointelegraph — Coins.ph says BSP license intact amid revocation claims (2026) — https://cointelegraph.com/news/coinsph-says-bsp-license-intact-amid-claims-of-potential-revocation
- axie: Context (Thomson Reuters Foundation) — Stung by losses, Filipino players ditch Axie Infinity — https://www.context.news/big-tech/stung-by-losses-filipino-players-ditch-axie-infinity-crypto-game
- ronin: Fortune — Axie Infinity $600M+ Ronin hack (2022) — https://fortune.com/2022/04/01/axie-infinity-hack-crypto-heist-ronin-blockchain/
- sec-ph: Securities and Exchange Commission Philippines (advisories) — https://www.sec.gov.ph/
- babypips: Babypips — School of Pipsology (free forex course) — https://www.babypips.com/learn/forex
- investor-gov: Investor.gov (US SEC) — beginner investing basics — https://www.investor.gov/
- tradingview: TradingView — free charts and paper trading — https://www.tradingview.com/

**home.truths** (3 cards):
1. stat n "74–89%" — "Most traders lose" — In EU regulators' data, 74–89% of regular people's accounts lost money trading CFDs, a popular leveraged product. src esma.
2. twotraders — "Win rate is the wrong scoreboard" — Trader A wins 4 of 10 trades and makes ₱600. Trader B wins 9 of 10 and loses ₱150. What matters is how big your wins are compared with your losses.
3. loan — "Never trade borrowed money" — A loan has to be paid back whether you win or lose. Losing while learning is normal; with a loan, it becomes debt.

**courses** (id — title — icon — blurb; then lessons: id — title — mins — cards as `v: heading — body (src)`):

basics — Start here — book — What trading is, why prices move, and the traps.
- basics-what — What trading actually is — 3
  - art{chart,blue}: Buy, sell, keep the difference — You buy something, like Bitcoin, hoping the price rises, then sell it. The difference is your profit or loss.
  - art{clock,gray}: Trading vs investing — Investors buy and hold for years. Traders buy and sell over hours, days or weeks. Trading is faster, harder, and has more ways to lose.
  - art{users,orange}: Someone is on the other side — When you buy, someone sells to you because they think price will fall. Many of them are professionals with better tools.
  - quiz: You buy at ₱100 and sell at ₱92. What happened? — [You made ₱8, You lost ₱8, Nothing, it's only on screen] a=1 — You sold for less than you paid: an ₱8 loss, plus fees.
- basics-price — Why prices move — 2
  - art{scale,blue}: Buyers vs sellers — More people wanting to buy than sell pushes price up; more sellers push it down. A chart is a record of that tug-of-war.
  - art{alert,orange}: News moves prices fast — Interest rates, hacks, new laws or one viral post can change how many people want to buy or sell, sometimes in seconds.
  - art{brain,gray}: Nobody knows the next move — Not analysts, not "gurus", not apps. Good traders don't predict; they look for trades where the possible win is bigger than the possible loss.
- basics-fees — Fees and the spread — 2
  - spread: Every trade costs something — Apps show a buy price and a slightly lower sell price. The gap is the spread, so every trade starts a little in the red.
  - stat n "₱500": Small fees add up — Trading ₱5,000 twenty times a month at 0.5% per trade costs ₱500 a month before you earn a peso.
  - art{check,green}: Fewer, better trades — Overtrading is a classic beginner mistake. Every trade must beat its costs first.
- basics-leverage — Leverage: the trap — 3
  - art{fire,red}: Trading with borrowed power — With 10× leverage, ₱1,000 controls ₱10,000. Wins are 10× bigger. So are losses.
  - leverage: How far until you're wiped out? — At 10×, a 10% move against you wipes out your money. At 100×, just 1%. Slide to see.
  - stat n "74–89%": Leverage is where most lose — of regular traders' CFD accounts lost money in EU regulators' data. src esma.
  - art{shield,green}: Our rule: no leverage — While learning, trade "spot" only: you buy the real thing with your own money, so the most you can lose is what you put in.

charts — Charts 101 — chart — Read candles, trends and key price levels.
- charts-candle — Reading a candle — 3
  - candles: Each candle is one day — Tap a candle to see what happened that day: where price opened, closed, and how far it moved.
  - anatomy: Parts of a candle — The body runs from open to close. The thin wicks show the highest and lowest prices.
  - art{chart,green}: Green or red — Green: closed higher than it opened. Red: closed lower. A long wick means price went far but got pushed back.
  - quiz: A candle opens at ₱50 and closes at ₱47. What colour is it? — [Green, Red, It depends on the wick] a=1 — It closed lower than it opened, so it's red.
- charts-trend — Spotting a trend — 3
  - trend: Higher highs, higher lows — In an uptrend each peak and each dip is higher than the last. Switch between the three shapes.
  - art{flag,blue}: Trade with the trend — Beginners do better buying in uptrends and staying out of downtrends. If you only buy (spot), falling prices can't make you money.
  - quiz: Peaks at ₱120, ₱115, ₱110. Dips at ₱100, ₱96, ₱92. Which trend? — [Uptrend, Downtrend, Sideways] a=1 — Each peak and dip is lower than the last: a downtrend.
- charts-sr — Support and resistance — 3
  - sr: Floors and ceilings — Support is a price where buyers keep stepping in. Resistance is where sellers keep showing up.
  - art{users,blue}: Why they work — Many traders watch the same levels, so their orders bunch up there. The more times a level holds, the more people notice it.
  - art{alert,orange}: Levels break — When price closes clearly above resistance, that old ceiling often becomes a new floor. No level holds forever.
- charts-time — Timeframes — 2
  - timeframe: Same market, different zoom — A 1-hour chart looks messy. A weekly chart shows the big direction. Switch between them.
  - art{clock,gray}: Start big, then zoom in — Check the weekly and daily trend first, then use smaller charts to time your entry. Skip 1-minute charts: they're mostly noise.
- charts-volume — Volume — 2
  - volume: How many people took part — The bars under the chart show how much was traded. Moves with big volume are more believable.
  - art{fire,orange}: Breakouts need fuel — A jump above resistance on low volume often falls back. On high volume it's more likely to last.
- charts-quiz — Charts quiz — 2
  - quiz: What do a candle's thin wicks show? — [The opening price, The highest and lowest prices, The volume] a=1 — Wicks mark how high and how low price went in that period.
  - quiz: Price bounced up from ₱80 three times. What is ₱80? — [Resistance, Support, A trend] a=1 — Buyers keep stepping in there, so it's support.
  - quiz: Which chart is best for seeing the big direction? — [1-minute, 1-hour, Weekly] a=2 — Bigger timeframes filter out the noise.

risk — Risk first — shield — The skills that keep you in the game.
- risk-scoreboard — The real scoreboard — 3
  - scoreboard: Win rate isn't the score — What matters is how much you make when right versus lose when wrong. Move the sliders.
  - twotraders: Two traders — A wins only 4 of 10 but wins big and loses small. B wins 9 of 10 but one big loss wipes it all out.
  - art{scale,green}: Aim for wins bigger than losses — Risk ₱1 to make ₱2 and you can be wrong 6 times out of 10 and still come out ahead.
- risk-onepct — The 1% rule — 3
  - onepct: Risk 1% per trade — With ₱5,000, the most you lose on one trade is ₱50. Slide to change your amount.
  - stat n "90% vs 35%": Losing streaks happen — After 10 losses in a row, risking 1% per trade leaves about 90% of your money. Risking 10% leaves about 35%.
- risk-stop — Stop-loss — 3
  - art{shield,blue}: Decide where you're wrong first — A stop-loss is an order that sells automatically at a price you pick, so one bad trade can't keep growing.
  - art{flag,gray}: Put it where your idea breaks — For a buy, that's usually just below a recent dip or support level, not a random round number.
  - art{alert,red}: Never move it further away — "It'll come back" is how small losses become account-killers.
  - quiz: ₱5,000 account, 1% risk. You buy at ₱100 with a stop at ₱95. How much can you buy? — [₱50 worth, 10 units (₱1,000 worth), All ₱5,000] a=1 — You risk ₱50. Each unit loses ₱5 if the stop hits, so ₱50 ÷ ₱5 = 10 units.
- risk-recovery — Why big losses are hard to undo — 2
  - recovery: Losses and comebacks aren't equal — Lose 50% and you need +100% just to get back to where you started.
  - art{shield,green}: Protecting money is the job — Professionals think first about what they could lose. Profit is what's left after you survive.
- risk-loans — Never trade borrowed money — 2
  - loan: What a loan really does — A loan adds a bill you must pay whether you win or lose. Try the numbers.
  - art{wallet,orange}: The rule everyone repeats — Only trade money you can afford to lose. For a student that means spare savings — not tuition, rent, allowance you need, or loans.

crypto — Crypto in the Philippines — coin — How crypto works and where it's legal to trade it.
- crypto-what — What crypto is — 2
  - art{coin,orange}: Digital money, no bank in the middle — Coins like Bitcoin live on blockchains: public records kept by thousands of computers.
  - art{coin,blue}: The main kinds — Bitcoin (BTC) is the original. Ethereum (ETH) runs apps. Stablecoins like USDT aim to stay at $1. Thousands of small coins exist, and most fail.
  - stat n "24/7": It never closes — Crypto trades all day, every day. Prices can swing 10% while you sleep.
- crypto-exchange — Exchange vs wallet — 3
  - art{phone,blue}: An exchange is where you buy — Apps like GCrypto in GCash, PDAX, Maya and Coins.ph let you buy crypto with pesos. They hold the coins for you. src vasp-list
  - art{key,orange}: A wallet is where you hold it yourself — A self-custody wallet gives you a 12–24 word recovery phrase. Whoever has those words owns the coins.
  - art{lock,gray}: Not your keys, not your coins — If an exchange freezes or fails, coins kept there can get stuck. Small learning amounts are fine on a licensed app.
- crypto-spot — Spot vs futures — 2
  - art{coin,green}: Spot: you own the coin — Pay ₱1,000, get ₱1,000 of Bitcoin. If it drops 20% you have ₱800, and you can wait.
  - art{fire,red}: Futures: bets with leverage — Futures let you bet up or down with borrowed money. A small move can wipe you out automatically ("liquidation"). Skip them while learning.
- crypto-legal — What's legal in the Philippines — 3
  - art{bank,blue}: Use a BSP-registered app — The Bangko Sentral licenses crypto exchanges (VASPs). PDAX (which powers GCrypto in GCash), Maya and Coins.ph are on its list. Lists change, so check before you sign up. src vasp-list, bsp
  - art{alert,red}: Offshore exchanges are being blocked — Since July 2025 the SEC requires crypto platforms to register. It named OKX, Bybit, KuCoin, MEXC, Bitget, Kraken and others as unregistered, and telcos blocked some. src sec-casp, sec-flag10, telco-block
  - art{shield,orange}: Why it matters to you — If an unregistered platform freezes your money, no Philippine regulator can help you get it back. src bsp-warning

forex — Forex in the Philippines — globe — How currency trading works, and the legal problem here.
- forex-what — What forex is — 3
  - pair: Currencies trade in pairs — EUR/USD at 1.0800 means 1 euro costs 1.08 US dollars. You're betting one currency gets stronger than the other.
  - art{globe,blue}: The biggest market in the world — Trillions of dollars change hands every day, mostly banks and funds. Regular traders are a tiny slice. src babypips
  - art{chart,gray}: Pips — A pip is a tiny price step, usually 0.0001. EUR/USD moving from 1.0800 to 1.0850 is a 50-pip move.
- forex-hours — When forex moves (PH time) — 2
  - sessions: It runs Monday morning to Saturday morning — In Philippine time, forex opens around 5–6am Monday and closes around 5–6am Saturday.
  - art{clock,orange}: The busiest hours — When London and New York overlap: roughly 8pm to 1am Philippine time, shifting an hour when those countries change their clocks.
- forex-legal — The legal problem in the Philippines — 3
  - art{alert,red}: The SEC calls it illegal — The SEC has warned for years that forex trading through unregistered brokers is illegal here, and has named brokers like OctaFX, XM, MiTrade, Exness and HFM. src sec-forex-2018, sec-forex-2026
  - art{lock,orange}: What that means for you — A licence from another country doesn't count here. If an unregistered broker keeps your money, you may never get it back. src sec-forex-2026
  - art{book,green}: Our advice — Learn forex ideas and practise with fake money for free, but don't send real money to a forex broker from the Philippines.

nfts — NFTs — image — What they are and why beginners should skip them.
- nfts-what — What an NFT is — 2
  - art{image,blue}: A receipt on a blockchain — An NFT proves you own a specific digital item, like an image or a game character. It's worth only what the next buyer will pay.
  - art{users,gray}: Hard to sell — Each NFT is unique, so there may be nobody willing to buy yours at any price.
- nfts-axie — What happened with Axie — 3
  - stat n "−99%": A token that collapsed — SLP, Axie Infinity's reward token, lost over 99% of its peak value. src axie
  - art{alert,red}: The Philippines felt it most — Many Filipinos earned from Axie during the pandemic. When prices crashed in 2022, that income vanished, and a $600M+ hack froze withdrawals. src axie, ronin
  - art{shield,green}: Should you trade NFTs? — Not as a beginner. Most collections lose almost all their value, and they're hard to sell. Learn on markets that are easier to exit.

mind — Mind and scams — brain — Beat your own brain and the people trying to rob you.
- mind-emotions — Your brain vs the market — 3
  - emotions: The emotion cycle — People buy when excited near the top and sell in panic near the bottom: the opposite of what makes money.
  - art{fire,orange}: FOMO — Fear of missing out. A coin is up 40% and everyone's posting about it. That's usually when late buyers get stuck.
  - art{brain,red}: Revenge trading — After a loss you trade bigger to win it back. It turns one loss into ten. Close the app for the day.
- mind-journal — Why every trader keeps a journal — 2
  - art{book,blue}: Your memory lies — You remember wins and forget losses. A journal shows your real win rate, average win and loss, and whether you followed your rules.
  - art{receipt,green}: Use the Kita journal — Log every practice trade in Tools. Your Path uses it to tell you when you're ready for real money.
- mind-scams — Scams that target Filipinos — 4
  - stat n "100%": Guaranteed returns are a scam — No real trader can promise 5% a week. Anyone who does is lying or running a pyramid scheme.
  - art{users,red}: Fake mentors and "account managers" — They message you on Facebook, Telegram or dating apps, show profit screenshots, then ask you to deposit on their platform. The profits are fake and withdrawals never work.
  - art{phone,orange}: Fake apps and links — Download apps only from the official store, check the developer name, and never log in through links in texts or chats.
  - art{key,red}: Nobody real asks for your OTP or recovery phrase — Not support staff, not the exchange, not GCash. Sharing them hands over your money.
  - art{alert,orange}: Recovery scams — After a scam, "agents" offer to get your money back for a fee. That's a second scam. Report to the SEC or the CICC hotline 1326 instead. src sec-ph

**guides** (id — title — icon — blurb; steps `title — body`):
- practice — Practise with fake money (free) — chart — Build skill before risking a peso.
  1. Make a free TradingView account — It has free charts for crypto, forex and stocks. src tradingview
  2. Turn on Paper Trading — Open any chart, open the trading panel at the bottom and choose Paper Trading. You get pretend money.
  3. Use a realistic balance — Set the pretend balance close to what you'd really use, not $100,000. Practice should feel real.
  4. Use your real rules — 1% risk, a stop-loss on every trade, no leverage.
  5. Log every trade in Kita — Use the journal in Tools and mark each one "Practice".
- crypto-account — Open a crypto account (BSP-registered) — phone — The safe way to buy your first crypto.
  1. Pick a BSP-registered app — Options include GCrypto in GCash (run with PDAX), PDAX, Maya and Coins.ph. Check the BSP's list first; it changes. src vasp-list, bsp
  2. Check the news on your pick — In late 2026 Coins.ph said its BSP license was intact after reports of possible revocation. Search for recent news before you deposit. src coinsph-2026
  3. Download from the official store only — Check the developer name. Copycat scam apps exist.
  4. Verify your identity — You'll need a valid government ID and a selfie. This "KYC" step is normal and required.
  5. Turn on two-step login — Use an authenticator app if offered. Never share the codes with anyone.
  6. Cash in a small amount — Start with an amount you could lose without it hurting, like ₱500.
  7. Do one tiny buy and one tiny sell — See the fees and spread for real before any serious trade.
- security — Lock down your accounts — lock — Ten minutes that protect everything.
  1. Use a different password for every app — A password manager makes this easy.
  2. Use an authenticator app — It's safer than SMS codes, which can be stolen through SIM swaps.
  3. Secure your email — Whoever controls your email can reset your trading accounts.
  4. Turn on login and withdrawal alerts — You'll know right away if someone else gets in.
  5. Double-check every address — When sending crypto, check the address and the network twice. Mistakes can't be undone.
- wallet — Wallets and recovery phrases — key — When you need one, and how not to lose it.
  1. You don't need one on day one — Small learning amounts can stay on a BSP-registered app.
  2. Hot vs cold — A hot wallet is an app on your phone. A cold wallet is a device kept offline: safer for bigger amounts.
  3. Write the recovery phrase on paper — Twice, kept in two safe places. Never photograph it, store it online, or type it into a website.
  4. Test with a tiny amount first — Send a small amount and confirm it arrives before moving more. Use the same network on both sides.
- forex-safe — Forex: the safe way to learn — globe — Learn it without breaking the rules.
  1. Learn the ideas in Kita and Babypips — Both are free. src babypips
  2. Practise on TradingView paper trading — Forex pairs are available with pretend money. src tradingview
  3. Don't fund an unregistered broker — The SEC has flagged many popular brokers. If something goes wrong, you may not get your money back. src sec-forex-2026
  4. Check any platform with the SEC — Look up the company in the SEC's advisories before trusting it. src sec-ph
- first-trade — Before your first real trade — flag — A checklist. Every box, every time.
  1. Finished Start here, Charts 101 and Risk first — The Path tracks this for you.
  2. Logged 30+ practice trades — And followed your rules on at least 8 out of 10.
  3. It's spare savings — Not loans, not tuition, not money you need this month.
  4. Know your entry, stop-loss and target — Before you tap buy, not after.
  5. Size it with the risk calculator — So one loss costs about 1% of your money.
  6. Spot only, BSP-registered app — No leverage, no offshore platforms.
- scam-check — Is it a scam? 10-second check — alert — If any of these is true, stop.
  1. Promises fixed or guaranteed returns — Real trading has no guarantees.
  2. They contacted you first — On Facebook, Telegram, Viber or a dating app.
  3. A platform you've never heard of — Especially one only they can "help" you use.
  4. Pressure to hurry — "Slots are limited", "today only".
  5. They ask for your OTP, password or recovery phrase — No real company ever asks.
  6. You must pay a "fee" or "tax" to withdraw — Your money is already gone. Report it: SEC, or CICC hotline 1326. src sec-ph

**path** (4 stages):
- learn — Learn the basics — free — Finish Start here, Charts 101 and Risk first. Costs nothing.
- practice — Practise with fake money — free — Log 30+ practice trades in the journal, follow your rules on 8 of 10, and come out ahead on average.
- small — Go small with real money — Spare savings only, never loans. Spot only on a BSP-registered app, 1% risk per trade. Log 30 real trades.
- grow — Grow slowly — Only after 3+ months of real results that are ahead overall. Add money from savings, never borrowed.

**markets** labels: legal "Legal protection in PH", small "Start with little money", calm "Calmer prices", exit "Easy to sell anytime". Rows:
- Crypto (spot, BSP-registered app) — verdict "Best fit, after practice" — note "Legal on BSP-registered apps, starts at a few hundred pesos, but prices swing hard." — {legal 3, small 5, calm 1, exit 4}
- Forex — verdict "Learn it, don't fund it" — note "SEC says unregistered brokers are illegal here, and leverage is the norm." — {legal 1, small 3, calm 3, exit 5}
- NFTs — verdict "Skip for now" — note "Most lose nearly all their value and are hard to sell." — {legal 1, small 2, calm 1, exit 1}
- PH stocks (for comparison) — verdict "Safest, slower" — note "SEC-licensed local brokers; not covered in depth here." — {legal 5, small 4, calm 4, exit 3}
pick: "For you: learn and practise for free here first. If your practice numbers hold up, start small with spot crypto on a BSP-registered app. Skip forex brokers and NFTs for now."

**tests/unit.js** (content section): loads content.js with `global.window = global`; asserts with `node:assert`: ids unique (courses, lessons, guides); every card has t, b, v; v is one of the 19 visual keys above; `art` cards have a valid icon name and tone; quiz cards have 3 options and a valid `a`; every `src` id exists in sources; every source url starts with `https://`; every card body ≤ 45 words; path ids are exactly learn, practice, small, grow; markets scores are integers 1..5. Prints `content: ok` and exits non-zero on failure. Commit: `Add Kita content`.

### Task 2: Visuals (visuals.js, visuals.css, tests/visuals.html)

Implement `window.KitaVisuals` per the interface. `render(card)` returns the inner HTML of a visual area: a `<div class="viz viz-<key>">…</div>` sized to its container (fluid width, height ~220px on phone, ~320px when the container is wider than 600px — use container queries or `aspect-ratio`; never fixed pixel widths). Draw charts as HTML/CSS boxes or as inline SVG with `viewBox="0 0 100 100" preserveAspectRatio="none"` and `vector-effect: non-scaling-stroke` lines, with any text labels as absolutely positioned HTML spans (so text stays at real pixel size). Interactive visuals hold their own state on the DOM element (data attributes) and are wired by `mount(root)` with one delegated click/input listener per root (guard against double-binding with a data flag). All up/down colours via `--up/--down`.

Renderers:
- art {icon, tone}: a flat tinted rounded panel (tone background at ~14% opacity of its colour: blue=accent, green=up, red=down, orange=warn, gray=ink2) with the icon drawn large (~88px) in the tone colour, plus a few small decorative candle shapes in the corner (subtle, `aria-hidden`).
- stat {n, s}: the big number (56–72px, weight 700, tabular) with `s` under it in --ink2? No — `s` is not passed for stat in home cards; the card's own heading/body show the text. Show only the number, centred, plus a thin horizontal line accent below. (`s` is optional; ignore if absent.)
- quiz {q, o, a, why}: the question and 3 buttons; tapping one marks it right (--up badge + "Correct") or wrong (--down) and shows `why`; buttons stay re-tappable.
- candles: 8 tappable candles from this exact OHLC data (₱): [[100.2,101.8,99.6,101.4],[101.4,102.0,100.1,100.6],[100.6,103.2,100.4,102.9],[102.9,104.1,101.7,102.1],[102.1,104.6,101.9,104.2],[104.2,106.0,103.4,105.5],[105.5,105.8,103.0,103.6],[103.6,107.1,103.3,106.6]] (high 107.1, low 99.6), default selected index 5; each candle is a `<button aria-label="Day N, up|down">`; selected candle full opacity on a --card2 column, others at 0.55; under the chart a line: badge "Up day"/"Down day", "Day N", and "Opened ₱x, closed ₱y. High ₱h, low ₱l." Caption "Sample chart · 1 candle = 1 day".
- anatomy: one big green candle with labelled parts: High (wick top) — highest price; Close (body top); Open (body bottom); Low (wick bottom); plus a small red candle beside it with "On a red candle, open is at the top".
- trend: segmented control Up / Down / Sideways switching a zig-zag line; label peaks and dips ("Higher high", "Higher low" / "Lower high", "Lower low" / "Range").
- sr: a zig-zag line bouncing between a shaded resistance band (top, red tint) and support band (bottom, green tint), labelled "Resistance: sellers step in" and "Support: buyers step in".
- timeframe: segmented 1 hour / 1 day / 1 week, each a different line (noisy → smooth) of the same rising market; generate deterministically (no Math.random).
- volume: ~12 small candles with volume bars beneath; the breakout candle and its tall volume bar highlighted with a label "Breakout on high volume".
- scoreboard: two sliders — win rate (10–90%, default 40) and reward-to-risk (0.5–4, step 0.5, default 2) — risk fixed at ₱100 per trade over 10 trades; show wins/losses as 10 small squares coloured up/down, and the result "After 10 trades: +₱X" coloured by sign. Result = wins×(R×100) − losses×100 with wins = round(winRate×10).
- twotraders: two rows of 10 squares: A = 4 wins of +₱300 and 6 losses of −₱100 → +₱600; B = 9 wins of +₱50 and 1 loss of −₱600 → −₱150. Square widths proportional to amounts is optional; show totals large.
- onepct: slider account ₱1,000–₱50,000 (step 500, default 5,000); shows "1% = ₱50 per trade" and two bars after 10 straight losses: at 1% risk (0.99^10 ≈ 90.4% left) and at 10% risk (0.9^10 ≈ 34.9% left), with peso amounts.
- recovery: bars for losses 10, 25, 50, 75, 90% and the gain needed to get back: 11, 33, 100, 300, 900% (compute loss/(1−loss)), loss bar in --down, needed bar in --up, scaled so 900% is full width.
- leverage: slider 1×–100× (steps 1,2,5,10,20,50,100); shows "A move of X% against you wipes out your money" where X = 100/leverage (1× → "Your coin would have to go to zero"); a bar shrinking accordingly.
- spread: a two-row price ladder: "Buy at ₱102.50" and "Sell at ₱101.50", the gap highlighted "Spread ₱1.00 — you start ₱1 behind".
- pair: two currency boxes "EUR" → "USD" with "1 EUR = 1.0800 USD", labels "Base" and "Quote", and a small toggle "Euro gets stronger / weaker" showing the price going up/down (1.0850 / 1.0750).
- sessions: a 24-hour bar from 12am to 12am Philippine time with session blocks (approximate, winter): Sydney 6am–3pm, Tokyo 8am–5pm, London 4pm–1am, New York 9pm–6am (wrapping past midnight shown as two segments), overlap 9pm–1am highlighted "Busiest". Footnote "Approximate; shifts 1 hour when the US and Europe change clocks."
- emotions: one smooth market-cycle curve (rise, peak, fall, bottom, recovery) with 6 labels placed along it: Hope, Excitement, Greed — "I can't miss this" (peak), Denial, Panic — "Sell everything" (bottom), Hope again.
- loan: inputs borrowed ₱ (default 50,000), interest % per year (default 20), months (12), and % lost while learning (default 50); shows "You'll owe ₱60,000", "You'll have ₱25,000", "Gap: ₱35,000" (owe = amount×(1+rate×months/12); left = amount×(1−loss)). Inputs have stable ids prefixed `viz-loan-`.

`tests/visuals.html`: loads base.css, visuals.css, content.js, visuals.js and renders every visual (one from each key, using the first card of that key found in KITA plus the 3 home truths) in cards inside a responsive grid, then calls `mount(document.body)`. Add a `visuals` section to `tests/unit.js`: render() returns a non-empty string containing `viz-<key>` for every card in KITA; ICONS has every icon name listed in Shared interfaces; render of an unknown key returns a neutral placeholder (no throw). Add `tests/visuals-shot.js` (Playwright): open tests/visuals.html at 390×844 and 1280×860, light and dark (`colorScheme`), fail on any console error or page error, click one candle, one quiz option, one segmented button and move one slider, and save full-page screenshots to `shots/visuals-<w>-<scheme>.png`. Look at the screenshots yourself and fix overlaps, cut-off text, unreadable contrast. Commit: `Add lesson visuals`.

### Task 3: Tools (tools.js, tools.css, tests/tools.html)

Implement `window.KitaTools` per the interface. Pure functions first (calc.*, stats), tested in `tests/unit.js` (`tools` section) with exact cases:
- positionSize({account:5000, riskPct:1, entry:100, stop:95}) → riskAmt 50, units 10, value 1000, pctOfAccount 20. If stop ≥ entry or any input ≤ 0 → return null.
- expectancy({winRate:0.4, avgWin:200, avgLoss:100, trades:100}) → perTrade 20, total 2000, wins 40, losses 60.
- loan({amount:50000, ratePct:20, months:12, lossPct:50}) → owe 60000, interest 10000, left 25000, gap 35000.
- stats of trades [{pl:300,risk:100,followed:true,date:'2026-01-01'},{pl:-100,risk:100,followed:true,date:'2026-01-11'},{pl:-100,risk:100,followed:false,date:'2026-01-31'}] → count 3, wins 1, losses 2, winRate 1/3, avgWin 300, avgLoss 100, expectancy 33.33…, avgR 0.333…, total 100, followedRate 2/3, firstDate '2026-01-01', lastDate '2026-01-31', spanDays 30. A trade with pl 0 counts as neither win nor loss for winRate's numerator but is in count.

UI (`render(id, el)`), each tool a stack of `.card`s, inputs with `<label for>`, stable ids prefixed `tool-<id>-`, results updating live on `input`:
- risk — "Risk calculator": account ₱, risk % (default 1), entry price, stop-loss price → "Risk ₱50", "Buy 10 units", "Worth ₱1,000 (20% of your money)"; a warning in --warn if risk % > 2 ("Above 2% is aggressive for a beginner"); invalid input → friendly hint, never NaN.
- scoreboard — "Win rate vs payoff": win rate %, average win ₱, average loss ₱, number of trades (default 100) → per trade and total, coloured by sign, plus one sentence ("You can win less than half your trades and still come out ahead" when perTrade > 0 and winRate < 0.5).
- journal — "Trade journal": form (date default today in local time, market text, Practice/Real segmented, result ₱ (can be negative), amount risked ₱, "I followed my rules" checkbox, note) → `KitaStore.addTrade` with id from `crypto.randomUUID()` (fallback Date.now+random) and createdAt; stats header (practice and real separately: trades, win rate, average win/loss, average per trade, rule-following %); list of trades newest first with delete buttons (`KitaStore.removeTrade`), each user string inserted via textContent; re-renders on `KitaStore.subscribe`. If `window.KitaStore` is missing, use an in-memory stand-in with the same interface so the harness works. Show where data is saved: mode 'account' → "Saved to your Claude account, on all your devices", 'device' → "Saved on this device only", 'memory' → "Not saved — this view can't store data".
- loan — "Loan reality check": same math as calc.loan with sentence summary.
- renderAsk(el) — "Ask": a textarea (id `ask-q`), 4 suggestion chips ("What's a pip?", "What does bullish mean?", "Is GCrypto safe for beginners?", "How do I set a stop-loss?"), an Ask button. On click: `const sample = await window.claude?.use?.('sample')`; if null → show "Ask isn't available in this view." Otherwise call `sample([{role:'user', content: PROMPT + question}], {onText: ({text}) => answerEl.textContent = text})` where PROMPT tells Claude: you are a patient tutor for an absolute beginner in the Philippines learning trading; answer in plain words in under 120 words; use pesos in examples; no recommendation to buy any specific coin or stock; mention the risk when relevant; if the question needs current facts (licences, prices, news) say so and suggest checking the BSP and SEC sites. Disable the button while answering; on rejection: `not_granted` → "Ask needs permission — try again and allow it."; `rate_limited` → "Too many questions right now — try again in a minute."; else "Something went wrong — try again." Never loop or auto-retry. Keep the last 5 Q&As in memory only (shown under the box, textContent). Small note: "Answers come from Claude and can be wrong. Double-check anything about money."

`tests/tools.html`: loads base.css, tools.css, tools.js; buttons to switch between the 4 tools and Ask. `tests/tools-shot.js` (Playwright): at 390×844 and 1280×860, light and dark: no console/page errors; fills the risk calculator and asserts the text "10 units" appears; adds one journal trade and asserts it lists; saves screenshots `shots/tools-<w>-<scheme>.png`. Look at them and fix layout issues. Commit: `Add tools and journal`.

### Task 4: App shell (index.html, styles.css, app.js, tests/smoke.js)

Build the site that ties everything together.

- `index.html`: `<!DOCTYPE html>`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `<title>Kita — learn to trade</title>`, immediately followed by `<meta name="claude:search" content="Kita is a beginner's guide to trading for someone in the Philippines: short swipeable lessons on candles, trends, risk, crypto, forex and NFTs, step-by-step setup guides, a path with checkpoints, calculators and a trade journal. It looks like an iPhone app, light or dark. Also called a trading course, investing guide or learning app.">`; Google Fonts Inter 400;500;600;700; the 4 stylesheets in order; body = sidebar `<nav class="side">` (laptop), `<main id="main">`, phone `<nav class="tabs">`; scripts in the order from Global Constraints. Keep the first words of the page in the HTML (a static heading "Kita" in main) so something shows before scripts run.
- Navigation items (both navs, same order): Home (#home, icon home), Learn (#learn, book), Setup (#setup, wallet), Tools (#tools, tools), Ask (#ask, ask). Active item: tab label/icon in --accent; sidebar item background --accentSoft, text --accentInk, `aria-current="page"`. Sidebar: logo mark (32px --accent rounded square with a white two-candle glyph) + "Kita" 19px/700; under the nav, on Learn/course/lesson routes, the course list with done counts.
- Layout per Global Constraints: phone < 900px — padding 16px, safe-area padding, translucent tab bar fixed at bottom (`rgba(251,251,253,.92)` light / `rgba(22,22,24,.82)` dark via light-dark, `backdrop-filter: blur(20px)`), main padding-bottom to clear it; laptop ≥ 900px — grid `260px 1fr`, sidebar sticky full height with --card background and right border --line, main max-width 1040px, padding 36px 48px; h1 44px on laptop.
- Views (titles in h1):
  - home: h1 "Your trading path"; the 4-stage path as a vertical stepper (done = check in --up, current = --accent ring + "You are here", locked = --ink2), each with title, body, "Free" pill when `free`, and live progress (lessons done x/y for learn; practice trades n/30 and followed % for practice; real trades n/30 for small; days so far /90 for grow); a primary button "Continue: <next unfinished lesson title>" (or the next guide when learning is done); "Three truths before you start" — horizontal snap carousel of `KITA.home.truths` (visual on top, heading, body); "Which market fits you" — `KITA.markets` rows as cards with 4 labelled 5-dot ratings and verdict pill, then `pick` in a highlighted card; link to #sources.
  - learn: h1 "Learn"; course cards (icon tile, title, blurb, "x of y done" with a thin progress bar) linking to #course-<id>; on laptop 2 columns.
  - course-<id>: back link "Learn", h1 course title, lessons as a grouped list (iOS settings style) with number/check circle, title, "<mins> min" and chevron.
  - lesson-<id>: top row back link to its course + "Lesson n of m"; progress capsules (one per lesson in the course); h1 lesson title; the cards as a horizontal native scroller (`overflow-x:auto; scroll-snap-type:x mandatory`, one snap child per card, each `min-width:0`, full width of the scroller), each card = visual area (`KitaVisuals.render(card)`) + heading + body + source links (name, opens new tab); on laptop each card is two columns (visual 55% / text) . Under it: dots (one per card, current filled), Previous/Next buttons, left/right arrow keys (listener on the scroller only, not global) using `scrollTo`; on the last card the Next button becomes "Mark as done" (primary) which calls `KitaStore.markLesson` then goes to the next lesson (or back to the course when last). Call `KitaVisuals.mount(main)` after render.
  - setup: h1 "Setup"; one line "Step-by-step guides for the Philippines"; guide cards with icon tile, title, blurb, steps done x/y.
  - guide-<id>: back link, h1, steps as a checklist: each step a card with a 44px checkbox button (`KitaStore.toggleStep('<guideId>:<i>')`), title, body, sources.
  - tools: h1 "Tools"; cards from `KitaTools.list` linking #tool-<id>. tool-<id>: back link + `KitaTools.render(id, el)`.
  - ask: h1 "Ask"; `KitaTools.renderAsk(el)`.
  - sources: h1 "Sources"; every source as a row: name (link, new tab), note.
  - unknown route → home.
- Routing: render on `hashchange` and at boot; scroll to top on route change; set `document.title` to "<view title> · Kita". Re-render the current view when `KitaStore.subscribe` fires, except while focus is inside an input/textarea (then re-render on blur).
- KitaStore per the interface, with db when available; mark progress writes one doc (`set` with the whole progress object after reading has answered); trades one doc each. Show nothing broken if storage is unavailable.
- Keep form state across hot reloads: `S.fields` updated by a delegated `input` listener (id → value; skip `ask-q`? no, include it) and re-applied after each render; `window.claude?.hot?.snapshot?.(() => ({hash: location.hash, fields: S.fields}))`; boot via `window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {})`.
- `tests/smoke.js` (Playwright): for 390×844 and 1280×860, light and dark: visit every route (home, learn, each course, each lesson, setup, each guide, tools, each tool, ask, sources) on `file:///home/user/tradehow/index.html#<route>`; fail on any console error/page error; assert `#main` text length > 40 and that `document.documentElement.scrollWidth <= innerWidth + 1` (no sideways overflow); on one lesson click Next until "Mark as done", click it, and assert the URL moved to the next lesson; save screenshots for home, a lesson, a guide, the journal and ask as `shots/<route>-<w>-<scheme>.png`. Look at the screenshots and fix what looks broken or cramped. `node tests/unit.js` must still pass. Commit: `Add app shell`.
