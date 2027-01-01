// PyneCore Smoke Test Runner
// Reads strategy-profile.json, picks smoke test candidates, runs them against
// real NSE data, and reports pass/fail with key metrics.
//
// Usage:
//   node lib/pynecore-smoke-test.js              # run all candidates
//   node lib/pynecore-smoke-test.js --quick      # run only 3 representative tests
//   node lib/pynecore-smoke-test.js --list       # show candidates, don't run
//
// Exit code 0 = all tests passed, 1 = some failed

import { getCandles } from "./providers.js";
import * as pyneBridge from "./pynecore-bridge.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PROFILE_PATH = path.join(ROOT, "..", "reference", "pynecore-strategies", "strategy-profile.json");
const RESULTS_PATH = path.join(ROOT, "..", "reference", "pynecore-strategies", "smoke-test-results.json");

const TEST_SYMBOL = "RELIANCE.NS";
const TEST_TF = "5m";
const TEST_BARS = 1000;

function loadProfile() {
  if (!fs.existsSync(PROFILE_PATH)) {
    console.error(`Profile not found at ${PROFILE_PATH}. Run: node lib/pynecore-strategy-profiler.js`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(PROFILE_PATH, "utf8"));
}

function getSmokeCandidates(profile, quick = false) {
  const { summary } = profile;
  if (!summary || !summary.smokeTestCandidates) {
    console.error("No smoke test candidates in profile. Run profiler first.");
    process.exit(1);
  }
  const candidates = summary.smokeTestCandidates;
  return quick ? candidates.slice(0, 3) : candidates;
}

function selectTestStrategies(profile, candidates) {
  // Match candidate filenames to full profile entries
  const { profiles } = profile;
  return candidates
    .map(c => profiles.find(p => p.file === c.file))
    .filter(Boolean);
}

async function runSmokeTest(strategy, symbol, tf, bars) {
  const start = Date.now();
  try {
    const result = await pyneBridge.runStrategy(strategy.file, bars, { symbol, tf });
    const duration = Date.now() - start;

    // Validate the response
    const checks = {
      hasTrades: Array.isArray(result.trades) && result.trades.length > 0,
      hasStats: result.stats && typeof result.stats === "object",
      hasEquity: Array.isArray(result.equity) && result.equity.length > 0,
      noPythonError: !result._stderr || !result._stderr.includes("Traceback"),
      tradeCount: result.trades.length,
      duration,
    };

    const passed = checks.hasTrades && checks.hasStats && checks.noPythonError;

    return {
      file: strategy.file,
      title: strategy.title,
      indicators: strategy.indicators,
      complexity: strategy.complexity,
      passed,
      tradeCount: checks.tradeCount,
      duration,
      netProfitPct: result.stats?.netProfitPct ?? null,
      winRatePct: result.stats?.winRatePct ?? null,
      sharpe: result.stats?.sharpe ?? null,
      hasEquity: checks.hasEquity,
      hasStats: checks.hasStats,
      error: result._stderr ? result._stderr.slice(-200) : null,
    };
  } catch (err) {
    const duration = Date.now() - start;
    return {
      file: strategy.file,
      title: strategy.title,
      indicators: strategy.indicators,
      complexity: strategy.complexity,
      passed: false,
      tradeCount: 0,
      duration,
      error: err.message,
    };
  }
}

async function run() {
  const args = process.argv.slice(2);
  const quick = args.includes("--quick");
  const listOnly = args.includes("--list");

  console.log("=== PyneCore Smoke Test ===\n");

  const profile = loadProfile();
  const candidates = getSmokeCandidates(profile, quick);
  const strategies = selectTestStrategies(profile, candidates);

  console.log(`Candidates: ${strategies.length} strategies`);
  console.log(`Symbol: ${TEST_SYMBOL}, Timeframe: ${TEST_TF}, Bars: ${TEST_BARS}`);
  console.log();

  if (listOnly) {
    for (const s of strategies) {
      console.log(`  - ${s.title} [${s.complexity}] ${s.indicators.join(", ")}`);
    }
    return;
  }

  // Fetch data once, reuse for all tests
  console.log(`Fetching ${TEST_BARS} bars of ${TEST_SYMBOL} ${TEST_TF}...`);
  let bars;
  try {
    const dataResult = await getCandles(TEST_SYMBOL, TEST_TF, TEST_BARS);
    bars = dataResult.candles;
    console.log(`Fetched ${bars.length} bars from ${dataResult.provider}\n`);
  } catch (err) {
    console.error(`Failed to fetch data: ${err.message}`);
    process.exit(1);
  }

  // Run tests sequentially (Python subprocesses are heavy)
  const results = [];
  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i];
    const progress = `${i + 1}/${strategies.length}`;
    process.stdout.write(`  [${progress}] Testing ${strategy.title}... `);

    const result = await runSmokeTest(strategy, TEST_SYMBOL, TEST_TF, bars);
    results.push(result);

    const status = result.passed ? "PASS" : "FAIL";
    const trades = result.tradeCount > 0 ? `${result.tradeCount} trades` : "no trades";
    const time = `${result.duration}ms`;
    console.log(`${status} (${trades}, ${time})`);

    if (!result.passed && result.error) {
      console.log(`    Error: ${result.error.slice(0, 200)}`);
    }
  }

  // Summary
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const totalDuration = results.reduce((s, r) => s + r.duration, 0);

  console.log(`\n=== Results ===`);
  console.log(`Passed: ${passed}/${results.length}`);
  console.log(`Failed: ${failed}/${results.length}`);
  console.log(`Total time: ${totalDuration}ms`);

  if (failed > 0) {
    console.log(`\nFailed strategies:`);
    for (const r of results.filter(r => !r.passed)) {
      console.log(`  - ${r.title}: ${r.error || "No trades generated"}`);
    }
  }

  // Save results
  const saveData = {
    timestamp: new Date().toISOString(),
    symbol: TEST_SYMBOL,
    timeframe: TEST_TF,
    bars: bars.length,
    quick,
    results,
    summary: { passed, failed, totalDuration },
  };
  fs.writeFileSync(RESULTS_PATH, JSON.stringify(saveData, null, 2));
  console.log(`\nResults saved to: ${RESULTS_PATH}`);

  process.exit(failed > 0 ? 1 : 0);
}

run().catch(err => {
  console.error(`Smoke test crashed: ${err.message}`);
  console.error(err.stack);
  process.exit(1);
});
