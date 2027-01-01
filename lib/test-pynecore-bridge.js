// Quick end-to-end test for the PyneCore bridge.
// Usage: node lib/test-pynecore-bridge.js

import * as data from "./providers.js";
import { runStrategy, listStrategies } from "./pynecore-bridge.js";

const symbol = "BTC/USDT";
const tf = "1D";
const limit = 500;

console.log("Fetching candles...");
const { candles } = await data.getCandles(symbol, tf, limit);
console.log(`Got ${candles.length} candles for ${symbol} (${tf})`);

// Pick a simple strategy for initial test
const strategies = listStrategies();
const testStrategy = strategies.find((s) => s.file.includes("20_200_sma"));
if (!testStrategy) {
  console.error("Test strategy not found!");
  process.exit(1);
}
console.log(`\nTesting: ${testStrategy.name} (${testStrategy.file})`);
console.log("Running PyneCore strategy...\n");

try {
  const start = Date.now();
  const result = await runStrategy(testStrategy.file, candles);
  const elapsed = Date.now() - start;

  console.log(`\n✅ Completed in ${elapsed}ms`);
  console.log("\n--- Stats ---");
  console.log(JSON.stringify(result.stats, null, 2));
  console.log("\n--- Trades (first 5) ---");
  console.log(JSON.stringify(result.trades.slice(0, 5), null, 2));
  console.log(`\n--- Equity curve ---`);
  console.log(`Points: ${result.equity.length}`);
  if (result.equity.length) {
    console.log(`Start: ${result.equity[0].value.toFixed(2)}`);
    console.log(`End:   ${result.equity.at(-1).value.toFixed(2)}`);
  }
  if (result._stderr) {
    console.log(`\n--- Stderr ---`);
    console.log(result._stderr);
  }
} catch (e) {
  console.error("❌ Error:", e.message);
  console.error(e.stack);
  process.exit(1);
}
