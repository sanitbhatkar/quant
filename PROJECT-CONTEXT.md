# Quant Terminal — Project Context

## What it is

A free, local trading terminal. One Node.js app, no dependencies, no cloud.
Charts, 89 indicators, 13 drawing tools, alerts, screener, heatmap, strategy
tester with quant checks, bar replay and paper trading. Runs on your machine.

Source: <https://github.com/sanitbhatkar/quant>

## Architecture

```
Browser (charts, indicators, alerts, screener, paper trading)
     │
Node.js server — REST API — data/*.json
     │                    │
     │             Feeds: Binance, Yahoo, Nasdaq, Coinbase,
     │             Kraken, OANDA, Alpaca, Polygon, Deriv, MOEX
     │
Python (PyneCore) — 449 Pine Script strategies (INR / NSE)
                     351 compatible, 98 filtered
```

- **Frontend**: `public/` — vanilla JS, no framework. TradingView Lightweight Charts for rendering.
- **Server**: `server.js` — small HTTP server, ~595 lines. All features exposed as REST endpoints.
- **Libraries**: `lib/` — providers, feeds, alerts, imports, market data, PyneCore bridge.
- **Data**: `data/` — watchlists, alerts, paper account, feed keys. Plain JSON files, not in git.

## PyneCore Bridge

The bridge at `lib/pynecore-bridge.js` runs Pine Script strategies on local NSE data:

1. Bars fetched from Yahoo Finance (`.NS` suffix) → temp CSV → PyneCore `.ohlcv`
2. Strategy runs as subprocess with 120s timeout
3. Trade output parsed and mapped to same shape as native backtester
4. INR currency patched automatically (`currency.USD` → `currency.INR`)

### Strategy library

- 449 strategies in `reference/pynecore-strategies/scripts/`
- 351 compatible (shown in dropdown), 98 filtered (use `request.security`, `request.earnings`, etc.)
- Profiler: `lib/pynecore-strategy-profiler.js` — scans all strategies, outputs JSON + Markdown
- Smoke tester: `lib/pynecore-smoke-test.js` — `--quick` (3 strategies), `--list` (9 candidates)

### Frontend integration

- Strategies appear as "PyneCore (351)" optgroup in strategy dropdown
- Selected strategies prefixed with `py:` to route to bridge API
- Rules editor hidden for PyneCore strategies (black-box Python)
- Stats rendered same as native backtest results

## Key files

| File | Purpose |
|---|---|
| `server.js` | HTTP server, all API routes |
| `lib/pynecore-bridge.js` | PyneCore subprocess runner, CSV conversion, trade parsing |
| `lib/pynecore-strategy-profiler.js` | Scans strategies, classifies complexity, checks compatibility |
| `lib/pynecore-smoke-test.js` | Smoke test runner with `--quick` and `--list` flags |
| `lib/providers.js` | Market data providers (Yahoo, Binance, Nasdaq, etc.) |
| `lib/feeds.js` | User feed configuration (Alpaca, Polygon, OANDA keys) |
| `lib/alerts.js` | Alert engine, webhook dispatch |
| `public/js/panels.js` | Frontend panels: chart controls, strategy tester, indicators |
| `public/js/api.js` | Fetch helpers for all server endpoints |
| `public/js/chart.js` | Chart rendering, TradingView Lightweight Charts wrapper |

## Constraints

- No new packages without approval
- No cloud dependency — everything runs local
- No broker connection — paper trading only
- Preserve existing native strategies alongside PyneCore ones

## Development

```bash
npm start          # Start and open browser (http://localhost:3777)
npm run doctor     # Check Node version and data source connectivity
npm test           # Offline tests (indicators, backtester, server)
npm run smoke      # Live smoke test against data providers

# PyneCore-specific
node lib/pynecore-strategy-profiler.js   # Scan all 449 strategies
node lib/pynecore-smoke-test.js --quick  # Quick smoke test (3 strategies)
node lib/pynecore-smoke-test.js --list   # Full smoke test (9 candidates)
```

## Branches

- `master` — stable releases
- `pynecore-integration` — PyneCore bridge, profiler, smoke tester, compatibility filter
