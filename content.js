(function () {
  const art = (icon, tone, t, b, src) => ({ t, b, v: 'art', icon, tone, ...(src && { src }) });
  const stat = (n, t, b, src) => ({ t, b, v: 'stat', n, ...(src && { src }) });
  const quiz = (q, o, a, why) => ({ t: q, b: why, v: 'quiz', q, o, a, why });
  const c = (v, t, b, src) => ({ t, b, v, ...(src && { src }) });
  const L = (id, title, mins, cards) => ({ id, title, mins, cards });
  const S = (t, b, src) => ({ t, b, ...(src && { src }) });

  const sources = {
    'esma': { name: 'ESMA — CFD restrictions (2018)', url: 'https://www.esma.europa.eu/node/84933', note: '74–89% of retail CFD accounts lose money.' },
    'brazil': { name: 'Chague, De-Losso & Giovannetti, "Day Trading for a Living?" (2019)', url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101', note: '97% of Brazilians who day traded 300+ days lost money.' },
    'sec-forex-2018': { name: 'Philstar — SEC urges public to stop engaging in FX trading (2018)', url: 'https://www.philstar.com/business/2018/11/05/1865871/sec-urges-public-stop-engaging-fx-trading', note: 'SEC warning on forex trading through unregistered brokers.' },
    'sec-forex-2026': { name: 'Manila Bulletin — Exness, HFM flagged by SEC for unlicensed trading (Jan 2026)', url: 'https://mb.com.ph/2026/01/08/exness-hfm-flagged-by-sec-for-unlicensed-trading', note: 'SEC flags popular forex brokers as unlicensed.' },
    'sec-casp': { name: 'Baker McKenzie — SEC rules for crypto-asset service providers (2025)', url: 'https://insightplus.bakermckenzie.com/bm/capital-markets/philippines-sec-issues-rules-and-guidelines-on-crypto-asset-service-providers-casp', note: 'Crypto platforms must register with the SEC.' },
    'sec-flag10': { name: 'BitPinas — SEC flags 10 unregistered crypto exchanges (Aug 2025)', url: 'https://bitpinas.com/regulation/sec-flags-10/', note: 'Names OKX, Bybit, KuCoin, MEXC, Bitget, Kraken and others.' },
    'telco-block': { name: 'CoinGeek — PH telcos block unregistered crypto platforms on SEC order', url: 'https://coingeek.com/ph-telcos-block-unregistered-crypto-platforms-on-sec-order', note: 'Telcos blocked some unregistered platforms.' },
    'vasp-list': { name: 'BitPinas — List of licensed virtual asset service providers in the Philippines', url: 'https://bitpinas.com/feature/list-licensed-virtual-currency-exchanges-philippines/', note: 'Lists change, so check before signing up.' },
    'bsp': { name: 'Bangko Sentral ng Pilipinas (official site)', url: 'https://www.bsp.gov.ph/', note: 'Check the current VASP list here.' },
    'bsp-warning': { name: 'PIA — BSP cautions public against unregistered and foreign VASPs (2022)', url: 'https://mirror.pia.gov.ph/press-releases/2022/08/17/bangko-sentral-cautions-the-public-against-engaging-with-unregistered-and-foreign-virtual-asset-service-providers', note: 'Unregistered platforms are outside BSP protection.' },
    'coinsph-2026': { name: 'Cointelegraph — Coins.ph says BSP license intact amid revocation claims (2026)', url: 'https://cointelegraph.com/news/coinsph-says-bsp-license-intact-amid-claims-of-potential-revocation', note: 'Coins.ph says its BSP license is intact.' },
    'axie': { name: 'Context (Thomson Reuters Foundation) — Stung by losses, Filipino players ditch Axie Infinity', url: 'https://www.context.news/big-tech/stung-by-losses-filipino-players-ditch-axie-infinity-crypto-game', note: 'SLP lost over 99% of its peak value.' },
    'ronin': { name: 'Fortune — Axie Infinity $600M+ Ronin hack (2022)', url: 'https://fortune.com/2022/04/01/axie-infinity-hack-crypto-heist-ronin-blockchain/', note: 'A $600M+ hack of the Ronin network.' },
    'cicc': { name: 'CICC — Cybercrime Investigation and Coordinating Center', url: 'https://cicc.gov.ph/', note: 'Government cybercrime hotline 1326' },
    'sec-ph': { name: 'Securities and Exchange Commission Philippines (advisories)', url: 'https://www.sec.gov.ph/', note: 'Check companies and report scams.' },
    'babypips': { name: 'Babypips — School of Pipsology (free forex course)', url: 'https://www.babypips.com/learn/forex', note: 'Free forex lessons.' },
    'investor-gov': { name: 'Investor.gov (US SEC) — beginner investing basics', url: 'https://www.investor.gov/', note: 'Beginner investing basics.' },
    'tradingview': { name: 'TradingView — free charts and paper trading', url: 'https://www.tradingview.com/', note: 'Free charts and paper trading.' }
  };

  const home = {
    truths: [
      stat('74–89%', 'Most traders lose', 'In EU regulators’ data, 74–89% of regular people’s accounts lost money trading CFDs, a popular leveraged product.', ['esma']),
      c('twotraders', 'Win rate is the wrong scoreboard', 'Trader A wins 4 of 10 trades and makes ₱600. Trader B wins 9 of 10 and loses ₱150. What matters is how big your wins are compared with your losses.'),
      c('loan', 'Never trade borrowed money', 'A loan has to be paid back whether you win or lose. Losing while learning is normal; with a loan, it becomes debt.')
    ]
  };

  const courses = [
    { id: 'basics', title: 'Start here', icon: 'book', blurb: 'What trading is, why prices move, and the traps.', lessons: [
      L('basics-what', 'What trading actually is', 3, [
        art('chart', 'blue', 'Buy, sell, keep the difference', 'You buy something, like Bitcoin, hoping the price rises, then sell it. The difference is your profit or loss.'),
        art('clock', 'gray', 'Trading vs investing', 'Investors buy and hold for years. Traders buy and sell over hours, days or weeks. Trading is faster, harder, and has more ways to lose.'),
        art('users', 'orange', 'Someone is on the other side', 'When you buy, someone else is selling — another trader, or the app itself. Many traders on the other side are professionals with better tools.'),
        quiz('You buy at ₱100 and sell at ₱92. What happened?', ['You made ₱8', 'You lost ₱8', 'Nothing, it’s only on screen'], 1, 'You sold for less than you paid: an ₱8 loss, plus fees.')
      ]),
      L('basics-price', 'Why prices move', 2, [
        art('scale', 'blue', 'Buyers vs sellers', 'More people wanting to buy than sell pushes price up; more sellers push it down. A chart is a record of that tug-of-war.'),
        art('alert', 'orange', 'News moves prices fast', 'Interest rates, hacks, new laws or one viral post can change how many people want to buy or sell, sometimes in seconds.'),
        art('brain', 'gray', 'Nobody knows the next move', 'Not analysts, not "gurus", not apps. Good traders don’t predict; they look for trades where the possible win is bigger than the possible loss.'),
        quiz('What do good traders focus on?', ['Predicting every move', 'Winning bigger than they lose', 'Following social media tips'], 1, 'Nobody predicts reliably. Good traders aim for wins bigger than losses.')
      ]),
      L('basics-fees', 'Fees and the spread', 2, [
        c('spread', 'Every trade costs something', 'Apps show a buy price and a slightly lower sell price. The gap is the spread, so every trade starts a little in the red.'),
        stat('₱500', 'Small fees add up', 'Trading ₱5,000 twenty times a month at 0.5% per trade costs ₱500 a month before you earn a peso.'),
        art('check', 'green', 'Fewer, better trades', 'Overtrading is a classic beginner mistake. Every trade must beat its costs first.'),
        quiz('You pay 0.5% on every buy and every sell. A round trip costs about…', ['0.5%', '1%', 'Nothing if you profit'], 1, 'Buying and selling each cost 0.5%, so you start about 1% down. Fees apply even on winning trades.')
      ]),
      L('basics-leverage', 'Leverage: the trap', 3, [
        art('fire', 'red', 'Trading with borrowed power', 'With 10× leverage, ₱1,000 controls ₱10,000. Wins are 10× bigger. So are losses.'),
        c('leverage', 'How far until you’re wiped out?', 'At 10×, a 10% move against you wipes out your money. At 100×, just 1%. Slide to see.'),
        stat('74–89%', 'Leverage is where most lose', 'That share of regular traders’ CFD accounts lost money in EU regulators’ data.', ['esma']),
        art('shield', 'green', 'Our rule: no leverage', 'While learning, trade "spot" only: you buy the real thing with your own money, so the most you can lose is what you put in.'),
        quiz('With 10× leverage, about how far must price fall against you to wipe out your money?', ['1%', '10%', '50%'], 1, 'At 10×, a 10% drop erases your whole stake. At 100×, 1% does.')
      ])
    ] },
    { id: 'charts', title: 'Charts 101', icon: 'chart', blurb: 'Read candles, trends and key price levels.', lessons: [
      L('charts-candle', 'Reading a candle', 3, [
        c('candles', 'Each candle sums up one period', 'Here each candle is one day. Tap one to see where price opened, closed, and how far it moved. On other charts a candle can be an hour or a week.'),
        c('anatomy', 'Parts of a candle', 'The body runs from open to close. The thin wicks show the highest and lowest prices.'),
        art('chart', 'green', 'Green or red', 'Green: closed higher than it opened. Red: closed lower. A long wick means price went far but got pushed back.'),
        quiz('A candle opens at ₱50 and closes at ₱47. What color is it?', ['Green', 'Red', 'It depends on the wick'], 1, 'It closed lower than it opened, so it’s red.')
      ]),
      L('charts-trend', 'Spotting a trend', 3, [
        c('trend', 'Higher highs, higher lows', 'In an uptrend each peak and each dip is higher than the last. Switch between the three shapes.'),
        art('flag', 'blue', 'Trade with the trend', 'Beginners do better buying in uptrends and staying out of downtrends. If you only buy (spot), falling prices can’t make you money.'),
        quiz('Peaks at ₱120, ₱115, ₱110. Dips at ₱100, ₱96, ₱92. Which trend?', ['Uptrend', 'Downtrend', 'Sideways'], 1, 'Each peak and dip is lower than the last: a downtrend.')
      ]),
      L('charts-sr', 'Support and resistance', 3, [
        c('sr', 'Floors and ceilings', 'Support is a price where buyers keep stepping in. Resistance is where sellers keep showing up.'),
        art('users', 'blue', 'Why they work', 'Many traders watch the same levels, so their orders bunch up there. The more times a level holds, the more people notice it.'),
        art('alert', 'orange', 'Broken ceilings can become floors', 'When price closes clearly above resistance, that old ceiling often becomes a new floor. No level holds forever.'),
        quiz('Price closes clearly above a resistance level. What often happens to that level?', ['It disappears', 'It can become support', 'Nothing, ever'], 1, 'A broken ceiling often turns into a new floor, but no level is guaranteed.')
      ]),
      L('charts-time', 'Timeframes', 2, [
        c('timeframe', 'Same market, different zoom', 'A 1-hour chart looks messy. A weekly chart shows the big direction. Switch between them.'),
        art('clock', 'gray', 'Start big, then zoom in', 'Check the weekly and daily trend first, then use smaller charts to time your entry. Skip 1-minute charts: they’re mostly noise.')
      ]),
      L('charts-volume', 'Volume', 2, [
        c('volume', 'How many people took part', 'The bars under the chart show how much was traded. Moves with big volume are more believable.'),
        art('fire', 'orange', 'Breakouts need fuel', 'A jump above resistance on low volume often falls back. On high volume it’s more likely to last.')
      ]),
      L('charts-quiz', 'Charts quiz', 2, [
        quiz('What do a candle’s thin wicks show?', ['The opening price', 'The highest and lowest prices', 'The volume'], 1, 'Wicks mark how high and how low price went in that period.'),
        quiz('Price bounced up from ₱80 three times. What is ₱80?', ['Resistance', 'Support', 'A trend'], 1, 'Buyers keep stepping in there, so it’s support.'),
        quiz('Which chart is best for seeing the big direction?', ['1-minute', '1-hour', 'Weekly'], 2, 'Bigger timeframes filter out the noise.')
      ])
    ] },
    { id: 'risk', title: 'Risk first', icon: 'shield', blurb: 'The skills that keep you in the game.', lessons: [
      L('risk-scoreboard', 'The real scoreboard', 3, [
        c('scoreboard', 'Win rate isn’t the score', 'What matters is how much you make when right versus lose when wrong. Move the sliders.'),
        c('twotraders', 'Two traders', 'A wins only 4 of 10 but wins big and loses small. B wins 9 of 10, but one big loss wipes out all the wins and more.'),
        art('scale', 'green', 'Aim for wins bigger than losses', 'Risk ₱1 to make ₱2 and you can be wrong 6 times out of 10 and still come out ahead, before fees.'),
        quiz('You risk ₱100 to make ₱200 per trade and win 4 of 10. Result?', ['Down ₱200', 'Even', 'Up ₱200'], 2, '4 wins × ₱200 = ₱800. 6 losses × ₱100 = ₱600. Net +₱200 before fees.')
      ]),
      L('risk-onepct', 'The 1% rule', 3, [
        c('onepct', 'Risk 1% per trade', 'With ₱5,000, the most you lose on one trade is ₱50. Slide to change your amount.'),
        stat('90% vs 35%', 'Losing streaks happen', 'After 10 losses in a row, risking 1% per trade leaves about 90% of your money. Risking 10% leaves about 35%.'),
        quiz('You have ₱10,000 and risk 1% per trade. Most you lose on one trade?', ['₱10', '₱100', '₱1,000'], 1, '1% of ₱10,000 is ₱100.')
      ]),
      L('risk-stop', 'Stop-loss', 3, [
        art('shield', 'blue', 'Decide where you’re wrong first', 'A stop-loss is an order that sells automatically once price reaches a level you pick. In a fast drop it can fill a little lower, but it stops one bad trade from growing.'),
        art('flag', 'gray', 'Put it where your idea breaks', 'For a buy, that’s usually just below a recent dip or support level, not a random round number.'),
        art('alert', 'red', 'Never move it further away', '"It’ll come back" is how small losses become account-killers.'),
        quiz('₱5,000 account, 1% risk. You buy at ₱100 with a stop at ₱95. How much can you buy?', ['₱50 worth', '10 units (₱1,000 worth)', 'All ₱5,000'], 1, 'You risk ₱50. Each unit loses ₱5 if the stop hits, so ₱50 ÷ ₱5 = 10 units.')
      ]),
      L('risk-recovery', 'Why big losses are hard to undo', 2, [
        c('recovery', 'Losses and comebacks aren’t equal', 'Lose 50% and you need +100% just to get back to where you started.'),
        art('shield', 'green', 'Protecting money is the job', 'Professionals think first about what they could lose. Profit is what’s left after you survive.'),
        quiz('Your money drops 50%. What gain gets you back to even?', ['+50%', '+75%', '+100%'], 2, 'Half of ₱1,000 is ₱500. To get back to ₱1,000 it must double: +100%.')
      ]),
      L('risk-loans', 'Never trade borrowed money', 2, [
        c('loan', 'What a loan really does', 'A loan adds a bill you must pay whether you win or lose. Try the numbers.'),
        art('wallet', 'orange', 'The rule everyone repeats', 'Only trade money you can afford to lose. For a student that means spare savings — not tuition, rent, allowance you need, or loans.'),
        quiz('Which money is okay to trade with?', ['A loan from a friend', 'Spare savings you can afford to lose', 'This month’s tuition'], 1, 'Only money you can lose without hurting your life. Loans and needed money never qualify.')
      ])
    ] },
    { id: 'words', title: 'Words to know', icon: 'ask', blurb: 'Plain meanings for the jargon you will see in every app.', lessons: [
      L('words-price', 'Price words', 3, [
        art('coin', 'blue', 'Bid and ask', 'Bid is the highest price buyers offer. Ask is the lowest price sellers want. You buy at the ask and sell at the bid, so a new trade starts a little down.'),
        c('spread', 'Spread', 'The gap between bid and ask. Wider spread means a higher cost to get in and out. Small, quiet markets usually have wider spreads than big, busy ones.'),
        art('fire', 'orange', 'Volatility', 'How much and how fast a price moves. High volatility means bigger possible wins and losses, quickly. Crypto usually swings much more than stocks or major currencies.'),
        art('users', 'gray', 'Liquidity', 'How easily you can sell without moving the price. Popular coins are liquid. Small obscure coins may have few buyers, so you get stuck.'),
        quiz('Which describes a market that is hard to sell in?', ['High liquidity', 'Low liquidity', 'Tight spread'], 1, 'Low liquidity means few buyers, so selling can be slow or force a poor price.')
      ]),
      L('words-direction', 'Direction words', 2, [
        art('chart', 'green', 'Bullish and bearish', 'Bullish means you expect prices to rise. Bearish means you expect them to fall. These are opinions about the future, not facts.'),
        art('flag', 'blue', 'Long and short', 'Going long means buying to profit from a rise. Going short means betting on a fall, usually with borrowed money. As a beginner, stay long on spot only.'),
        quiz('A trader is bearish. What do they expect?', ['Price will rise', 'Price will fall', 'Price will stay flat'], 1, 'Bearish means expecting lower prices.')
      ]),
      L('words-orders', 'Order words', 4, [
        art('check', 'blue', 'Market order', 'Buys or sells right now at the best available price. It is fast, but you may get a slightly worse price than you saw.'),
        art('flag', 'green', 'Limit order', 'Buys or sells only at your price or better. You control the price, but it may never fill if the market does not reach it.'),
        art('shield', 'red', 'Stop-loss and take-profit', 'A stop-loss sells to cap a loss. A take-profit sells when your target is hit. Together they fix your plan before emotions get involved.'),
        art('clock', 'orange', 'Slippage', 'When your order fills at a different price than expected, usually in fast or thin markets. Stop-losses can slip too, so a loss can be a bit bigger than planned. A limit order avoids slippage, but may not fill.'),
        quiz('You want to buy only if price drops to ₱90. Which order?', ['Market order', 'Limit order at ₱90', 'Take-profit'], 1, 'A limit order waits for your price. A market order buys immediately at whatever is available.')
      ])
    ] },
    { id: 'first', title: 'Your first trades', icon: 'flag', blurb: 'From practice trade to rules, journal and bad weeks.', lessons: [
      L('first-practice', 'Your first practice trade', 4, [
        art('chart', 'blue', 'Step 1: pick one market', 'Choose one big coin, like Bitcoin, on a paper trading account. Watching one market teaches more than jumping between ten.'),
        art('flag', 'green', 'Step 2: write the plan first', 'Before buying, write three prices: entry, stop-loss and target. Example: buy ₱100, stop ₱95, target ₱110. That risks ₱5 to try for ₱10.'),
        art('scale', 'orange', 'Step 3: size it', 'Use the risk calculator so a stop-out costs about 1% of your pretend money. Then place the buy and the stop together.'),
        art('receipt', 'gray', 'Step 4: leave it and log it', 'Let the stop or target do its job. Afterwards, record the result and whether you followed your plan. Do this 30 times.'),
        quiz('Your plan says buy ₱100, stop ₱95, target ₱110. The reward-to-risk ratio?', ['1 to 1', '2 to 1', '3 to 1'], 1, 'Risk ₱5 to gain ₱10: you can win twice what you risk.')
      ]),
      L('first-plan', 'Your one-page trading plan', 3, [
        art('book', 'blue', 'Rules beat feelings', 'A plan is a few written rules you follow even when you are scared or excited. Write it once, on a calm day.'),
        art('check', 'green', 'What to write down', 'Which market. When you buy. Where your stop goes. How much you risk (1%). When you stop for the day. What you will never do (loans, leverage).'),
        art('shield', 'orange', 'Change rules only after a calm review', 'Edit rules after reviewing your journal, not in the middle of a losing trade. Mid-trade changes are usually driven by emotion.'),
        quiz('When is the best time to change your trading rules?', ['Right after a loss', 'During a trade', 'After reviewing your journal, when calm'], 2, 'Rules changed in the heat of the moment tend to be emotional, not smart.')
      ]),
      L('first-journal', 'Reading your journal numbers', 3, [
        art('receipt', 'blue', 'Win rate', 'Wins divided by trades. 12 wins in 30 trades is 40%. On its own it says little. It only matters with how big wins and losses are.'),
        art('scale', 'green', 'Average per trade', 'Total profit divided by trades. If it is positive after 30 or more trades, your rules may have an edge. If negative, change something before real money.'),
        art('check', 'orange', 'Rule-following', 'If you followed your rules only 5 of 10 times, the results tell you little about the plan. Fix discipline first, then judge the plan.'),
        quiz('After 30 trades your average per trade is −₱12. What next?', ['Add real money', 'Review and fix the plan before real money', 'Trade bigger to catch up'], 1, 'A negative average means the rules are not working yet. Real money would likely lose too.')
      ]),
      L('first-streak', 'After a losing streak', 3, [
        art('brain', 'red', 'Streaks are normal', 'Even a decent plan can lose five in a row. This is why risk is 1% per trade: five losses cost about 5%, not your whole account.'),
        art('clock', 'gray', 'Step away first', 'Stop for the day, or a few days. Fear and anger make bad trades. Nothing is lost by waiting.'),
        art('book', 'green', 'Then review, don’t chase', 'Read your journal: did you follow your rules? If yes, it may be normal bad luck. If no, fix that. Never trade bigger to win it back.'),
        quiz('You lost 4 trades in a row following your rules. Best response?', ['Double your size', 'Pause and review the journal', 'Switch strategy every trade'], 1, 'You followed the rules, so pause and use the journal to check the plan still makes sense. Chasing makes streaks worse.')
      ])
    ] },
    { id: 'crypto', title: 'Crypto in the Philippines', icon: 'coin', blurb: 'How crypto works and where it’s legal to trade it.', lessons: [
      L('crypto-what', 'What crypto is', 2, [
        art('coin', 'orange', 'Digital money, no bank in the middle', 'Coins like Bitcoin live on blockchains: public records kept by thousands of computers.'),
        art('coin', 'blue', 'The main kinds', 'Bitcoin (BTC) is the original. Ethereum (ETH) runs apps. Stablecoins like USDT aim to stay at $1. Thousands of small coins exist, and most fail.'),
        stat('24/7', 'It never closes', 'Crypto trades all day, every day. Prices can swing 10% while you sleep.'),
        quiz('Which is true about crypto markets?', ['They close at night', 'They trade all day, every day', 'They close on weekends'], 1, 'There is no closing bell, so prices can move while you sleep.')
      ]),
      L('crypto-exchange', 'Exchange vs wallet', 3, [
        art('phone', 'blue', 'An exchange is where you buy', 'Apps like GCrypto in GCash, PDAX, Maya and Coins.ph let you buy crypto with pesos. They hold the coins for you.', ['vasp-list']),
        art('key', 'orange', 'A wallet is where you hold it yourself', 'A self-custody wallet gives you a 12–24 word recovery phrase. Whoever has those words owns the coins.'),
        art('lock', 'gray', 'Not your keys, not your coins', 'If an exchange freezes or fails, coins kept there can get stuck. Small learning amounts are fine on a licensed app.'),
        quiz('Someone gets your recovery phrase. What can they do?', ['Nothing', 'Take your coins', 'Only look at your balance'], 1, 'Whoever has the words controls the wallet. Never share them.')
      ]),
      L('crypto-spot', 'Spot vs futures', 2, [
        art('coin', 'green', 'Spot: you own the coin', 'Pay ₱1,000, get a bit less than ₱1,000 of Bitcoin after the spread. If it drops 20% you have about ₱800. Nothing forces you to sell, but there’s no promise it comes back.'),
        art('fire', 'red', 'Futures: bets with leverage', 'Futures let you bet up or down with borrowed money. A small move can wipe you out automatically ("liquidation"). Skip them while learning.'),
        quiz('What is “liquidation”?', ['A fee for selling', 'Your leveraged position is closed automatically after losses', 'Turning coins into pesos'], 1, 'With leverage, the platform closes your position when losses eat your deposit.')
      ]),
      L('crypto-stable', 'Stablecoins', 2, [
        art('coin', 'green', 'Aim for a steady price', 'Stablecoins like USDT and USDC try to track one US dollar. People use them to park money between trades.'),
        art('alert', 'orange', 'Stable is not safe', 'A stablecoin can lose its peg (drop below $1), or its issuer can fail. Also, the dollar-peso rate still changes, so your peso value moves.'),
        quiz('Why can a stablecoin still cost you pesos?', ['The peso-dollar rate changes', 'Stablecoins have no fees', 'They are always insured'], 0, 'Even a perfect $1 coin is worth more or fewer pesos as the exchange rate moves.')
      ]),
      L('crypto-dca', 'Buying slowly vs trading', 3, [
        art('clock', 'blue', 'Dollar-cost averaging', 'Buy the same small peso amount on a schedule, like ₱200 every month, whatever the price. Only use spare money. It avoids guessing the perfect moment.'),
        art('alert', 'orange', 'Not a safety net', 'Buying slowly does not stop a falling price. It can still lose money. It only spreads out your entry points.'),
        art('scale', 'gray', 'Different jobs', 'Trading tries to profit from price swings, with active decisions and stops. Slow buying is a long-term habit with fewer decisions.'),
        quiz('You buy ₱200 of a coin every month. What does that spread?', ['Your entry prices over time', 'Your risk, down to zero', 'Your fees, down to zero'], 0, 'It spreads when you buy, not whether the coin can fall.')
      ]),
      L('crypto-legal', 'What’s legal in the Philippines', 3, [
        art('bank', 'blue', 'Use a BSP-registered app', 'The Bangko Sentral licenses crypto exchanges (VASPs). PDAX (which powers GCrypto in GCash), Maya and Coins.ph are on its list. Check the BSP list and SEC advisories before you sign up.', ['vasp-list', 'bsp', 'sec-ph']),
        art('alert', 'red', 'Offshore exchanges are being blocked', 'Since July 2025 the SEC requires crypto platforms to register. It named OKX, Bybit, KuCoin, MEXC, Bitget, Kraken and others as unregistered, and telcos blocked some.', ['sec-casp', 'sec-flag10', 'telco-block']),
        art('shield', 'orange', 'Why it matters to you', 'If an unregistered platform freezes your money, no Philippine regulator can help you get it back.', ['bsp-warning']),
        quiz('Before signing up to a crypto app, what should you check?', ['Its ads on social media', 'The BSP list and SEC advisories', 'How many friends use it'], 1, 'Official lists and advisories are the checks that matter. They change, so look every time.')
      ])
    ] },
    { id: 'forex', title: 'Forex in the Philippines', icon: 'globe', blurb: 'How currency trading works, and the legal problem here.', lessons: [
      L('forex-what', 'What forex is', 3, [
        c('pair', 'Currencies trade in pairs', 'EUR/USD at 1.0800 means 1 euro costs 1.08 US dollars. You’re betting one currency gets stronger than the other.'),
        art('globe', 'blue', 'The biggest market in the world', 'Trillions of dollars change hands every day, mostly banks and funds. Regular traders are a tiny slice.', ['babypips']),
        art('chart', 'gray', 'Pips', 'A pip is a tiny price step, usually 0.0001 (0.01 for yen pairs). EUR/USD moving from 1.0800 to 1.0850 is a 50-pip move.'),
        quiz('EUR/USD moves from 1.0800 to 1.0830. How many pips?', ['3', '30', '300'], 1, 'One pip is 0.0001. A move of 0.0030 is 30 pips.')
      ]),
      L('forex-hours', 'When forex moves (PH time)', 2, [
        c('sessions', 'It runs Monday morning to Saturday morning', 'In Philippine time, forex opens around 5–6am Monday and closes around 5–6am Saturday.'),
        art('clock', 'orange', 'The busiest hours', 'When London and New York overlap: roughly 8pm to 1am Philippine time, shifting an hour when those countries change their clocks.'),
        quiz('In Philippine time, when is forex busiest?', ['Early morning', 'Late evening, when London and New York overlap', 'Weekends'], 1, 'The overlap is roughly 8pm to 1am. Weekends are closed.')
      ]),
      L('forex-legal', 'The legal problem in the Philippines', 3, [
        art('alert', 'red', 'The SEC calls it illegal', 'The SEC has warned for years that forex trading through unregistered brokers is illegal here. In 2026 it named Exness and HFM.', ['sec-forex-2018', 'sec-forex-2026']),
        art('lock', 'orange', 'What that means for you', 'A license from another country doesn’t count here. If an unregistered broker keeps your money, you may never get it back.', ['sec-forex-2026']),
        art('book', 'green', 'Our advice', 'Learn forex ideas and practice with fake money for free, but don’t send real money to a forex broker from the Philippines.'),
        quiz('Your broker has a foreign license. Is that enough in the Philippines?', ['Yes, any license works', 'No, check the SEC first', 'Yes, if it has good reviews'], 1, 'A foreign license doesn’t replace Philippine registration.')
      ])
    ] },
    { id: 'nfts', title: 'NFTs', icon: 'image', blurb: 'What they are and why beginners should skip them.', lessons: [
      L('nfts-what', 'What an NFT is', 2, [
        art('image', 'blue', 'A receipt on a blockchain', 'An NFT is a token that points to a digital item, like an image or a game character. Owning it rarely means owning the image or its rights. It’s worth only what the next buyer will pay.'),
        art('users', 'gray', 'Hard to sell', 'Each NFT is unique, so there may be nobody willing to buy yours at any price.'),
        quiz('Why can an NFT be hard to sell?', ['Fees are always huge', 'Each one is unique, so buyers may not exist', 'The law bans selling'], 1, 'Unique items have thin demand, so there may be no buyer.')
      ]),
      L('nfts-axie', 'What happened with Axie', 3, [
        stat('−99%', 'A token that collapsed', 'SLP, Axie Infinity’s reward token, lost over 99% of its peak value.', ['axie']),
        art('alert', 'red', 'Filipino players were hit hard', 'Many Filipinos earned from Axie during the pandemic. When prices crashed in 2022, that income vanished, and a $600M+ hack froze withdrawals.', ['axie', 'ronin']),
        art('shield', 'green', 'Should you trade NFTs?', 'Not as a beginner. Many collections lost almost all their value, and they’re hard to sell. Learn on markets that are easier to exit.', ['axie']),
        quiz('Why did Axie income disappear for many Filipinos?', ['The game was banned', 'The token lost over 99% of its value', 'Players got bored'], 1, 'The reward token collapsed in value, and income that depended on it went with it.')
      ])
    ] },
    { id: 'mind', title: 'Mind and scams', icon: 'brain', blurb: 'Beat your own brain and the people trying to rob you.', lessons: [
      L('mind-emotions', 'Your brain vs the market', 3, [
        c('emotions', 'The emotion cycle', 'People buy when excited near the top and sell in panic near the bottom: the opposite of what makes money.'),
        art('fire', 'orange', 'FOMO', 'Fear of missing out. A coin is up 40% and everyone’s posting about it. That’s usually when late buyers get stuck.'),
        art('brain', 'red', 'Revenge trading', 'After a loss you trade bigger to win it back. It turns one loss into ten. Close the app for the day.'),
        quiz('You lose ₱200 and feel like doubling your next trade. Best move?', ['Double it', 'Stop for the day', 'Borrow to trade bigger'], 1, 'Revenge trading turns one loss into many. Step away.')
      ]),
      L('mind-journal', 'Why every trader keeps a journal', 2, [
        art('book', 'blue', 'Your memory lies', 'You remember wins and forget losses. A journal shows your real win rate, average win and loss, and whether you followed your rules.'),
        art('receipt', 'green', 'Use the TradeHow journal', 'Log every practice trade in Tools. Your Path uses it to check whether you may be ready for real money.'),
        quiz('Best thing to log besides profit or loss?', ['Whether you followed your rules', 'Your mood only', 'Nothing else'], 0, 'Following rules is something you control. Results alone can be luck.')
      ]),
      L('mind-pig', 'Romance and "mentor" scams', 3, [
        art('users', 'red', 'How it starts', 'A friendly stranger messages you on social media, a dating app or by "wrong number". They build trust for days or weeks, then mention easy trading profits.'),
        art('phone', 'orange', 'The fake platform', 'They send you to a website or app that shows growing profits. Small withdrawals may work at first. Then you are pushed to deposit much more.'),
        art('alert', 'red', 'The trap closes', 'When you try to withdraw a large amount you are told to pay "tax" or "fees". Stop. No real platform makes you pay to take your own money.'),
        quiz('A new online friend keeps pushing you to deposit on their trading site. This is…', ['A friendly tip', 'A classic scam pattern', 'Normal broker help'], 1, 'Trust built first, a fake platform second, and growing deposits third is the usual pattern.')
      ]),
      L('mind-doubling', 'Doubling and group-chat schemes', 3, [
        art('alert', 'red', '"Double your money" offers', 'Anyone offering fixed high returns, or "invest ₱5,000 get ₱10,000 in a week", is running a scam or pyramid. Old investors are paid with new investors’ money.', ['sec-ph']),
        art('users', 'orange', 'Signal groups only show wins', 'Telegram and Facebook groups sell "signals" with screenshots of wins. Screenshots are easy to fake. Winners are shown, losers are deleted. Learn to decide yourself.'),
        art('check', 'green', 'Safe habits', 'Never send money to a person. Check any company with the SEC. If it sounds too good, tell a trusted adult before you pay anything.', ['sec-ph']),
        quiz('Which is a red flag?', ['Fixed weekly returns', 'A clear written risk warning', 'A regulator-registered company'], 0, 'No honest trader can promise fixed returns in a risky market.')
      ]),
      L('mind-scams', 'Fake apps, stolen codes and recovery scams', 3, [
        art('phone', 'orange', 'Fake apps and links', 'Download apps only from the official store, check the developer name, and never log in through links in texts or chats.'),
        art('key', 'red', 'Nobody real asks for your OTP or recovery phrase', 'Not support staff, not the exchange, not GCash. Sharing them hands over your money.'),
        art('alert', 'orange', 'Recovery scams', 'After a scam, "agents" offer to get your money back for a fee. That’s a second scam. Report to the SEC or the CICC hotline 1326 instead.', ['sec-ph', 'cicc']),
        quiz('Someone from "GCash support" messages you and asks for your OTP. What do you do?', ['Send it so they can help', 'Refuse, and contact GCash only through the app', 'Send it if they know your name'], 1, 'Real support never asks for your OTP. Scammers often know your name already.')
      ]),
      L('mind-records', 'Fees, records and taxes', 3, [
        art('receipt', 'blue', 'Know the fee page', 'Every app charges something: trading fees, spreads, cash-in or withdrawal fees. Read the app’s fee page before you deposit, because rules and prices change.'),
        art('book', 'gray', 'Keep your records', 'Save screenshots or exports of deposits, trades and withdrawals. Your journal plus these records help if you ever need to explain your numbers.'),
        art('alert', 'orange', 'Taxes may apply', 'Gains can be taxable, and the rules differ by product and change over time. Check the BIR website or ask a tax professional before relying on profits.'),
        quiz('Before depositing in a new app, what should you read first?', ['Its fee page', 'Only the ads', 'Social media comments'], 0, 'Fees and spreads decide how much of any profit you keep.')
      ])
    ] }
  ];

  const guides = [
    { id: 'practice', title: 'Practice with fake money (free)', icon: 'chart', blurb: 'Build skill before risking a peso.', steps: [
      S('Make a free TradingView account', 'It has free charts for crypto, forex and stocks.', ['tradingview']),
      S('Turn on Paper Trading', 'Open any chart, open the trading panel at the bottom and choose Paper Trading. You get pretend money.'),
      S('Use a realistic balance', 'Set the pretend balance close to what you’d really use, not $100,000. Practice should feel real.'),
      S('Use your real rules', '1% risk, a stop-loss on every trade, no leverage.'),
      S('Log every trade in TradeHow', 'Use the journal in Tools and mark each one "Practice".')
    ] },
    { id: 'crypto-account', title: 'Open a crypto account (BSP-registered)', icon: 'phone', blurb: 'The safe way to buy your first crypto.', steps: [
      S('Pick a BSP-registered app', 'Options include GCrypto in GCash (run with PDAX), PDAX, Maya and Coins.ph. Check the BSP list and SEC advisories first; they change.', ['vasp-list', 'bsp', 'sec-ph']),
      S('Check the news on your pick', 'In October 2026 Coins.ph said its BSP license was intact after reports of possible revocation. Search for recent news before you deposit.', ['coinsph-2026']),
      S('Download from the official store only', 'Check the developer name. Copycat scam apps exist.'),
      S('Verify your identity', 'Most apps require you to be 18 or older — check the app’s sign-up rules. You’ll need a valid government ID and a selfie. This "KYC" step is normal and required.'),
      S('Turn on two-step login', 'Use an authenticator app if offered. Never share the codes with anyone.'),
      S('Cash in a small amount', 'Start with an amount you could lose without it hurting, like ₱500.'),
      S('Do one tiny buy and one tiny sell', 'See the fees and spread for real before any serious trade.')
    ] },
    { id: 'security', title: 'Lock down your accounts', icon: 'lock', blurb: 'Ten minutes that protect everything.', steps: [
      S('Use a different password for every app', 'A password manager makes this easy.'),
      S('Use an authenticator app', 'It’s safer than SMS codes, which can be stolen through SIM swaps.'),
      S('Secure your email', 'Whoever controls your email can reset your trading accounts.'),
      S('Turn on login and withdrawal alerts', 'You’ll know right away if someone else gets in.'),
      S('Double-check every address', 'When sending crypto, check the address and the network twice. Mistakes can’t be undone.')
    ] },
    { id: 'wallet', title: 'Wallets and recovery phrases', icon: 'key', blurb: 'When you need one, and how not to lose it.', steps: [
      S('You don’t need one on day one', 'Small learning amounts can stay on a BSP-registered app.'),
      S('Hot vs cold', 'A hot wallet is an app on your phone. A cold wallet is a device kept offline: safer for bigger amounts.'),
      S('Write the recovery phrase on paper', 'Twice, kept in two safe places. Never photograph it, store it online, or type it into a website.'),
      S('Test with a tiny amount first', 'Send a small amount and confirm it arrives before moving more. Use the same network on both sides.')
    ] },
    { id: 'forex-safe', title: 'Forex: the safe way to learn', icon: 'globe', blurb: 'Learn it without breaking the rules.', steps: [
      S('Learn the ideas in TradeHow and Babypips', 'Both are free.', ['babypips']),
      S('Practice on TradingView paper trading', 'Forex pairs are available with pretend money.', ['tradingview']),
      S('Don’t fund an unregistered broker', 'The SEC has flagged many popular brokers. If something goes wrong, you may not get your money back.', ['sec-forex-2026']),
      S('Check any platform with the SEC', 'Look up the company in the SEC’s advisories before trusting it.', ['sec-ph'])
    ] },
    { id: 'place-trade', title: 'Place a practice trade, step by step', icon: 'chart', blurb: 'Buy and protect it on a paper account.', steps: [
      S('Open one chart', 'Pick one coin or pair on your paper trading account.', ['tradingview']),
      S('Find your stop spot first', 'Look for a recent dip or support level. Your stop goes just below it.'),
      S('Write entry, stop and target', 'Example: entry ₱100, stop ₱95, target ₱110. Keep it on paper or in your journal note.'),
      S('Size it with the risk calculator', 'Open Tools and risk about 1% of your pretend money.'),
      S('Place the buy and the stop together', 'Use a limit order if you want a set price, a market order if you want it right now.'),
      S('Walk away', 'Do not move the stop further away. Let the stop or target close it.'),
      S('Log it', 'Record result, risk, and whether you followed your plan.')
    ] },
    { id: 'plan-page', title: 'Write your one-page plan', icon: 'book', blurb: 'Rules you decide on a calm day.', steps: [
      S('Choose your market', 'One market only, for example spot Bitcoin on a BSP-registered app.'),
      S('Set your risk', '1% of your money per trade, and a daily stop (for example, two losses and you quit for the day).'),
      S('Write your entry rule', 'In plain words: what must you see on the chart before you buy?'),
      S('Write your exit rules', 'Where the stop goes, and what makes you take profit.'),
      S('List your never-dos', 'No loans, no leverage, no trading angry, no moving stops further away.'),
      S('Review weekly', 'Read your journal once a week. Change the plan only after the review.')
    ] },
    { id: 'losing-streak', title: 'After a losing streak', icon: 'brain', blurb: 'A short reset checklist.', steps: [
      S('Close the app', 'Take at least a day. Waiting costs nothing.'),
      S('Check your size', 'Did you risk more than 1%? Fix that first.'),
      S('Read your journal', 'Mark the trades where you broke your own rules.'),
      S('Go back to practice if needed', 'If real losses scare you, trade on paper again until you are calm.'),
      S('Never borrow to recover', 'No loans, no extra savings you need, no leverage to win it back.')
    ] },
    { id: 'first-trade', title: 'Before your first real trade', icon: 'flag', blurb: 'A checklist. Every box, every time.', steps: [
      S('Finished Start here, Charts 101 and Risk first', 'The Path tracks this for you.'),
      S('Logged 30+ practice trades', 'And followed your rules on at least 8 out of 10.'),
      S('It’s spare savings', 'Not loans, not tuition, not money you need this month.'),
      S('Know your entry, stop-loss and target', 'Before you tap buy, not after.'),
      S('Size it with the risk calculator', 'So one loss costs about 1% of your money.'),
      S('Spot only, BSP-registered app', 'No leverage, no offshore platforms.')
    ] },
    { id: 'scam-check', title: 'Is it a scam? 10-second check', icon: 'alert', blurb: 'If any of these is true, stop.', steps: [
      S('Promises fixed or guaranteed returns', 'Real trading has no guarantees.'),
      S('They contacted you first', 'On Facebook, Telegram, Viber or a dating app.'),
      S('A platform you’ve never heard of', 'Especially one only they can "help" you use.'),
      S('Pressure to hurry', '"Slots are limited", "today only".'),
      S('They ask for your OTP, password or recovery phrase', 'No real company ever asks.'),
      S('You must pay a "fee" or "tax" to withdraw', 'Don’t pay: your money is likely already gone. Report it to the SEC, or the CICC hotline 1326.', ['sec-ph', 'cicc'])
    ] }
  ];

  const path = [
    { id: 'learn', title: 'Learn the basics', free: true, b: 'Finish Start here, Charts 101 and Risk first. Costs nothing.' },
    { id: 'practice', title: 'Practice with fake money', free: true, b: 'Log 30+ practice trades in the journal, follow your rules on 8 of 10, and come out ahead on average.' },
    { id: 'small', title: 'Go small with real money', free: false, b: 'Spare savings only, never loans. Spot only on a BSP-registered app, 1% risk per trade. Log 30 real trades.' },
    { id: 'grow', title: 'Grow slowly', free: false, b: 'Only after 3+ months of real results that are ahead overall. Add money from savings, never borrowed.' }
  ];

  const markets = {
    labels: { legal: 'Legal protection in PH', small: 'Start with little money', calm: 'Calmer prices', exit: 'Easy to sell anytime' },
    rows: [
      { name: 'Crypto (spot, BSP-registered app)', verdict: 'Best fit, after practice', note: 'Legal on BSP-registered apps, starts at a few hundred pesos, but prices swing hard.', scores: { legal: 3, small: 5, calm: 1, exit: 4 } },
      { name: 'Forex', verdict: 'Learn it, don’t fund it', note: 'SEC says unregistered brokers are illegal here, and leverage is the norm.', scores: { legal: 1, small: 3, calm: 3, exit: 5 } },
      { name: 'NFTs', verdict: 'Skip for now', note: 'Many lost nearly all their value and are hard to sell.', scores: { legal: 1, small: 2, calm: 1, exit: 1 } },
      { name: 'PH stocks (for comparison)', verdict: 'Safest, slower', note: 'SEC-licensed local brokers; not covered in depth here.', scores: { legal: 5, small: 4, calm: 4, exit: 3 } }
    ],
    pick: 'For you: learn and practice for free here first. If your practice numbers hold up, start small with spot crypto on a BSP-registered app. Skip forex brokers and NFTs for now.'
  };

  window.KITA = { home, courses, guides, path, markets, sources };
})();
