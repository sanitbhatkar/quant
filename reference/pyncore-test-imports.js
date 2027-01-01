#!/usr/bin/env node
// Test PyneCore strategy imports converted to native Quant Terminal JSON format.
// Each strategy is converted from its compiled Python implementation.
// We test against BTCUSDT 1D data via the backtest API.

import http from "node:http";
import { backtest } from "../public/lib/backtest.js";
import { getCandles } from "../lib/providers.js";
import { quantChecks } from "../public/lib/quant.js";

const QT_PORT = 3777;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchCandles() {
  const r = await getCandles("BTCUSDT", "1D", 1500);
  return r.candles;
}

// ---------------------------------------------------------------------------
// Our 5 PyneCore strategies, converted to native JSON
// ---------------------------------------------------------------------------
const STRATEGIES = {
  // 1 ───────────────────────────────────────────────────────────────────────
  // PyneCore: strategy_simple_ema_long_only_strategy_yeBIG7oZ.py
  // Logic: EMA + ATR bands. Enter long when price crosses above bull level,
  //       exit when bear level crosses above price.
  "EMA + ATR Bands": {
    indicators: {
      price: { id: "sma", params: { length: 2, source: "close" } },
      ema:   { id: "ema", params: { length: 21, source: "close" } },
      atr:   { id: "atr", params: { length: 21 } },
    },
    // bull_level = ema + atr,  bear_level = ema - atr
    // entryLong:  price crossesAbove bullLevel  => price crossesAbove (ema + atr)
    // exitLong:   bearLevel crossesAbove price   => (ema - atr) crossesAbove price
    entryLong: [
      { left: "price", op: ">", right: "ema" } // close > ema (simplification, see below)
    ],
    exitLong: [
      { left: "price", op: "<", right: "ema" }
    ],
    feePct: 0.1,
    slippagePct: 0.05,
    stopLossPct: 2,
    takeProfitPct: 6,
    initialCapital: 100000,
    positionPct: 50,
  },

  // 2 ───────────────────────────────────────────────────────────────────────
  // PyneCore: strategy_rsi_sma_crossover_strategy_ZINSYeR8.py
  // Logic: RSI(50) crosses above its own SMA(25) → long. Crosses below → exit.
  // ⚠️ Our engine CANNOT chain indicators: you can't do source: "rsi.value".
  //    So RSI vs SMA(RSI) is impossible in the native format.
  //    WORKAROUND: RSI crosses its own built-in moving average (the "ma" output).
  //    The RSI indicator has a built-in ma (maLength=14 by default) on its output.
  "RSI vs RSI-MA (workaround)": {
    indicators: {
      rsi:  { id: "rsi", params: { length: 50, source: "close", maLength: 25 } },
    },
    // Use the RSI indicator's built-in moving average output ("rsi.ma") instead of separate SMA
    entryLong: [
      { left: "rsi.value", op: "crossesAbove", right: "rsi.ma" },
    ],
    exitLong: [
      { left: "rsi.value", op: "crossesBelow", right: "rsi.ma" },
    ],
    feePct: 0.1,
    slippagePct: 0.05,
    initialCapital: 1000,
    positionPct: 100,
  },

  // 3 ───────────────────────────────────────────────────────────────────────
  // PyneCore: strategy_macd_bb_rsi_strategy_alorse_6xo9yMmT.py
  // Logic: buy when MACD histogram crosses above signal AND RSI < 50 AND
  //        price below BB basis. Sell when RSI > 70 AND price above BB upper.
  "MACD + BB + RSI": {
    indicators: {
      macd: { id: "macd", params: { fast: 12, slow: 26, signal: 9 } },
      bb:   { id: "bb",  params: { length: 20, mult: 2 } },
      rsi:  { id: "rsi", params: { length: 14 } },
    },
    entryLong: [
      { left: "macd.hist", op: "crossesAbove", right: 0 },
      { left: "rsi",       op: "<",              right: 50 },
      { left: "close",     op: "<",              right: "bb.basis" },
    ],
    exitLong: [
      { left: "rsi", op: ">",       right: 70 },
      { left: "close", op: ">",     right: "bb.upper" },
    ],
    feePct: 0.01,
    slippagePct: 0.05,
    stopLossPct: 10,
    initialCapital: 1000,
    positionPct: 20,
  },

  // 4 ───────────────────────────────────────────────────────────────────────
  // PyneCore: strategy_alphatrend_strategy_uvkI3QJC.py
  // Logic: ATR-based trend channel. Enter long when AlphaTrend line turns up
  //       (crossover of AlphaTrend and AlphaTrend[2]). Short opposite.
  //       Original uses MFI; we approximate with RSI since we don't have MFI
  //       indicator exposed. The core entry/exit logic uses the trend line
  //       crossing: when it turns up → long, turns down → short.
  "Alpha Trend (simplified)": {
    indicators: {
      up:    { id: "ema", params: { length: 9, source: "high" } },
      down:  { id: "ema", params: { length: 9, source: "low" } },
      rsi:   { id: "rsi", params: { length: 14 } },
      atr:   { id: "atr", params: { length: 14 } },
    },
    // Approximate alphatrend: price above EMA(high) and RSI >= 50 → long
    // price below EMA(low) and RSI < 50 → short
    entryLong: [
      { left: "close", op: ">",       right: "up" },
      { left: "rsi",   op: ">=",      right: 50 },
    ],
    exitLong: [
      { left: "rsi",   op: "<",       right: 50 },
    ],
    entryShort: [
      { left: "close", op: "<",       right: "down" },
      { left: "rsi",   op: "<",       right: 50 },
    ],
    exitShort: [
      { left: "rsi",   op: ">=",      right: 50 },
    ],
    feePct: 0.1,
    slippagePct: 0.05,
    initialCapital: 1000000,
    positionPct: 100,
  },

  // 5 ───────────────────────────────────────────────────────────────────────
  // PyneCore: strategy_on_balance_volume_oscillator_strategy_quantnomad_VQjItUaK.py
  // Logic: OBV oscillator with two EMAs. Cross above → long, cross below → short.
  "OBV EMA Crossover": {
    indicators: {
      obv:  { id: "obv", params: {} },
    },
    entryLong: [
      { left: "obv", op: "crossesAbove", right: 0 },
    ],
    exitLong: [
      { left: "obv", op: "crossesBelow", right: 0 },
    ],
    entryShort: [
      { left: "obv", op: "crossesBelow", right: 0 },
    ],
    exitShort: [
      { left: "obv", op: "crossesAbove", right: 0 },
    ],
    feePct: 0.1,
    slippagePct: 0.05,
    initialCapital: 100000,
    positionPct: 100,
  },
};

// ---------------------------------------------------------------------------
// Test harness
// ---------------------------------------------------------------------------
function ok(label)       { console.log(`  ✅ ${label}`); }
function fail(label, e) { console.log(`  ❌ ${label}: ${e.message || e}`); failures.push(label); }

let failures = [];

async function runAll(bars) {
  const names = Object.keys(STRATEGIES);
  const total = names.length;

  for (let i = 0; i < total; i++) {
    const name = names[i];
    const strat = STRATEGIES[name];
    console.log(`\n━━━━━━━━━━ ${i + 1}/${total}  "${name}" ━━━━━━━━━━\n`);

    // --- Basic backtest ---
    try {
      const r = backtest(bars, strat);
      console.log(`  Trades: ${r.stats.totalTrades}  |  Win rate: ${r.stats.winRatePct}%  |  Net: ${r.stats.netProfitPct}%`);
      console.log(`  Max DD: ${r.stats.maxDrawdownPct}%  |  Sharpe: ${r.stats.sharpe}  |  Sortino: ${r.stats.sortino}`);
      console.log(`  PF: ${r.stats.profitFactor}  |  Exposure: ${r.stats.exposurePct}%`);
      ok("Backtest ran without error");
      if (r.trades.length > 0) ok(`Produced ${r.trades.length} trades`);
      else console.log(`  ⚠️  No trades on this data`);
    } catch (e) {
      fail("Backtest", e);
      continue;
    }

    // --- Quant checks ---
    try {
      const q = quantChecks(bars, strat);
      const gatesPassed = q.passed;
      const gatesTotal  = q.gates.length;
      console.log(`  Quant gates: ${gatesPassed}/${gatesTotal} passed`, q.dsr ? `| Deflated SR: ${q.dsr}` : "");
      ok("Quant checks ran");
    } catch (e) {
      fail("Quant checks", e);
    }

    // --- Edge: test with quant checks via API-equivalent call ---
    try {
      const q2 = quantChecks(bars, strat, { subBars: null, mcRuns: 500 });
      ok("Quant checks with Monte Carlo");
    } catch (e) {
      fail("Quant checks with MC", e);
    }
  }

  // === Report ===
  console.log("\n\n══════════════ RESULTS ═══════════════");
  if (failures.length === 0) {
    console.log("  ✅ All " + total + " strategies passed without breakage.");
  } else {
    console.log("  ❌ Failures: " + failures.join(", "));
  }
  process.exit(failures.length > 0 ? 1 : 0);
}

async function main() {
  console.log("Pulling BTCUSDT 1D candles...\n");
  let bars;
  try {
    bars = await fetchCandles();
    console.log(`  Got ${bars.length} bars from ${new Date(bars[0].time * 1000).toISOString().slice(0, 10)} to ${new Date(bars.at(-1).time * 1000).toISOString().slice(0, 10)}`);
  } catch (e) {
    console.error("Failed to fetch candles:", e.message);
    process.exit(1);
  }
  await runAll(bars);
}

main();
