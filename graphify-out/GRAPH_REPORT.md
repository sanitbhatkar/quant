# Graph Report - quant-terminal  (2027-01-01)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2316 nodes · 5199 edges · 110 communities (57 shown, 53 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 314 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c93bab91`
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
- ts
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
- Es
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
- mt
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
- .p
- main.rs
- Br
- ee
- pi
- ft
- r
- ie
- Te
- o
- quant_terminal.py
- .adjustPoint
- U
- .constructor
- Tn
- ne
- .render
- x
- In
- .Ka
- Vr
- zs
- .constructor
- gt
- Yn
- proxy.js
- .x_
- .constructor
- kr
- nr
- check.js
- q
- qe
- .createChart
- on
- Vn
- providers.test.js
- feeds.test.js
- .constructor
- ptq.test.js
- look.js
- Bi
- p
- .Wa
- L
- ref_node_fs
- compute
- .opencode/package.json
- Ar
- vi
- quant-terminal-example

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

## Communities (110 total, 53 thin omitted)

### Community 0 - "initPanels"
Cohesion: 0.05
Nodes (91): api, download(), esc(), exchange(), fmtNum(), fmtPct(), fmtPrice(), SERVER_DOWN (+83 more)

### Community 2 - "providers.js"
Cohesion: 0.06
Nodes (59): BINANCE_HOSTS, BINANCE_NATIVE, binanceFuturesGet(), binanceGet(), binanceInterval(), binanceSymbolMap(), BLOFIN_NATIVE, BYBIT_NATIVE (+51 more)

### Community 3 - "lightweight-charts.standalone.production.js"
Cohesion: 0.06
Nodes (41): Ae, as(), be(), br(), bs(), ce(), Ce, cs() (+33 more)

### Community 4 - "indicators.js"
Cohesion: 0.06
Nodes (42): alma(), atr(), change(), crossover(), crossunder(), cum(), dema(), dev() (+34 more)

### Community 6 - "y"
Cohesion: 0.06
Nodes (6): ii, ni, Oe, Ue, y, ze

### Community 9 - "feeds.js"
Cohesion: 0.13
Nodes (37): ALPACA_TF, alpacaCandles(), alpacaCfg(), alpacaName(), configured(), dayOf(), feedConfig(), feedError() (+29 more)

### Community 11 - "h"
Cohesion: 0.09
Nodes (9): Di, Fr(), h(), Hr(), Ms(), os(), ss(), wr (+1 more)

### Community 12 - "rt"
Cohesion: 0.10
Nodes (4): Dt(), et, rt, _t

### Community 14 - "chart.js"
Cohesion: 0.15
Nodes (31): binanceCandles(), blofinCandles(), bybitCandles(), coinbaseCandles(), dedupe(), moexCandles(), parseYahoo(), yahooCandles() (+23 more)

### Community 15 - "j"
Cohesion: 0.09
Nodes (3): j, v(), xt

### Community 16 - "Sn"
Cohesion: 0.17
Nodes (7): bn(), kn(), mn(), Sn, wn(), xn(), yn()

### Community 17 - "reference.test.js"
Cohesion: 0.11
Nodes (28): allOk(), ATR(), bars, C, CHANGE(), chopAngle(), DEV(), EMA() (+20 more)

### Community 18 - "Es"
Cohesion: 0.09
Nodes (5): Es, m(), tr, xe, ye

### Community 21 - "ot"
Cohesion: 0.10
Nodes (3): at, Lt, ot

### Community 24 - "indicators.test.js"
Cohesion: 0.08
Nodes (9): BandFill, fillPolygons(), indicatorProblems(), registerIndicator(), trialBars(), validateIndicator(), loadCustom(), bars (+1 more)

### Community 27 - "handle"
Cohesion: 0.18
Nodes (24): ALIASES, bad(), cleanName(), columns(), csvCandles(), importBars(), IMPORTS_DIR, listImports() (+16 more)

### Community 28 - "market-info.js"
Cohesion: 0.17
Nodes (23): big(), COIN_NAMES, coinFinancials(), coinOf(), count(), cryptoNews(), decode(), dividends() (+15 more)

### Community 29 - "alerts.js"
Cohesion: 0.15
Nodes (21): add(), alerts, bad(), conditionsOf(), describe(), evaluate(), evaluateOnce(), fire() (+13 more)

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
Cohesion: 0.13
Nodes (18): allOf(), backtest(), conditionFn(), EXAMPLE_STRATEGIES, INTRABAR, linePrice(), OPS, pathOf() (+10 more)

### Community 34 - "we"
Cohesion: 0.11
Nodes (6): _e(), $e, Fe, ge, oe(), we

### Community 35 - "DrawingLayer"
Cohesion: 0.14
Nodes (7): COLORS, constrain45(), DrawingLayer, FIB_LEVELS, snapToOHLC(), TOOL_BY_ID, TOOLS

### Community 36 - "a"
Cohesion: 0.25
Nodes (3): a(), d(), oi()

### Community 39 - "lib/ptq.js"
Cohesion: 0.17
Nodes (19): BOUNDS, call(), check(), disarm(), engageKillSwitch(), fail(), group(), leaseInfo() (+11 more)

### Community 40 - "scripts"
Cohesion: 0.10
Nodes (20): description, engines, node, license, name, private, scripts, check (+12 more)

### Community 41 - "ref_node_assert"
Cohesion: 0.13
Nodes (6): viewRange(), CUSTOM, H, minute, seen, H

### Community 42 - "ln"
Cohesion: 0.13
Nodes (8): an(), cn(), en(), hn(), ji(), ln, rn(), sn()

### Community 43 - "mr"
Cohesion: 0.13
Nodes (4): dr, fr, mr, vr()

### Community 44 - "getCandles"
Cohesion: 0.15
Nodes (17): isKeyProvider(), badInput(), blofinInst(), cryptoParts(), getCandles(), getQuotes(), getSpread(), isNumStr() (+9 more)

### Community 45 - "VolumeProfile"
Cohesion: 0.16
Nodes (3): RangeVolumeProfile, SessionVolumeProfile, VolumeProfile

### Community 46 - ".Rm"
Cohesion: 0.13
Nodes (6): jn(), Ln(), pn(), Un(), z(), zn()

### Community 47 - "server.js"
Cohesion: 0.12
Nodes (15): allowed(), clients, CUSTOM, customErrors, httpError(), lanAddresses(), listCustom(), mapLimit() (+7 more)

### Community 48 - "ref_node_path"
Cohesion: 0.12
Nodes (11): DATA_DIR, read(), root, child, pass, port, required, results (+3 more)

### Community 50 - "quant.js"
Cohesion: 0.27
Nodes (16): defaults(), expectedMaxSharpe(), moments(), monteCarlo(), normCdf(), normInv(), pbo(), perBar() (+8 more)

### Community 51 - ".constructor"
Cohesion: 0.14
Nodes (3): ae(), f(), te()

### Community 52 - "ri"
Cohesion: 0.16
Nodes (6): ai(), hi(), ki(), li(), ri(), xi()

### Community 53 - "dt"
Cohesion: 0.17
Nodes (5): ci(), dt, _i(), u(), ui()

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
Cohesion: 0.16
Nodes (4): ft, H, Nt(), W

### Community 65 - "quant_terminal.py"
Cohesion: 0.18
Nodes (5): add_alert(), backtest(), call(), candles(), listen()

### Community 72 - "x"
Cohesion: 0.23
Nodes (3): b(), c(), x

### Community 74 - ".Ka"
Cohesion: 0.21
Nodes (4): jt(), qt(), $t(), Ut()

### Community 77 - ".constructor"
Cohesion: 0.20
Nodes (4): Gi, Ki, N, Xi

### Community 80 - "proxy.js"
Cohesion: 0.22
Nodes (8): [major, minor], nodeHonoursProxy, proxyNote(), proxyUrl, relaunchForProxy(), lines, major, relaunched

### Community 86 - "check.js"
Cohesion: 0.20
Nodes (8): name, on, [major, minor], ready, results, root, steps, tests

### Community 88 - "q"
Cohesion: 0.22
Nodes (3): K, q(), Q

### Community 93 - "providers.test.js"
Cohesion: 0.25
Nodes (4): krakenPairMap(), btc, calls, mode

### Community 94 - "feeds.test.js"
Cohesion: 0.25
Nodes (4): calls, FILE, fiveMin, KEYS

### Community 96 - "ptq.test.js"
Cohesion: 0.29
Nodes (5): fake, H, home, killSwitch, seen

### Community 97 - "look.js"
Cohesion: 0.40
Nodes (4): chartLook(), GRIDS, LOOK_DEFAULTS, theme

### Community 102 - "ref_node_fs"
Cohesion: 0.40
Nodes (3): root, running(), same()

### Community 103 - "compute"
Cohesion: 0.60
Nodes (4): compute(), f(), row(), [symbol = 'BTCUSDT', tf = '1D', date]

### Community 105 - ".opencode/package.json"
Cohesion: 0.67
Nodes (3): dependencies, @opencode-ai/plugin@1.18.33, @opencode-ai/plugin

## Knowledge Gaps
- **1 isolated node(s):** `quant-terminal-example`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 557 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zi` connect `zi` to `lightweight-charts.standalone.production.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `quant-terminal-example` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `initPanels` be split into smaller, more focused modules?**
  _Cohesion score 0.05176085176085176 - nodes in this community are weakly interconnected._
- **Why does `Kt` connect `Kt` to `lightweight-charts.standalone.production.js`, `ot`, `le`, `U`, `.constructor`, `Tn`, `.Ka`, `gt`, `q`, `.Wa`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `zi` be split into smaller, more focused modules?**
  _Cohesion score 0.05479059093516925 - nodes in this community are weakly interconnected._
- **Why does `Mi` connect `Mi` to `lightweight-charts.standalone.production.js`, `a`, `ri`, `pi`, `.x_`, `vi`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `providers.js` be split into smaller, more focused modules?**
  _Cohesion score 0.062146892655367235 - nodes in this community are weakly interconnected._
