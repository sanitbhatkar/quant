# Graph Report - quant-terminal  (2027-01-01)

## Corpus Check
- 73 files · ~103,327 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .LICENSE 1, .toml 1)

## Summary
- 2328 nodes · 5210 edges · 112 communities (55 shown, 57 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 314 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e3c846bd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- initPanels
- zi
- providers.js
- lightweight-charts.standalone.production.js
- indicators.js
- si
- y
- .constructor
- App
- feeds.js
- Kt
- h
- rt
- Hi
- chart.js
- j
- Sn
- reference.test.js
- xe
- he
- qn
- ot
- Wn
- le
- indicators.test.js
- Jn
- Mi
- handle
- market-info.js
- alerts.js
- ur
- R
- steps
- backtest.js
- we
- DrawingLayer
- a
- isNum
- re
- lib/ptq.js
- scripts
- ref_node_assert
- ln
- mr
- getCandles
- VolumeProfile
- .Rm
- server.js
- ref_node_path
- ChartPane
- quant.js
- .constructor
- ri
- dt
- ms
- ts
- main.rs
- Br
- ee
- pi
- ft
- .Ao
- ie
- Te
- o
- quant_terminal.py
- .adjustPoint
- U
- .constructor
- Tn
- ne
- br
- x
- In
- .Ka
- Vr
- zs
- .constructor
- gt
- hooks
- $e
- Es
- .constructor
- kr
- nr
- drawings.js
- at
- BandFill
- qe
- .createChart
- .constructor
- Vn
- ref_node_fs
- .constructor
- ht
- look.js
- Bi
- p
- .Qt
- L
- ye
- compute
- .opencode/package.json
- Ar
- ze
- quant-terminal-example
- .gb
- Lt

## God Nodes (most connected - your core abstractions)
1. `Hi` - 78 edges
2. `zi` - 75 edges
3. `Mi` - 72 edges
4. `a()` - 72 edges
5. `qn` - 62 edges
6. `Kt` - 60 edges
7. `initPanels()` - 54 edges
8. `si` - 52 edges
9. `ChartPane` - 51 edges
10. `handle()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `allOk()` --indirect_call--> `ok()`  [INFERRED]
  test/reference.test.js → lib/ptq.js
- `handle()` --calls--> `history()`  [EXTRACTED]
  server.js → lib/alerts.js
- `handle()` --calls--> `list()`  [EXTRACTED]
  server.js → lib/alerts.js
- `handle()` --calls--> `magnifierTf()`  [EXTRACTED]
  server.js → public/lib/backtest.js
- `parseYahoo()` --calls--> `isIntraday()`  [EXTRACTED]
  lib/providers.js → public/lib/series.js

## Import Cycles
- None detected.

## Communities (112 total, 57 thin omitted)

### Community 0 - "initPanels"
Cohesion: 0.06
Nodes (84): api, download(), esc(), exchange(), fmtNum(), fmtPct(), fmtPrice(), SERVER_DOWN (+76 more)

### Community 2 - "providers.js"
Cohesion: 0.07
Nodes (62): badInput(), BINANCE_HOSTS, BINANCE_NATIVE, binanceCandles(), binanceFuturesGet(), binanceInterval(), BLOFIN_NATIVE, blofinCandles() (+54 more)

### Community 3 - "lightweight-charts.standalone.production.js"
Cohesion: 0.07
Nodes (31): Ae, as(), be(), bs(), ce(), Ce, cs(), ds() (+23 more)

### Community 4 - "indicators.js"
Cohesion: 0.06
Nodes (28): crossover(), crossunder(), dema(), dev(), ema(), fractalMarkers(), GUPPY, highest() (+20 more)

### Community 6 - "y"
Cohesion: 0.08
Nodes (4): et, ii, ni, y

### Community 9 - "feeds.js"
Cohesion: 0.13
Nodes (37): ALPACA_TF, alpacaCandles(), alpacaCfg(), alpacaName(), configured(), dayOf(), feedConfig(), feedError() (+29 more)

### Community 11 - "h"
Cohesion: 0.09
Nodes (8): Di, Fr(), h(), Hr(), Ms(), ss(), wr, zr

### Community 12 - "rt"
Cohesion: 0.15
Nodes (3): Dt(), rt, _t

### Community 14 - "chart.js"
Cohesion: 0.12
Nodes (29): app, DEFAULT_WATCHLISTS, LAYOUTS, TF_QUICK, BINANCE_WS_TF, CHART_TYPES, histData(), ICON (+21 more)

### Community 15 - "j"
Cohesion: 0.09
Nodes (3): j, v(), xt

### Community 16 - "Sn"
Cohesion: 0.17
Nodes (7): bn(), kn(), mn(), Sn, wn(), xn(), yn()

### Community 17 - "reference.test.js"
Cohesion: 0.11
Nodes (28): allOk(), ATR(), bars, C, CHANGE(), chopAngle(), DEV(), EMA() (+20 more)

### Community 18 - "xe"
Cohesion: 0.15
Nodes (3): m(), tr, xe

### Community 24 - "indicators.test.js"
Cohesion: 0.11
Nodes (7): indicatorProblems(), registerIndicator(), trialBars(), validateIndicator(), loadCustom(), bars, close

### Community 25 - "Jn"
Cohesion: 0.05
Nodes (7): e(), g(), Jn, mt, _n(), pn(), Yn

### Community 26 - "Mi"
Cohesion: 0.11
Nodes (3): di(), Mi, vi()

### Community 27 - "handle"
Cohesion: 0.23
Nodes (18): ALIASES, bad(), cleanName(), columns(), csvCandles(), importBars(), IMPORTS_DIR, listImports() (+10 more)

### Community 28 - "market-info.js"
Cohesion: 0.13
Nodes (32): big(), COIN_NAMES, coinFinancials(), coinOf(), count(), cryptoNews(), decode(), dividends() (+24 more)

### Community 29 - "alerts.js"
Cohesion: 0.12
Nodes (24): add(), alerts, bad(), conditionsOf(), describe(), evaluate(), evaluateOnce(), fire() (+16 more)

### Community 30 - "ur"
Cohesion: 0.10
Nodes (7): ar(), hr, lr(), or(), _r(), rr, ur

### Community 31 - "R"
Cohesion: 0.11
Nodes (6): C, D, I, k(), P, R

### Community 32 - "steps"
Cohesion: 0.11
Nodes (23): GH_TOKEN, QT_NO_OPEN, env, runs-on, steps, strategy, jobs, install (+15 more)

### Community 33 - "backtest.js"
Cohesion: 0.16
Nodes (15): allOf(), backtest(), conditionFn(), EXAMPLE_STRATEGIES, INTRABAR, linePrice(), OPS, pathOf() (+7 more)

### Community 34 - "we"
Cohesion: 0.18
Nodes (4): _e(), Fe, oe(), we

### Community 37 - "isNum"
Cohesion: 0.17
Nodes (16): alma(), atr(), change(), cum(), dmiOf(), isNum(), linreg(), percentRank() (+8 more)

### Community 39 - "lib/ptq.js"
Cohesion: 0.16
Nodes (20): BOUNDS, call(), check(), disarm(), engageKillSwitch(), fail(), group(), leaseInfo() (+12 more)

### Community 40 - "scripts"
Cohesion: 0.10
Nodes (20): description, engines, node, license, name, private, scripts, check (+12 more)

### Community 41 - "ref_node_assert"
Cohesion: 0.10
Nodes (10): viewRange(), seen, btc, calls, mode, fake, H, home (+2 more)

### Community 42 - "ln"
Cohesion: 0.14
Nodes (8): an(), cn(), en(), hn(), ji(), ln, rn(), sn()

### Community 43 - "mr"
Cohesion: 0.12
Nodes (4): dr, fr, mr, vr()

### Community 44 - "getCandles"
Cohesion: 0.15
Nodes (17): binanceGet(), binanceSymbolMap(), cryptoScreener(), fixture(), getQuotes(), isNumStr(), nasdaqLiveQuotes(), nasdaqScreener() (+9 more)

### Community 45 - "VolumeProfile"
Cohesion: 0.16
Nodes (3): RangeVolumeProfile, SessionVolumeProfile, VolumeProfile

### Community 46 - ".Rm"
Cohesion: 0.18
Nodes (4): jn(), Ln(), Un(), zn()

### Community 47 - "server.js"
Cohesion: 0.09
Nodes (29): signalIndicatorSource(), signalStrategy(), [major, minor], nodeHonoursProxy, proxyNote(), proxyUrl, relaunchForProxy(), lines (+21 more)

### Community 48 - "ref_node_path"
Cohesion: 0.09
Nodes (19): name, on, [major, minor], ready, results, root, steps, tests (+11 more)

### Community 50 - "quant.js"
Cohesion: 0.27
Nodes (16): defaults(), expectedMaxSharpe(), moments(), monteCarlo(), normCdf(), normInv(), pbo(), perBar() (+8 more)

### Community 51 - ".constructor"
Cohesion: 0.14
Nodes (3): ae(), f(), te()

### Community 52 - "ri"
Cohesion: 0.16
Nodes (6): ai(), hi(), ki(), li(), ri(), xi()

### Community 54 - "ms"
Cohesion: 0.25
Nodes (6): fs(), ms, ps(), _s(), vs(), ws()

### Community 56 - "main.rs"
Cohesion: 0.23
Nodes (3): Api, field(), main()

### Community 57 - "Br"
Cohesion: 0.21
Nodes (3): Br, Cr(), Er()

### Community 60 - "ft"
Cohesion: 0.13
Nodes (5): ft, H, Nt(), W, wt

### Community 61 - ".Ao"
Cohesion: 0.20
Nodes (4): ci(), _i(), oi(), ui()

### Community 65 - "quant_terminal.py"
Cohesion: 0.18
Nodes (5): add_alert(), backtest(), call(), candles(), listen()

### Community 69 - "Tn"
Cohesion: 0.14
Nodes (3): Nn(), on(), Tn

### Community 71 - "br"
Cohesion: 0.21
Nodes (11): br(), Dr(), Ir(), Mr(), pr(), Rr(), Sr(), ti() (+3 more)

### Community 72 - "x"
Cohesion: 0.11
Nodes (8): b(), c(), K, q(), Q, u(), x, z()

### Community 74 - ".Ka"
Cohesion: 0.21
Nodes (4): jt(), qt(), $t(), Ut()

### Community 77 - ".constructor"
Cohesion: 0.19
Nodes (4): Gi, Ki, N, Xi

### Community 79 - "hooks"
Cohesion: 0.17
Nodes (11): default_language_version, python, additional_dependencies, args, exclude, id, types_or, repos (+3 more)

### Community 86 - "drawings.js"
Cohesion: 0.24
Nodes (6): COLORS, constrain45(), FIB_LEVELS, snapToOHLC(), TOOL_BY_ID, TOOLS

### Community 94 - "ref_node_fs"
Cohesion: 0.12
Nodes (8): calls, FILE, fiveMin, KEYS, CUSTOM, H, minute, H

### Community 97 - "look.js"
Cohesion: 0.40
Nodes (4): chartLook(), GRIDS, LOOK_DEFAULTS, theme

### Community 103 - "compute"
Cohesion: 0.60
Nodes (4): compute(), f(), row(), [symbol = 'BTCUSDT', tf = '1D', date]

### Community 105 - ".opencode/package.json"
Cohesion: 0.67
Nodes (3): dependencies, @opencode-ai/plugin@1.18.33, @opencode-ai/plugin

## Knowledge Gaps
- **1 isolated node(s):** `quant-terminal-example`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 565 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zi` connect `zi` to `lightweight-charts.standalone.production.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `quant-terminal-example` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `initPanels` be split into smaller, more focused modules?**
  _Cohesion score 0.05711022272986865 - nodes in this community are weakly interconnected._
- **Why does `Mi` connect `Mi` to `lightweight-charts.standalone.production.js`, `a`, `ri`, `pi`, `.Ao`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `zi` be split into smaller, more focused modules?**
  _Cohesion score 0.05479059093516925 - nodes in this community are weakly interconnected._
- **Why does `Jn` connect `Jn` to `lightweight-charts.standalone.production.js`, `.constructor`, `.Rm`, `ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `providers.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07168458781362007 - nodes in this community are weakly interconnected._