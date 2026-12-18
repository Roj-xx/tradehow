(function () {
  const art = (icon, tone, t, b, src) => ({ t, b, v: 'art', icon, tone, ...(src && { src }) });
  const stat = (n, t, b, src) => ({ t, b, v: 'stat', n, ...(src && { src }) });
  const quiz = (q, o, a, why) => ({ t: q, b: why, v: 'quiz', q, o, a, why });
  const go = (card, href, label) => ({ ...card, go: { href, label } });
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
        c('leverage', 'How far until you’re wiped out?', 'At 10×, a 10% move against you wipes out your money. At 100×, just 1%. Fees and platform rules usually close you out even sooner. Slide to see.'),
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
    { id: 'trend', title: 'Trend analysis', icon: 'chart', blurb: 'Trends, lines, averages, patterns and volume, with honest odds.', lessons: [
      L('trend-structure', 'Trend structure', 3, [
        c('trendstruct', 'Highs and lows tell the story', 'Look at swing points, not single candles. Higher highs and higher lows make an uptrend. Lower highs and lower lows make a downtrend. Neither means sideways. Tap the three views.'),
        art('flag', 'blue', 'Read the last swing', 'A trend is only called over once it breaks its own pattern, such as an uptrend making its first lower low. By then part of the move is gone. Late confirmation is normal.'),
        art('alert', 'orange', 'Trends fail, so plan for it', 'Trends stall and reverse all the time. A chart gives odds, never promises. Put your stop-loss just beyond the last swing low, and size the trade so a loss costs about 1% of your money.'),
        quiz('Price makes a higher high, then a higher low, then another higher high. What is it?', ['Downtrend', 'Uptrend', 'Sideways range'], 1, 'Each peak and each dip is higher than the one before: an uptrend.')
      ]),
      L('trend-lines', 'Trendlines and channels', 3, [
        c('trendline', 'Draw the line through the lows', 'In an uptrend, connect the dips that held. Tap Channel to add a parallel line along the highs, then Break to see price close below the line.'),
        art('chart', 'blue', 'Two touches draw it, three prove it', 'A line needs two touches; each extra touch makes more traders watch it. Draw it by eye, not by forcing every wick to fit. Lines are rough zones, not exact prices.'),
        art('alert', 'orange', 'Lines break, and sometimes come back', 'A break can be real or a quick fake. Wait for a candle to close beyond the line before you believe it. Keep the stop-loss just under the line, and risk no more than 1% per trade.'),
        quiz('Price closes clearly below a rising trendline. What does that suggest?', ['The uptrend may be weakening', 'Price must now fall to zero', 'The line was surely drawn wrong'], 0, 'A close below the line is a warning, not a guarantee. Price can still bounce back.')
      ]),
      L('trend-ma', 'Moving averages', 3, [
        c('ma', 'The average smooths the noise', 'A moving average is the average closing price over a set number of recent days, such as 20 or 50. Slide the fast average and watch where the two cross. Faster averages react sooner but give more false alarms.'),
        art('clock', 'gray', 'Averages always lag', 'An average is built from old prices, so it turns after price does. A crossover tells you a move began a while ago. That delay is the price of fewer false alarms.'),
        art('alert', 'orange', 'Crossovers fail in sideways markets', 'When price chops sideways, the averages cross back and forth and each signal loses a little. No setting works every time. Keep a stop-loss and 1% risk per trade whatever the averages say.'),
        quiz('A fast average crosses above a slow one. What is true about that signal?', ['It predicts the future', 'It comes after price already turned', 'It never fails'], 1, 'Averages use past prices, so signals arrive late. Late can still be useful, but it is not a prediction.')
      ]),
      L('trend-flip', 'Support and resistance flips', 3, [
        c('srflip', 'Old ceiling, new floor', 'A level that stopped price several times is resistance. Once price closes clearly above it, traders often treat the same level as support. Tap the three steps.'),
        art('users', 'blue', 'Why the flip happens', 'Traders who missed the move wait for a pullback to the old level to buy. Others who sold there earlier may buy back in. Many orders bunch up at that price.'),
        art('alert', 'orange', 'Sometimes it just falls through', 'Flips are common, not guaranteed. If price drops back below the level, the idea was wrong. Accept the small loss at a stop-loss placed just beyond the level, with risk kept at 1%.'),
        quiz('Price breaks above resistance, falls back to that level and bounces. The old resistance now acts as…', ['Support', 'Resistance again', 'Nothing, levels vanish'], 0, 'Old resistance that holds from above is called a flip: it now acts as support.')
      ]),
      L('trend-breakout', 'Breakouts and fake breakouts', 3, [
        c('breakout', 'Real or fake?', 'A breakout is price closing beyond a level. A fake breakout pokes through, then closes back inside. Toggle both to compare what the candles do next.'),
        art('check', 'green', 'Ways to filter fakes', 'Wait for a candle to close beyond the level, look for rising volume, and watch for a retest that holds. These raise the odds a little. None of them removes fakes.'),
        art('alert', 'orange', 'Fakes catch everyone', 'Experienced traders get caught by fake breakouts too. Put your stop-loss back inside the old range so a fake costs a small, planned loss. Never chase a breakout with more than 1% at risk.'),
        quiz('Price pokes above resistance, then closes back below it. This is called…', ['A fake breakout', 'A confirmed breakout', 'A gap'], 0, 'Price left the range, then returned: a fake (or false) breakout.')
      ]),
      L('trend-range', 'Ranges and consolidation', 3, [
        c('range', 'When price goes nowhere', 'A range is price bouncing between a floor and a ceiling. It is a pause, not a trend. Tap Range ends to see how one can break.'),
        art('scale', 'gray', 'Be patient inside the box', 'In the middle of a range there is no edge, so beginners tend to overtrade. Near an edge, a stop-loss can sit close, which keeps the risk small.'),
        art('alert', 'orange', 'Ranges break both ways', 'A range can end up or down, and early breaks are often fake. Wait for a close outside the box, put the stop-loss back inside, and risk about 1%. Doing nothing is a valid position.'),
        quiz('Where is a new trade usually weakest inside a range?', ['Near the bottom', 'In the middle', 'Near the top'], 1, 'In the middle, a close stop is easily hit and a far one costs too much, so the risk is poorly placed.')
      ]),
      L('trend-reversal', 'Reversal patterns', 3, [
        c('reversal', 'Tops, bottoms and shoulders', 'Reversal patterns try to spot a trend ending. Pick double top, double bottom or head and shoulders. Traders wait for the neckline to break, not just for the shape.'),
        art('flag', 'blue', 'Confirmation comes late', 'Waiting for the neckline break means you miss the first part of the turn, but it avoids many patterns that never finish. Some traders also wait for a retest of the neckline.'),
        art('alert', 'orange', 'Most look better afterwards', 'Patterns are easy to spot on old charts and hard to trust live. Many never complete, or fail after the break. Put the stop-loss beyond the pattern and keep the loss to 1%.'),
        quiz('In a double top, what do traders usually wait for?', ['A third peak', 'A close below the neckline', 'Price touching the first top again'], 1, 'A close below the dip between the two tops shows sellers took control.')
      ]),
      L('trend-continuation', 'Continuation patterns', 3, [
        c('continuation', 'Pauses inside a trend', 'Flags and triangles are short pauses where price tightens before often moving on. Switch between a bull flag, an ascending triangle and a symmetrical triangle.'),
        art('clock', 'gray', 'Look for the squeeze', 'As the swings shrink, pressure builds and a breakout usually follows. It can go either way, especially from a symmetrical triangle. Wait for a close outside the lines.'),
        art('alert', 'orange', 'They fail too', 'Continuation is a lean, not a rule. If price breaks the other way, leave at your stop-loss, set just beyond the pattern. Skip trades where that stop is too far to size for a 1% loss.'),
        quiz('A bull flag usually shows…', ['A sharp fall, then a rebound', 'A sharp rise, a small drift down, then a possible break up', 'Price moving sideways forever'], 1, 'The sharp rise is the pole, the small drift down is the flag, and the break upward is the signal.')
      ]),
      L('trend-volume', 'Volume confirms the move', 3, [
        c('volconfirm', 'Do many agree?', 'Volume shows how much was traded. A breakout on big volume means many traders joined in. The same move on thin volume is less convincing. Toggle the two cases.'),
        art('users', 'blue', 'Volume is a clue, not proof', 'High volume raises the odds a move lasts but does not guarantee it. A huge burst can also mark a final push at a top. Compare with recent days of the same asset.'),
        art('alert', 'orange', 'Plan for it to fail', 'Even breakouts on strong volume fail sometimes. Whatever the volume, keep the stop-loss beyond the level and your risk at 1% of your account. Volume helps pick trades; risk rules protect you.'),
        quiz('A breakout happens on much lower volume than usual. How should you see it?', ['As extra convincing', 'As less convincing', 'Volume does not matter'], 1, 'Few traders took part, so the move is less trustworthy and more likely to fade.')
      ]),
      L('trend-timeframes', 'Multiple timeframes', 3, [
        c('mtf', 'Zoom out before you zoom in', 'Switch between the weekly and daily views. Up close the last weeks look like a downtrend, but the weekly chart shows only a dip inside a bigger uptrend.'),
        art('clock', 'gray', 'Top-down order', 'Check the bigger timeframe for direction, then a smaller one for timing. Trading with the bigger trend means fewer fights. Skip 1-minute charts: they are mostly noise.'),
        art('alert', 'orange', 'Charts can disagree', 'Timeframes often point different ways, and that is normal. When they clash, use a smaller position or stay out. The stop-loss and 1% rule stay the same on every timeframe.'),
        quiz('The weekly chart is rising and the 15-minute chart is falling. What does that usually mean?', ['The weekly trend has ended', 'A small dip inside a bigger uptrend', 'Both charts are wrong'], 1, 'Different zoom levels show different trends. The short fall can be a dip inside the larger rise.')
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
        art('bank', 'blue', 'Use a BSP-registered app', 'The Bangko Sentral licenses crypto exchanges, called VASPs (virtual asset service providers). PDAX (which powers GCrypto in GCash), Maya and Coins.ph are on its list. Check the BSP list and SEC advisories before you sign up.', ['vasp-list', 'bsp', 'sec-ph']),
        art('alert', 'red', 'Offshore exchanges are being blocked', 'Since July 2025 the SEC requires crypto platforms to register. It named OKX, Bybit, KuCoin, MEXC, Bitget, Kraken and others as unregistered, and telcos blocked some.', ['sec-casp', 'sec-flag10', 'telco-block']),
        art('shield', 'orange', 'Why it matters to you', 'If an unregistered platform freezes your money, Philippine regulators may not be able to help you get it back.', ['bsp-warning']),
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
    { id: 'styles', title: 'Trading styles and products', icon: 'scale', blurb: 'Day trading, copy trading, futures, options and more, with an honest verdict on each.', lessons: [
      L('styles-invest-trade', 'Investing vs trading', 3, [
        art('clock', 'gray', 'Investing: own it for years', 'Investors buy things like businesses or funds and hold for years, aiming for slow growth. They accept ups and downs along the way. It takes patience more than screen time.'),
        art('chart', 'blue', 'Trading: profit from price swings', 'Traders buy and sell over minutes to months to profit from movement. That means more decisions, more fees and more ways to be wrong. Most of the skill is limiting losses.'),
        art('shield', 'green', 'Our verdict: investing first', 'For most beginners, steady investing with spare money beats frequent trading. Practicing trading on paper is fine for learning. Neither style promises a profit.'),
        quiz('Which is closer to investing?', ['Buying a fund and holding it for years', 'Buying and selling within minutes', 'Using leverage to magnify moves'], 0, 'Investing means holding for the long term. The other two are trading styles.')
      ]),
      L('styles-day', 'Day trading', 3, [
        art('clock', 'blue', 'Open and close the same day', 'A day trader closes every trade before the day ends, so nothing is held overnight. That means many quick decisions and a lot of screen time.'),
        stat('97%', 'Most day traders lose', 'In a study in Brazil, 97% of people who day traded for 300 or more days lost money.', ['brazil']),
        art('shield', 'orange', 'Our verdict: very hard', 'Fees, spreads and stress eat small profits. Practice on a demo account and track your results honestly before you even think about real money. It is not a shortcut to getting rich.'),
        quiz('A day trader…', ['Holds trades for years', 'Closes trades before the day ends', 'Never uses a stop-loss'], 1, 'Day trading means opening and closing within the same day.')
      ]),
      L('styles-swing', 'Swing trading', 3, [
        art('chart', 'blue', 'Ride a move for days or weeks', 'A swing trader holds from a few days to a few weeks, aiming to catch one swing within a trend. Fewer trades means fewer fees and less screen time.'),
        art('alert', 'orange', 'Overnight and weekend risk', 'Prices can jump while you sleep or while a market is closed, and a stop-loss may not fill at your price. Size positions so a bad jump is still survivable.'),
        art('check', 'green', 'Our verdict: the friendliest style', 'It suits a student with classes: you can check once or twice a day. It still loses money without rules, so practice first and risk about 1% per trade.'),
        quiz('Why can swing trading suit a busy student?', ['It needs fewer trades and less screen time', 'It cannot lose money', 'It uses guaranteed signals'], 0, 'Holding for days means you do not need to watch every minute. It can still lose.')
      ]),
      L('styles-position', 'Position trading', 3, [
        art('clock', 'gray', 'Hold for months or years', 'Position traders follow big trends on weekly or monthly charts and hold for months or longer. They ignore daily noise and make only a few trades a year.'),
        art('scale', 'blue', 'Slow, but not safe', 'Fewer trades means fewer fees, but one wrong big position can hurt for a long time. Wide stops mean you need a smaller position to keep the loss small.'),
        art('check', 'green', 'Our verdict: close to investing', 'It needs patience and spare money you will not need soon. For a beginner it can be calmer than fast trading, but it is still never guaranteed.'),
        quiz('Position traders mainly use…', ['1-minute charts', 'Weekly or monthly charts', 'Only news alerts'], 1, 'They look at the big picture over months, so they use slow charts.')
      ]),
      L('styles-scalp', 'Scalping', 3, [
        art('fire', 'orange', 'Tiny profits, many times', 'Scalpers open and close trades in seconds or minutes, aiming for very small gains many times a day. Everything depends on speed and low costs.'),
        art('receipt', 'red', 'Costs can eat it all', 'Every trade pays the spread and fees. When profit per trade is tiny, costs take a large share of it. Professionals pay less and have faster tools than a phone app.'),
        art('shield', 'red', 'Our verdict: avoid for now', 'Scalping needs fast tools, tiny fees and steady nerves. Beginners usually pay the fees and lose focus. Skip it until you have months of practice results.'),
        quiz('Why is scalping hard for beginners?', ['Costs are large next to each tiny profit', 'It is illegal everywhere', 'Charts do not work'], 0, 'With tiny profits per trade, the spread and fees take a big share.')
      ]),
      L('styles-copy', 'Copy trading', 3, [
        art('users', 'blue', 'Copy someone else’s trades', 'Copy trading, also called social or "mirror" trading, repeats another trader’s trades in your account automatically. You pick a person from a leaderboard and the app copies them.'),
        art('alert', 'orange', 'Past results predict little', 'A leaderboard shows who did well, often through luck or heavy risk. When their luck ends, your savings go with it. You copy their mistakes too, and your copies can fill at worse prices than theirs.'),
        art('shield', 'red', 'Our verdict: skip it for now', 'Some popular copy-trading apps come from brokers the SEC has flagged as unlicensed in the Philippines, so you may have little protection if something goes wrong.', ['sec-forex-2026', 'sec-ph']),
        quiz('A trader on a leaderboard made big gains last year. What does that tell you about next year?', ['Very little: past results do not predict', 'They will win again', 'They cannot lose'], 0, 'Luck and risk-taking can look like skill. Past results do not predict future ones.')
      ]),
      L('styles-signals', 'Signal groups and paid mentors', 3, [
        art('phone', 'orange', 'Tips sold in group chats', 'Signal groups on Telegram, Discord or Facebook sell "buy here, sell there" calls. Mentors sell courses or VIP spots with promises of results.'),
        art('alert', 'red', 'Why they are risky', 'Sellers get paid whether you win or lose. Win screenshots are easy to fake or cherry-pick, and some admins trade ahead of their own members. A paid signal is not an edge.'),
        art('shield', 'red', 'Our verdict: never pay', 'Nobody can sell you a sure win. Free beginner lessons exist, including here. If someone messages you first, treat it as a scam and run the <a href="#guide-scam-check">scam check</a>.', ['sec-ph']),
        quiz('A "mentor" shows big-win screenshots and sells a VIP group. What is the safest move?', ['Join quickly before slots run out', 'Do not pay, and use the scam check', 'Send a small test payment'], 1, 'Pressure and screenshots are classic scam signs. Do not pay.')
      ]),
      L('styles-bots', 'Trading bots and "AI trading"', 3, [
        art('tools', 'blue', 'Bots follow fixed rules', 'A trading bot places trades by rules, such as "buy when the average crosses up". A real bot does only what its rules say, and it can lose as fast as a person.'),
        art('alert', 'red', '"AI trading" schemes', 'Be wary of apps and groups promising steady daily returns from an "AI bot". Fixed returns are a classic Ponzi pattern, where old members are paid from new money. The SEC warns about such schemes.', ['sec-ph']),
        art('shield', 'red', 'Our verdict: skip', 'Never hand your money or exchange keys to someone selling a bot. If you ever test one, use a demo account and measure results for months first.'),
        quiz('An app promises 2% profit every day from "AI". What should you think?', ['Great, sign up', 'Guaranteed returns are a scam warning sign', 'It must be SEC approved'], 1, 'Real markets do not pay fixed daily returns. Promises like that point to a scam.')
      ]),
      L('styles-leverage', 'Leverage and margin', 3, [
        art('fire', 'red', 'Margin: your deposit as collateral', 'To use leverage you post margin, a deposit the platform holds. With ₱1,000 margin at 10×, you control ₱10,000. The platform can close your trade once losses eat most of it.'),
        art('scale', 'orange', 'Losses grow too', 'At 10×, a 5% fall costs ₱500 of your ₱1,000 margin. At 20× the same fall costs all ₱1,000, and the platform usually closes you out before that. Higher leverage leaves less room to be wrong.'),
        art('shield', 'red', 'Our verdict: no leverage yet', 'Stay on spot with your own money while learning. Try the slider in <a href="#lesson-basics-leverage">Leverage: the trap</a> to see how fast it wipes you out.'),
        quiz('You post ₱1,000 margin at 20×. About how big is your position?', ['₱1,000', '₱20,000', '₱200'], 1, '20 × ₱1,000 = ₱20,000, so a 5% fall costs your whole margin.')
      ]),
      L('styles-margin-call', 'Margin calls and liquidation', 3, [
        art('alert', 'red', 'The warning: a margin call', 'When losses shrink your margin too far, the broker asks you to add money or close trades. That is a margin call. Some platforms skip the call and act at once.'),
        art('fire', 'red', 'Liquidation: a forced close', 'If price keeps moving against you, the platform closes your position automatically. That is liquidation. You lose the margin, and on some products you can owe even more.'),
        art('shield', 'green', 'Our verdict: avoid the cliff', 'Spot trading with your own money has no margin call. If you ever use leverage, keep it low and never use money you need.'),
        quiz('Liquidation means…', ['The platform closes your trade because margin ran out', 'You choose to take profit', 'Your fees are refunded'], 0, 'It is a forced close when your margin can no longer cover the loss.')
      ]),
      L('styles-futures', 'Futures and perpetual swaps', 3, [
        art('clock', 'blue', 'A contract on a future price', 'A futures contract is an agreement to buy or sell at a set price on a set date. Traders use them to bet on price moves without owning the coin, usually with leverage.'),
        art('scale', 'orange', 'Perpetuals and funding rates', 'A perpetual swap ("perp") has no expiry date. To keep its price near the real (spot) price, one side pays the other a funding fee every few hours, so holding a position can cost you money.'),
        art('shield', 'red', 'Our verdict: not for beginners', 'Leverage, funding fees and fast liquidation are a harsh mix. Several exchanges that offer these products have been named by the SEC as unregistered here.', ['sec-flag10']),
        quiz('A funding rate on a perpetual swap is…', ['A fee paid between traders to keep price near spot', 'A tax paid to the BSP', 'A free bonus'], 0, 'Depending on the market, buyers pay sellers or the other way round, so the contract price stays close to spot.')
      ]),
      L('styles-options', 'Options basics', 3, [
        art('receipt', 'blue', 'The right, not the duty', 'An option gives the right, not the duty, to buy (a call) or sell (a put) something at a set price by a set date. You pay a price for that right, called the premium.'),
        art('alert', 'orange', 'Time is against the buyer', 'A bought option loses value as expiry nears, even if price does not move, so you can lose the whole premium quickly. Selling options can lose far more than you put in.'),
        art('shield', 'red', 'Our verdict: skip for now', 'Options need extra math and can lose money fast. Learn spot basics first. Check that any platform offering them is registered with the SEC before you sign up.', ['sec-ph']),
        quiz('The most someone who buys an option can lose is…', ['Unlimited', 'The premium they paid', 'Nothing'], 1, 'A buyer risks the premium. A seller of options can lose much more.')
      ]),
      L('styles-cfd', 'CFDs', 3, [
        art('chart', 'blue', 'A bet on price, not ownership', 'A CFD (contract for difference) pays the change in an asset’s price without you owning it. You can bet on a fall as well as a rise, usually with leverage.'),
        stat('74–89%', 'Most CFD accounts lose', 'EU regulators found that 74–89% of regular people’s CFD accounts lost money.', ['esma']),
        art('shield', 'red', 'Our verdict: avoid', 'Leverage, fees and fast losses make a harsh mix. Some CFD and forex brokers popular here have been flagged by the SEC as unlicensed. Learn on a demo and fund nothing.', ['sec-forex-2026']),
        quiz('With a CFD you…', ['Own the real asset', 'Bet on the price change without owning it', 'Cannot use leverage'], 1, 'A CFD only tracks the price. You never own the underlying asset.')
      ]),
      L('styles-short', 'Short selling', 3, [
        art('scale', 'blue', 'Profit when price falls', 'Short selling means borrowing something, selling it, and buying it back later, hopefully cheaper. You keep the difference. If it gets more expensive, you lose.'),
        art('alert', 'red', 'Losses have no ceiling', 'A price can fall at most to zero, so your gain is capped. It can rise many times over, so your loss is not. That asymmetry makes shorting dangerous for beginners.'),
        art('shield', 'green', 'Our verdict: buy-only for now', 'Spot buying cannot lose more than you put in. Stay with that while learning, and simply stay out of downtrends rather than betting against them.'),
        quiz('Short selling something priced at ₱100, the most you can gain is…', ['₱100, if it falls to zero', 'Unlimited', '₱0'], 0, 'Price cannot go below zero, so the gain is capped at ₱100, before fees. The loss on the way up is not.')
      ]),
      L('styles-staking', 'Staking and "earn" products', 3, [
        art('coin', 'blue', 'Rewards for locking coins', 'Staking means locking coins to help run a network and getting paid more coins. Locked coins can take days or weeks to free up, so you may not be able to sell in a drop. "Earn" products often lend your coins out and pay interest.'),
        art('alert', 'orange', 'Yield has a source', 'Interest has to come from borrowers, fees or new money. A very high yield means very high risk. Platforms can freeze withdrawals, and the coin can fall by more than the reward.'),
        art('shield', 'orange', 'Our verdict: only registered, only spare', 'Crypto balances are not bank deposits. Use only a registered platform and money you can afford to lose. Check the registration first.', ['bsp-warning', 'sec-casp']),
        quiz('A platform promises "12% every month, guaranteed". This is…', ['Normal', 'A red flag', 'Bank-insured'], 1, 'Guaranteed high returns are a classic scam sign.')
      ]),
      L('styles-p2p', 'P2P trading', 3, [
        art('users', 'blue', 'Buy from a person, not the exchange', 'On a P2P market you trade pesos for crypto with another user, often by e-wallet or bank transfer. The platform locks the seller’s coins until payment is confirmed. This is called escrow.'),
        art('alert', 'red', 'Where scams happen', 'Never release coins until the money is in your own account. Watch for fake screenshots, reversed transfers and buyers who want to chat off-platform. Keep the whole deal in the app.'),
        art('shield', 'orange', 'Our verdict: registered platforms only', 'Use a BSP-registered platform, pay and get paid only through your own accounts, and never take money from a third party. Check the current list first.', ['bsp', 'vasp-list']),
        quiz('When should you release coins in a P2P trade?', ['When the buyer sends a screenshot', 'Only after the money shows in your own account', 'Before payment, to build trust'], 1, 'Screenshots can be faked. Release only when the money has really arrived.')
      ]),
      L('styles-memecoins', 'Memecoins, presales and airdrops', 3, [
        art('fire', 'orange', 'Coins built on hype', 'Memecoins have little use beyond attention. Prices can rocket and collapse in hours. Presales and ICOs (initial coin offerings) sell new coins before they trade on any exchange.'),
        art('alert', 'red', 'Rug pulls', 'In a rug pull, creators sell their coins or vanish with the money and the price drops to near zero. Fake "airdrops" ask you to connect a wallet or sign a message, which can empty it.'),
        art('shield', 'red', 'Our verdict: treat as gambling', 'Never put in money you need. Never connect your wallet to a link someone sends. A real airdrop never asks for your recovery phrase.'),
        quiz('A stranger messages a link to claim a free token and asks you to connect your wallet. You should…', ['Connect quickly', 'Ignore it, it may drain your wallet', 'Share your recovery phrase'], 1, 'Unknown links and wallet signatures are a common way to steal crypto.')
      ]),
      L('styles-arbitrage', 'Arbitrage', 3, [
        art('scale', 'blue', 'Same thing, two prices', 'Arbitrage means buying where something is cheaper and selling where it is pricier at the same time. The gap between the prices is the profit.'),
        art('receipt', 'orange', 'Why it is not free money', 'Professionals use fast bots, so gaps close in seconds. Fees, transfer delays and withdrawal limits eat the gap, and price can move while your coins are in transit.'),
        art('shield', 'orange', 'Our verdict: not for beginners', '"Guaranteed arbitrage" offers are common scams. Learn simple spot trading first, and check every fee before moving money anywhere.'),
        quiz('Why do beginners rarely profit from arbitrage?', ['Gaps close fast and fees eat the profit', 'It is banned', 'Prices never differ'], 0, 'Faster traders take the gap, and fees plus delays remove what is left.')
      ]),
      L('styles-prop', 'Prop firms and "funded accounts"', 3, [
        art('bank', 'blue', 'Pay a fee, trade their money', 'A prop (proprietary trading) firm sells a challenge: you pay a fee and trade to hit a profit target without breaking loss limits. Pass and you may get a "funded" account with a profit split.'),
        art('alert', 'orange', 'The fee is certain, the payout is not', 'Strict loss limits make many attempts fail, and the fee is gone each time. Check what is real too, because some "funded" accounts trade only simulated money.'),
        art('shield', 'red', 'Our verdict: skip', 'Paying for repeated challenges is paying to gamble. Check any firm with the SEC before you pay. For free practice, use a demo account.', ['sec-ph']),
        quiz('What is certain in a prop firm challenge?', ['The payout', 'The fee you pay', 'A funded account'], 1, 'The fee is paid up front. Everything else depends on passing strict rules.')
      ]),
      L('styles-dca', 'Dollar-cost averaging', 2, [
        art('coin', 'green', 'Buy a little, on a schedule', 'Dollar-cost averaging (DCA) means putting the same small amount in at regular times, such as ₱500 a month, whatever the price. You never try to pick the perfect day.'),
        art('book', 'blue', 'Read the full lesson', 'See <a href="#lesson-crypto-dca">Buying slowly vs trading</a> for more. DCA does not remove risk: price can fall for years, so use only money you can leave alone.'),
        quiz('Dollar-cost averaging means…', ['Buying a fixed amount at regular times', 'Going all in on one day', 'Using leverage'], 0, 'You invest the same amount on a schedule instead of timing the market.')
      ]),
      L('styles-ph-stocks', 'Philippine stocks, index funds and UITFs', 3, [
        art('bank', 'blue', 'Shares of local companies', 'The Philippine Stock Exchange (PSE) lists local companies. You buy shares through an SEC-licensed broker. Prices still move, but you own a slice of a real business.', ['sec-ph']),
        art('users', 'green', 'Funds spread the risk', 'An index fund holds many companies at once, so one failure matters less. A UITF (unit investment trust fund) is a pooled fund that banks offer and a professional manager runs. Check the fees and risk label first.', ['bsp']),
        art('shield', 'green', 'Our verdict: calmer than crypto', 'Not risk-free: all of these can fall. But with a licensed broker or bank, a spread-out fund and money you will not need soon, they suit beginners better than leveraged products.'),
        quiz('Why can an index fund be calmer than a single stock?', ['It holds many companies, so one failure matters less', 'It cannot lose value', 'It pays a guaranteed return'], 0, 'Spreading across many companies reduces the damage from any one of them. It can still fall.')
      ]),
      L('styles-emergency', 'Emergency fund first', 3, [
        art('wallet', 'green', 'Safety before trading', 'An emergency fund is cash set aside for surprises: sickness, a broken laptop, a family need. Keep it somewhere safe that you can reach quickly.'),
        art('shield', 'blue', 'Why it comes first', 'Without one, a bad week forces you to sell at a loss or borrow. With no income, start tiny: a small amount saved regularly is real progress. Trading money comes after, never before.'),
        art('check', 'green', 'Our verdict: save, learn, then trade', 'Keep learning and practicing for free now. Add real money only once an emergency fund exists and your practice results hold up.'),
        quiz('Where should your first spare pesos go?', ['An emergency fund', 'A leveraged trade', 'A signal group'], 0, 'Safety first. Trading money should never be money you might need.')
      ])
    ] },
    { id: 'ai', title: 'AI in your trading', icon: 'brain', blurb: 'Use AI as a tutor and checker, never as a crystal ball. Know what it can and cannot do.', lessons: [
      L('ai-good', 'What AI is good at for a beginner', 3, [
        go(art('brain', 'blue', 'A patient tutor', 'AI can explain a word, a candle or a chart in plain language, as many times as you need. It can also quiz you and draft a plan for you to edit.'), '#ask', 'Ask a question'),
        go(art('check', 'green', 'A checker, not a boss', 'Give it your own rules and it can check a trade idea against them. Give it your journal and it can point out patterns you missed. You still decide.'), '#tool-quiz', 'Quiz me'),
        quiz('Which job fits AI best for a beginner?', ['Telling you what will go up', 'Quizzing you on what you learned', 'Picking your next trade'], 1, 'AI teaches and checks. Nobody, including AI, knows what price does next.')
      ]),
      L('ai-limits', 'What AI cannot do', 3, [
        art('alert', 'red', 'It cannot predict prices', 'No AI knows tomorrow’s price. If it sounds sure about the future, it is guessing. Treat any forecast as a story, not a signal.'),
        art('alert', 'orange', 'It makes things up', 'AI can state wrong facts in a confident voice. This is called a "hallucination". It also may not know today’s news unless you paste it in, and it can agree with you too easily.'),
        art('shield', 'green', 'Your rule: AI teaches, you decide', 'Use AI to learn and to check. Then verify any rule or license yourself on the official BSP and SEC sites before you act.', ['bsp', 'sec-ph']),
        quiz('AI gives a very confident answer about a BSP rule. What do you do?', ['Trust it, it sounds sure', 'Check the BSP site yourself', 'Ask the AI again until it agrees'], 1, 'Confidence is not proof. Verify rules at the official source.')
      ]),
      L('ai-coach', 'Your journal coach', 3, [
        art('book', 'blue', 'Log the why and the feeling', 'After every trade, write the reason you took it and how you felt: calm, scared, bored, angry. Notes are what the AI reads best.'),
        go(art('brain', 'orange', 'Patterns you cannot see', 'It can spot revenge trading (a quick trade right after a loss) or risk creeping up from ₱100 to ₱500 per trade. Seeing the pattern is the first fix.'), '#tool-coach', 'Open Journal coach'),
        quiz('You lose ₱200, then immediately take a bigger trade to win it back. A coach would call this…', ['Revenge trading', 'Smart averaging', 'Diversifying'], 0, 'Trading to get even is emotional. A pattern in your journal makes it visible.')
      ]),
      L('ai-plan-check', 'Plan and pre-trade check', 3, [
        go(art('flag', 'blue', 'Write your rules once', 'Decide when calm: what you trade, how much you risk (1% or less), where your stop-loss goes. AI can help you draft this. Then you edit it.'), '#tool-plan', 'Build my plan'),
        go(art('check', 'green', 'Check before you click buy', 'Before every trade, run it against your rules. A checklist beats a feeling, especially when you are excited or scared.'), '#tool-check', 'Pre-trade check'),
        quiz('When should you check a trade against your plan?', ['After it loses', 'Before you click buy', 'Only on big trades'], 1, 'The check is only useful before the money is at risk.')
      ]),
      L('ai-chart', 'Explaining a chart screenshot', 3, [
        go(art('image', 'blue', 'Good for learning', 'Upload a screenshot and ask what you are looking at: candles, trend, support and resistance. This is a fast way to practice reading charts.'), '#tool-chart', 'Explain a chart'),
        art('alert', 'red', 'Bad as a signal', 'A pattern spotted by AI is still just a pattern, and patterns fail often. Never trade because an AI "saw" something. Your plan and your stop-loss decide.'),
        quiz('An AI says it "sees a breakout" on your chart. What does that mean for your trade?', ['Buy now', 'Nothing by itself; follow your plan', 'It is guaranteed'], 1, 'It is a description, not a promise. Only your rules justify a trade.')
      ]),
      L('ai-scams', 'AI bots and AI signals are scam bait', 3, [
        art('alert', 'red', 'The usual pitch', '"Our AI wins 90%." "Guaranteed daily profit." "Deposit into our platform." "Pay to join the signal group." Real trading never comes with guaranteed returns.', ['sec-ph', 'bsp-warning']),
        go(art('shield', 'orange', '"AI" is just a new label', 'The scam is old: guaranteed returns, pressure to hurry, and your deposit goes to them. Check who is licensed on the SEC site first. Learn the scam signs here.', ['sec-ph']), '#lesson-styles-bots', 'Read: AI trading bots'),
        quiz('A group says its AI bot wins 90% of trades if you deposit ₱10,000 with them. You…', ['Deposit a small test', 'Walk away: it is a scam sign', 'Ask a friend to join'], 1, 'Promised wins plus a deposit to their platform is a classic scam pattern.')
      ]),
      L('ai-privacy', 'Safety and privacy with AI', 3, [
        art('lock', 'red', 'Never share these', 'No AI, bot or "assistant" should ever get your passwords, recovery phrase, 2FA codes, or API keys that can trade or withdraw. Nobody honest asks for them.'),
        art('key', 'orange', 'Keep personal papers out', 'Do not paste photos of your ID, card numbers or bank details into a chatbot. Describe the problem without private details instead.'),
        go(art('shield', 'green', 'Learn the wallet basics', 'A recovery phrase is the key to your coins. Anyone who has it can empty your wallet, whatever they call themselves.'), '#lesson-mind-scams', 'Read: stolen codes'),
        quiz('A trading "AI assistant" asks for your exchange API key with withdraw rights. You…', ['Send it', 'Refuse: never give that access', 'Send it but change it later'], 1, 'Withdraw access lets them take your money. Say no.')
      ]),
      L('ai-routine', 'A daily routine with AI', 3, [
        art('clock', 'blue', 'Before and after (5 to 10 minutes)', 'Before a trade, run the pre-trade check. After, log it with your reason and feeling. Once a week, ask the journal coach for patterns.'),
        art('book', 'green', 'Learning on the side', 'Spend a few minutes quizzing yourself on what you learned. Ask AI to explain anything confusing, then try to say it back in your own words.'),
        art('flag', 'orange', 'Always: you decide', 'AI is a helper. The decision, the risk and the money are yours. On bad days, close the app. No trade is also a result.'),
        quiz('Which is the best order for a trade day?', ['Check the plan, trade, then log it', 'Trade, then skip the log', 'Ask AI to decide'], 0, 'Check first, trade only by rules, log afterwards. You stay in charge.')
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

  const V = (id, title, channel, url, note, lessons) => ({ id, title, channel, url, note, lessons });
  const videos = [
    V('bitcoin-3b1b', 'But how does bitcoin actually work?', '3Blue1Brown', 'https://www.youtube.com/watch?v=bBC-nXj3Ng4', 'Deep but clear: what makes Bitcoin work.', ['crypto-what']),
    V('bitcoin-whiteboard', 'What Is Bitcoin? (Whiteboard Animated)', 'Whiteboard Crypto', 'https://www.youtube.com/watch?v=5bdaV-_FcQ0', 'A gentle animated start.', ['crypto-what']),
    V('stablecoin', 'What is a Stablecoin? (How they work)', '', 'https://www.youtube.com/watch?v=pGzfexGmuVw', 'Animated explainer of stablecoins.', ['crypto-stable']),
    V('forex-rayner', 'Forex Trading for Beginners (playlist)', 'Rayner Teo', 'https://www.youtube.com/playlist?list=PLT6_Bt_TKitIBM5d1QFprg8V-lis4_qWO', 'Watch for chart reading: candles, support and resistance, risk. Remember the SEC warns against unregistered forex brokers here.', ['forex-what', 'charts-candle', 'charts-sr', 'trend-structure', 'trend-lines']),
    V('investing-bagel', 'Investing STILL Won’t Make You Rich (Probably)', 'The Plain Bagel', 'https://www.youtube.com/watch?v=H5jPJQ5cVGU', 'An honest reality check.', ['basics-what', 'styles-invest-trade', 'styles-position', 'styles-dca']),
    V('boyle-retail', 'Patrick Boyle on retail trading, fake gurus and bubbles', 'The Plain Bagel', 'https://www.youtube.com/watch?v=kgs9JHPxygo', 'A former hedge fund manager on why most retail traders lose.', ['styles-signals', 'styles-copy', 'styles-memecoins', 'risk-scoreboard']),
    V('day-trading-felix', 'The Truth About Day Trading (search)', 'Ben Felix', 'https://www.youtube.com/results?search_query=Ben+Felix+The+Truth+About+Day+Trading', 'Research on day trading results. Opens a YouTube search.', ['styles-day', 'styles-scalp']),
    V('bsp-protect', 'BSP “Protect Your Money” campaign', '', 'https://www.youtube.com/watch?v=QIIShlnLKkc', 'News on the BSP’s anti-scam campaign.', ['mind-scams', 'crypto-legal', 'styles-p2p', 'styles-staking']),
    V('check-with-sec', 'Check with SEC', '', 'https://www.youtube.com/watch?v=R6s7H9VBmjA', 'Questions to ask before you invest.', ['mind-doubling', 'forex-legal', 'styles-signals', 'styles-bots', 'styles-prop'])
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

  window.KITA = { home, courses, guides, path, markets, sources, videos };
})();
