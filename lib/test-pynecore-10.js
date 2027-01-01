// Test 10 complex PyneCore strategies through the bridge.
// Usage: node lib/test-pynecore-10.js

import * as data from "./providers.js";
import { runStrategy, listStrategies } from "./pynecore-bridge.js";

const symbol = "BTC/USDT";
const tf = "1D";
const limit = 500;

console.log("Fetching candles...");
const { candles } = await data.getCandles(symbol, tf, limit);
console.log(`Got ${candles.length} candles for ${symbol} (${tf})\n`);

// 10 complex strategies covering different feature areas
const testFiles = [
  "strategy_supertrend_regime_confluence",         // Persistent state, regime detection
  "strategy_delta_rsi_strategy_with_filters",      // Complex RSI logic
  "strategy_ict_master_suite_trading_iq",          // Library imports (SMC/ICT)
  "strategy_hulk_grid_algorithm_v2",               // Grid/DCA pyramiding
  "strategy_rsi_overbought_oversold_divergence",   // Divergence detection
  "strategy_amazing_scalper_for_majors_with_risk_management", // Scalper with risk mgmt
  "strategy_crypto_scalper_divergence_macd_psar_ema_200",    // Multi-indicator scalper
  "strategy_macd_bb_rsi_strategy_alorse",          // Multi-indicator confluence
  "strategy_3_ema_rsi_with_trail_stop_free990_low_tf", // Trailing stop
  "strategy_2x_take_profit_move_stop_loss_to_entry",  // Dynamic TP/SL
];

const strategies = listStrategies();
const resolved = testFiles
  .map((prefix) => strategies.find((s) => s.file.startsWith(prefix)))
  .filter(Boolean);

console.log(`Resolved ${resolved.length} of ${testFiles.length} strategies\n`);
console.log("=".repeat(80));

const results = [];
const timeouts = [];

for (const strat of resolved) {
  const line = `\n${strat.name} (${strat.file})`;
  process.stdout.write(line + "\n");
  const start = Date.now();

  try {
    const result = await runStrategy(strat.file, candles);
    const elapsed = Date.now() - start;
    const stats = result.stats;
    const nTrades = result.trades.length;

    results.push({ ok: true, strat, elapsed, stats, trades: nTrades });
    console.log(
      `  ✅ ${elapsed}ms | ${nTrades} trades | ` +
      `Net: ${stats.netProfit ?? "?"} | WinRate: ${stats.winRatePct ?? "?"}% | ` +
      `PF: ${stats.profitFactor ?? "?"} | Sharpe: ${stats.sharpeRatio ?? "?"}`
    );
  } catch (e) {
    const elapsed = Date.now() - start;
    results.push({ ok: false, strat, elapsed, error: e.message.slice(0, 200) });
    console.log(`  ❌ ${elapsed}ms | ${e.message.slice(0, 120)}`);
  }
}

console.log("\n" + "=".repeat(80));
console.log("\n--- Summary ---");
const passed = results.filter((r) => r.ok);
const failed = results.filter((r) => !r.ok);
const avgTime = Math.round(passed.reduce((s, r) => s + r.elapsed, 0) / (passed.length || 1));

console.log(`Passed: ${passed.length}/${results.length}`);
console.log(`Failed: ${failed.length}/${results.length}`);
console.log(`Avg run time (passed): ${avgTime}ms`);

if (failed.length) {
  console.log("\n--- Failures ---");
  for (const f of failed) {
    console.log(`  ${f.strat.file}: ${f.error.slice(0, 150)}`);
  }
}

console.log("\n--- Passed strategies ---");
for (const p of passed) {
  console.log(
    `  ${p.strat.file}: ${p.trades} trades, ` +
    `net=${p.stats.netProfit}, winRate=${p.stats.winRatePct}%, PF=${p.stats.profitFactor}`
  );
}
