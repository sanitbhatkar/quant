# PyneCore Strategies — Skill Reference

## What It Is
449 TradingView community strategies + 471 indicators + 85 Pine libraries, compiled from Pine Script to Python via PyneComp v6.0.
Bit-for-bit verified against TradingView: 355M+ values compared, 896K+ trades validated.

## Repo Structure (reference/pynecore-strategies/)
```
pynecore-strategies/
├── assets/                        ← Original Pine Script sources
│   ├── strategy/                  ← 449 strategy Pine sources
│   │   ├── bit-exact/             ← 384 strategies that match TradingView exactly
│   │   ├── verified/              ← 65 strategies within tolerance band
│   │   └── unverified/            ← 85 untested against TradingView
│   ├── indicator/                 ← 471 indicator Pine sources
│   └── lib/                       ← 85 Pine library sources
├── scripts/                       ← Compiled Python scripts
│   ├── strategy_*.py              ← Compiled strategies
│   ├── indicator_*.py             ← Compiled indicators
│   └── lib/                       ← Compiled library imports
├── data/                          ← OHLCV cache (.ohlcv files)
├── config/                        ← API keys, settings (gitignored)
└── output/                        ← Backtest results (trades.csv, strat.csv)
```

## PyneCore Engine Mechanics
```python
"""@pyne"""
from pynecore.lib import close, script, strategy, ta
from pynecore.types import Series, Persistent

@script.strategy('MyStrategy', overlay=True, ...)
def main(
    length=input.int(14, minval=1),
    src: Series[float] = input(close)
):
    # Pine-style bar-by-bar execution
    rsi = ta.rsi(close, length)
    ma = ta.sma(close, length * 2)

    if ta.crossover(rsi, 50):
        strategy.entry('Long', strategy.long)

    if ta.crossunder(rsi, 50):
        strategy.close('Long')

# State that persists across bars
counter: Persistent[int] = 0
counter += 1  # Increments each bar

# Series history
price: Series[float] = close
prev_close = price[1]  # Previous bar close
# Pine series (history via [n])
```

## Key PyneCore Concepts
- `Series` type: History accessible via indexing (`close[1]`, `rsi[5]`)
- `Persistent`: Value persists from bar to bar
- Function isolation: Each call site has its own Persistent state
- AST transformations: `@pyne` marker triggers automatic bar-by-bar rewrite
- No look-ahead bias: Signals on close, fills at next open

## Strategy Categories & Quality Tiers

### Tier 1: Bit-Exact (384 strategies)
Match TradingView output exactly, bar-for-bar, value-for-value
- `strategy_simple_ema_long_only_strategy_yeBIG7oZ.py`
- `strategy_rsi_sma_crossover_strategy_ZINSYeR8.py`
- `strategy_supertrend_confluence_mpjNqADq.py`
- `strategy_alpha_trend_strategy_uvkI3QJC.py`

### Tier 2: Verified (65 strategies)
Match within published tolerance band
- `strategy_macd_bb_rsi_strategy_alorse_6xo9yMmT.py`
- `strategy_kama_strategy_kaufman_s_adaptive_moving_average_h8cfMnVH.py`
- `strategy_trendmaster_pro_2_3_with_alerts_mVkDf8qh.py`

### Tier 3: Unverified (85 strategies)
Compiled but not compared against TradingView

## 85 Pine Libraries (scripts/lib/)
Key libraries that indicators/strategies import:
```
TradingView/ta              ← Core math functions
PineCoders/Time            ← Time/date utilities
PineCoders/lower_tf        ← Multi-timeframe helpers
Trendoscope/Zigzag         ← ZigZag implementation
HeWhoMustNotBeNamed/enhanced_ta  ← Custom ta functions
PineCoders/ConditionalAverages  ← SMA/EMA/DEMA/etc
Trading-IQ/ICTlibrary      ← ICT concepts, Fair Value Gaps
TFlab/FVGDetectorLibrary   ← Fair Value Gap detection
TFlab/LiquidityFinderLibrary ← Liquidity analysis
```

## Strategy Execution Model
```python
# Entry/exit model in JSON format
{
  "initialCapital": 100000,
  "default_qty_type": strategy.percent_of_equity,
  "default_qty_value": 100,
  "commission_type": strategy.commission.percent,
  "commission_value": 0.1,
  "close_by_id": True,
  "na_bool": True,
  # Strategy entry model
}
```

## Strategy Execution Model (Pine Script)
- Signals on close
- Fills at open next bar
- Position closed before entry on reversal
- Commission, slippage configurable
- Multi-trace stop/take profit
- Bar-by-bar persistence
- Can access ANY indicator via `ta.*`

## Strategy Conversion: PyneCore → JSON Strategy
### What Works Directly
- ✅ Simple indicator crossovers (MA, RSI, MACD)
- ✅ Threshold-based entries/exits
- ✅ Multi-condition entries/exits (AND logic)
- ✅ Stop loss, take profit via JSON params
- ✅ Time-based exits via JSON params

### What Needs Workaround or Fails
- ❌ Indicator-on-indicator (SMA of MACD histogram)
- ❌ Dynamic indicator parameters (length changes with price)
- ❌ Custom Pine functions (KAMA, ZigZag, ICT)
- ❌ Persistent state across bars (no [1] equivalent)
- ❌ Multi-timeframe rules in JSON
- ❌ Complex if/else logic trees
- ❌ Library-dependent strategies
- ❌ Strategies with 4+ indicator comparisons at entry

### Conversion Patterns (PyneCore → JSON)
```python
# PyneCore
macd_hist = macd.macd - macd.signal
entry = ta.crossover(macd_hist, 0) and rsi < 50 and close < bb_upper
```
```json
// JSON
{
  "entryLong": [
    { "left": "macd.hist", "op": ">", "right": 0 },  // Approximate crossover
    { "left": "rsi", "op": "<", "right": 50 },
    { "left": "close", "op": "<", "right": "bb.upper" }
  ]
}
```

## PyneCore Indicators Available (471 total)
- Trend: All MA types (SMA, EMA, WMA, DEMA, T3, KAMA, ZLEMA, TSF)
- Oscillators: RSI, CCI, CMO, Stochastic, MFI, Awesome Oscillator
- Volatility: ATR, True Range, Bollinger Bands
- Volume: OBV, CMF, MFI, VWAP
- Pattern: 123 Reversal, Engulfing, Morning Star
- Custom: ICT concepts, Fair Value Gaps, Order Blocks
- Advanced: Supertrend, Donchian, Envelopes, Ichimoku

## PyneCore Strategy Examples That Convert Well
- ✅ `strategy_ema_cross_9x21_yeBIG7oZ` → Simple MA crossover
- ✅ `strategy_macd_bb_rsi_alorse_6xo9yMmT` → Multi-condition
- ✅ `strategy_supertrend_advance_pullback_IRCgOETG` → Supertrend + filters
- ✅ `strategy_combo_123_reversal_rsi_IuTkaU1w` → Pattern + oscillators
- ✅ `strategy_obv_oscillator_VQjItUaK` → Volume-based

## PyneCore Strategies That WON'T Convert Directly
- ❌ `strategy_kama_kaufman_s_adaptive` → Uses custom KAMA not in 89 indicators
- ❌ `strategy_ict_master_suite` → Requires ICT libraries
- ❌ `strategy_delta_rsi` → Custom delta calculations
- ❌ `strategy_momentum_sequence` → Complex state machine
- ❌ `strategy_flawless_victory` → Uses ML concepts not expressible in JSON
- ❌ `strategy_crypto_bot_lower_tf` → Relies on lower timeframe data fetching

## PyneCore Data (OHLCV)
```
PyneCore uses: .ohlcv files, CCXT data feeds
Format: time, open, high, low, close, volume
```

## PyneCore Execution (How to Run Strategy)

### Via CLI
```bash
pyne run strategy_file.py ccxt:GATE:BTC/USDT@60 --from 2025-09-25
pyne run strategy_file.py data_file.ohlcv
```

### Via HTTP API (Server)
```bash
curl -X POST http://localhost:3777/api/backtest \
  -H "x-qt: 1" \
  -H "Content-Type: application/json" \
  -d '{"symbol":"BTCUSDT","tf":"1D", "strategy": {...}}'
```

### Via Python Direct
```python
import pynecore
from pynecore.lib import close, strategy, ta
result = pynecore.run('strategy_file.py', 'ccxt:BYBIT:BTC/USDT:USDT@1D')
```

## Key Differences: PyneCore vs Quant Terminal
| Feature | PyneCore | Quant Terminal |
|---------|----------|----------------|
| Execution Model | Bar-by-bar Python AST | JSON rule engine |
| State | Persistent variables, [n] history | Stateless JSON rules |
| Indicators | 471 + 85 libs | 89 built-in |
| Chaining | ✅ (SMA of RSI, etc.) | ❌ (no indicator-on-indicator) |
| Multi-TF | ✅ (request.security) | ❌ (single TF per JSON) |
| Data Sources | CCXT exchanges | Binance, Yahoo, Coinbase, Kraken, Deriv |
| Verification | Bit-for-bit vs TradingView | None |
| Subprocess | ✅ (Python runtime) | ❌ (JS only) |

## Integration Strategy
### Phase 1: Convert 5-10 Strategies
Pick strategies that use ONLY the 89 Quant Terminal indicators.
Verify conversion matches original backtest results.

### Phase 2: Add Missing Indicators
Add 3-5 custom indicators needed for top-converting strategies:
- KAMA (adaptive MA)
- SuperTrend (already have)
- 123 Reversal pattern detection

### Phase 3: Bridge for Complex Strategies
Python subprocess bridge for strategies that:
- Use custom Pine libraries
- Have persistent state
- Need indicator-on-indicator
- Require multi-timeframe logic

### Priority Strategies to Convert
1. ✅ `strategy_simple_ema_cross_yeBIG7oZ`
2. ✅ `strategy_macd_bb_rsi_alorse_6xo9yMmT`
3. ✅ `strategy_supertrend_advance_IRCgOETG`
4. ✅ `strategy_combo_123_reversal_IuTkaU1w`
5. ✅ `strategy_obv_VQjItUaK`
6. ❌ `strategy_flawless_victory_i3Uc79fF` (ML, skip)
7. ❌ `strategy_ict_master_suite` (ICT libs, skip)
8. ❌ `strategy_kama_kaufman_h8cfMnVH` (KAMA, add indicator)
9. ❌ `strategy_crypto_bot_IS7yz9s4` (multi-TF, bridge)
10. ❌ `strategy_delta_rsi_0OdCms2T` (custom calc, bridge)

## Files for Conversion Reference
```
scripts/strategy_*.py              ← Strategy implementations
assets/strategy/bit-exact/*.pine   ← Original Pine sources
scripts/lib/                     ← Library implementations
```
