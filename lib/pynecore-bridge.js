// PyneCore bridge: runs compiled PyneCore strategies as subprocesses.
// Takes OHLCV bars, spawns Python via the pre-built venv, returns trades + stats
// in the same shape as the native backtest engine (backtest.js).
//
// No persistent CSV files: temp directory is created per request and cleaned up.

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PYNEDIR = path.join(ROOT, "..", "reference", "pynecore-strategies");
const SCRIPTS = path.join(PYNEDIR, "scripts");

// Resolve the Python binary inside the pre-built venv.
// Falls back to `uv run pyne` if .venv is missing.
function resolvePython() {
  const venvPython = path.join(PYNEDIR, ".venv", "bin", "python3");
  if (fs.existsSync(venvPython)) return venvPython;
  return null;
}

// ---------- CSV helpers ----------

// Write OHLCV bars (from Quant Terminal providers) to a CSV file PyneCore can read.
// Format: time,open,high,low,close,volume
function barsToCSV(bars) {
  const lines = ["time,open,high,low,close,volume"];
  for (const b of bars) {
    // Quant Terminal uses seconds; PyneCore CSV expects seconds too
    lines.push([b.time, b.open, b.high, b.low, b.close, b.volume ?? 0].join(","));
  }
  return lines.join("\n");
}

// Parse PyneCore's trades CSV. Each trade has two rows: Entry and Exit.
// Columns: Trade #, Bar Index, Type, Signal, Date/Time, Price USD, Contracts,
//          Profit USD, Profit %, Cumulative profit USD, Cumulative profit %,
//          Run-up USD, Run-up %, Drawdown USD, Drawdown %
function parseTradeCSV(text) {
  if (!text) return [];
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  // Group rows by Trade # — each trade has an Entry row and an Exit row
  const rawRows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = parseCSVLine(lines[i]);
    if (vals.length < 4) continue;
    rawRows.push({
      tradeNum: parseInt(vals[0].trim()),
      barIndex: parseInt(vals[1].trim()),
      type: vals[2].trim(), // "Entry long", "Exit short", etc.
      signal: vals[3].trim(),
      dateTime: vals[4].trim(),
      price: parseFloat(vals[5]) || 0,
      contracts: parseFloat(vals[6]) || 0,
      profit: parseFloat(vals[7]) || 0,
      profitPct: parseFloat(vals[8]) || 0,
    });
  }

  // Group by trade number
  const grouped = {};
  for (const row of rawRows) {
    if (!row.tradeNum) continue;
    if (!grouped[row.tradeNum]) grouped[row.tradeNum] = { entry: null, exit: null };
    const lower = row.type.toLowerCase();
    if (lower.startsWith("entry")) {
      grouped[row.tradeNum].entry = row;
    } else if (lower.startsWith("exit")) {
      grouped[row.tradeNum].exit = row;
    }
  }

  const trades = [];
  for (const num of Object.keys(grouped).map(Number).sort((a, b) => a - b)) {
    const g = grouped[num];
    if (!g.entry || !g.exit) continue;

    const side = g.entry.type.toLowerCase().includes("long") ? "long" : "short";
    const entryTime = parseTimestamp(g.entry.dateTime);
    const exitTime = parseTimestamp(g.exit.dateTime);
    const pnl = g.exit.profit; // Profit is reported on the Exit row
    const pnlPct = g.exit.profitPct;
    const bars = Math.max(1, g.exit.barIndex - g.entry.barIndex);

    trades.push({
      side,
      entryTime,
      exitTime,
      entryPrice: g.entry.price,
      exitPrice: g.exit.price,
      qty: g.entry.contracts || 1,
      pnl,
      pnlPct,
      bars,
      entryReason: g.entry.signal,
      exitReason: g.exit.signal,
    });
  }
  return trades;
}

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseTimestamp(val) {
  if (!val) return 0;
  // Try ISO date string first (PyneCore outputs "2026-03-07T00:00:00+0000")
  const d = new Date(val);
  if (!isNaN(d.getTime())) {
    return Math.floor(d.getTime() / 1000);
  }
  // Fall back to raw number
  const num = parseFloat(val);
  if (!isNaN(num)) {
    if (num > 1e12) return Math.floor(num / 1000);
    return Math.floor(num);
  }
  return 0;
}

// Parse PyneCore's strategy stats CSV.
// Format: Metric,All USD,All %,Long USD,Long %,Short USD,Short %
function parseStratCSV(text, bars) {
  if (!text) return {};
  const lines = text.trim().split("\n");

  // Build a lookup: metric name -> { usd: col1, pct: col2 }
  const metrics = {};
  for (let i = 1; i < lines.length; i++) {
    const vals = parseCSVLine(lines[i]);
    if (vals.length < 3) continue;
    const key = vals[0].trim().toLowerCase().replace(/\s+/g, "_");
    metrics[key] = {
      usd: (vals[1] ?? "").trim(),
      pct: (vals[2] ?? "").trim(),
    };
  }

  const netProfit = parseFloat(metrics["net_profit"]?.usd ?? "0");
  const netProfitPct = parseFloat(metrics["net_profit"]?.pct ?? "0");
  const totalTrades = parseInt(metrics["total_trades"]?.usd ?? "0");
  const winRate = parseFloat(metrics["percent_profitable"]?.pct ?? metrics["percent_profitable"]?.usd ?? "0");
  const maxDD = parseFloat(metrics["max_equity_drawdown"]?.pct ?? "0");
  const profitFactor = parseFloat(metrics["profit_factor"]?.usd ?? "0");
  const sharpe = parseFloat(metrics["sharpe_ratio"]?.usd ?? "0");

  const periodsPerYear = bars.length > 1
    ? (365 * 86400) / ((bars.at(-1).time - bars[0].time) / (bars.length - 1))
    : 252;

  const avgTradePct = totalTrades > 0 ? (netProfitPct / totalTrades) : null;
  return {
    netProfit: isNaN(netProfit) ? 0 : Math.round(netProfit * 100) / 100,
    netProfitPct: isNaN(netProfitPct) ? null : Math.round(netProfitPct * 100) / 100,
    totalTrades,
    winRatePct: isNaN(winRate) ? null : Math.round(winRate * 100) / 100,
    maxDrawdownPct: isNaN(maxDD) ? null : Math.round(maxDD * 100) / 100,
    profitFactor: isNaN(profitFactor) ? null : Math.round(profitFactor * 100) / 100,
    sharpe: isNaN(sharpe) ? null : Math.round(sharpe * 100) / 100,
    sharpeRatio: isNaN(sharpe) ? null : Math.round(sharpe * 100) / 100,
    sortino: null,
    avgTradePct: isNaN(avgTradePct) ? null : Math.round(avgTradePct * 100) / 100,
    exposurePct: null,
    buyHoldPct: null,
    periodsPerYear,
    source: "pynecore",
  };
}

// ---------- Temp directory management ----------

let tempCounter = 0;
function createTempDir() {
  const dir = path.join(os.tmpdir(), `qt-pyne-${Date.now()}-${++tempCounter}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function cleanupTemp(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    // Best effort cleanup
  }
}

// ---------- Strategy discovery ----------

// Scan for available PyneCore strategy files.
let strategyCache = null;

// Patterns that make a strategy incompatible with our single-symbol runner.
// Checked at list-time so incompatible strategies are hidden from the dropdown.
const INCOMPATIBLE_PATTERNS = [
  /request\.security\b/,       // multi-timeframe data fetch — needs extra data feeds
  /request\.earnings\b/,       // not implemented in PyneCore
  /request\.pivot\b/,          // not implemented in PyneCore
  /request\.gaps\b/,           // not implemented in PyneCore
];

function isStrategyCompatible(filePath) {
  try {
    const source = fs.readFileSync(filePath, "utf8");
    return !INCOMPATIBLE_PATTERNS.some((p) => p.test(source));
  } catch {
    return false; // unreadable file = hide it
  }
}

export function listStrategies() {
  if (strategyCache) return strategyCache;

  if (!fs.existsSync(SCRIPTS)) {
    strategyCache = [];
    return strategyCache;
  }

  const files = fs.readdirSync(SCRIPTS).filter((f) => f.startsWith("strategy_") && f.endsWith(".py"));
  const strategies = files
    .filter((f) => isStrategyCompatible(path.join(SCRIPTS, f))) // skip incompatible strategies
    .map((f) => {
      // Extract name from filename: strategy_<name>_<hash>.py
      const stripped = f.replace(/^strategy_/, "").replace(/_[a-zA-Z0-9]{8,}\.py$/, "").replace(/\.py$/, "");
      // Human-readable name: split on underscores, title case
      const name = stripped.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      return {
        file: f,
        name,
        path: path.join(SCRIPTS, f),
      };
    });

  strategyCache = strategies;
  return strategies;
}

// Clear cache when strategies are added/removed
export function resetStrategyCache() {
  strategyCache = null;
}

// ---------- Runner ----------

// Convert Quant Terminal timeframe (5m, 15m, 1h, 1d, 1w) to PyneCore format.
// PyneCore accepts: plain number (minutes), 1D, 1W, 1M
function toPyneCoreTimeframe(tf) {
  if (!tf || typeof tf !== "string") return "5";
  const lower = tf.toLowerCase();
  if (lower === "1d" || lower === "240m") return "1D";
  if (lower === "1w" || lower === "1680m") return "1W";
  if (lower === "1mo" || lower === "1m") return "1M";
  // Minutes: strip 'm' suffix, or parse hours
  if (lower.endsWith("m")) return lower.slice(0, -1) || "5";
  if (lower.endsWith("h")) {
    const hours = parseInt(lower, 10);
    return String(hours * 60);
  }
  // Already a number or PyneCore-compatible
  return tf;
}

// Run a PyneCore strategy on OHLCV bars.
// Returns { trades, stats, equity } in the same shape as backtest.js.
// Accepts optional symbol and tf (timeframe) for accurate SymInfo.
export function runStrategy(strategyFile, bars, { symbol: reqSymbol, tf: reqTf } = {}) {
  if (!fs.existsSync(PYNEDIR)) {
    return Promise.reject(new Error("PyneCore not installed. See README for setup instructions."));
  }
  return new Promise((resolve, reject) => {
    const tmpDir = createTempDir();
    let resolved = false;

    function done(result) {
      if (resolved) return;
      resolved = true;
      cleanupTemp(tmpDir);
      resolve(result);
    }

    function fail(err) {
      if (resolved) return;
      resolved = true;
      cleanupTemp(tmpDir);
      reject(err);
    }

    // 1. Write CSV data file
    const csvPath = path.join(tmpDir, "data.csv");
    fs.writeFileSync(csvPath, barsToCSV(bars));

    // 2. Write a minimal TOML config (required by PyneCore)
    const tomlPath = path.join(tmpDir, "data.toml");
    const symbol = reqSymbol || "SYNTH";
    const rawTf = reqTf || "1D";
    const tf = toPyneCoreTimeframe(rawTf);
    const tomlContent = `[symbol]
prefix = "QT"
description = "Quant Terminal data"
ticker = "${symbol}"
currency = "INR"
basecurrency = "${symbol}"
period = "${tf}"
type = "share"
mintick = 0.05
pricescale = 100
minmove = 1
pointvalue = 1.0
mincontract = 1
timezone = "Asia/Kolkata"
session = "regular"
volumetype = "base"
taker_fee = 0.001
maker_fee = 0.001
`;
    fs.writeFileSync(tomlPath, tomlContent);

    // 3. Read strategy source and patch currency to INR.
    //    Many strategies have currency=currency.USD from US-market Pine Scripts.
    //    For NSE data, force INR so PnL stays in rupees.
    const originalScriptPath = path.resolve(SCRIPTS, strategyFile);
    let strategySource = fs.readFileSync(originalScriptPath, "utf8");

    // Override USD currency in @script.strategy decorator
    strategySource = strategySource.replace(
      /currency\s*=\s*currency\.USD/g,
      "currency=currency.INR"
    );

    // Write patched source to temp file
    const patchedScriptPath = path.join(tmpDir, "patched_strategy.py");
    fs.writeFileSync(patchedScriptPath, strategySource);

    // Also patch the runner script to use INR
    const runnerPath = path.join(tmpDir, "runner.py");

    const runnerCode = `
import sys, json, csv, io, os, pathlib
sys.path.insert(0, '${PYNEDIR}')

# Override output paths to our temp directory
tmp_out = pathlib.Path('${tmpDir}')

# Import and run the strategy
from pynecore.core.data_converter import DataConverter
from pynecore.core.ohlcv import ChartBarWindow, OHLCVReader
from pynecore.core.syminfo import SymInfo
from pynecore.core.script_runner import ScriptRunner

csv_file = pathlib.Path('${csvPath}')
toml_file = pathlib.Path('${tomlPath}')
script_file = pathlib.Path('${patchedScriptPath}')

# Convert CSV to OHLCV format
converter = DataConverter()
try:
    converter.convert_to_ohlcv(csv_file, provider="generic", symbol="${symbol}", force=True)
except Exception as e:
    print(json.dumps({"_error": str(e)}), flush=True)
    sys.exit(1)

ohlcv_path = csv_file.with_suffix('.ohlcv')

# Load symbol info
try:
    syminfo = SymInfo.load_toml(toml_file)
except Exception:
    # Create minimal syminfo with required keyword arguments
    # period must be a valid timeframe string (data feed timeframe), not a date period
    # opening_hours uses datetime.time objects, not integers
    from datetime import time as dt_time
    nse_open = dt_time(9, 15, 0)
    nse_close = dt_time(15, 30, 0)
    from pynecore.core.syminfo import SymInfoInterval
    oh = [SymInfoInterval(d, nse_open, nse_close) for d in range(5)]  # Mon-Fri
    syminfo = SymInfo(
        prefix='',
        description='',
        ticker='${symbol}',
        currency='INR',
        period='${tf}',
        type='share',
        mintick=0.05,
        pricescale=100,
        pointvalue=1.0,
        mincontract=1,
        timezone='Asia/Kolkata',
        opening_hours=oh,
        session_starts=[],
        session_ends=[]
    )

# Output paths in temp dir
plot_path = tmp_out / "output.csv"
trade_path = tmp_out / "trades.csv"
strat_path = tmp_out / "strat.csv"

# Run the strategy
with OHLCVReader(ohlcv_path) as reader:
    start_ts = reader.start_timestamp
    end_ts = reader.end_timestamp
    size = reader.get_size(start_ts, end_ts)
    chart_bar_window = ChartBarWindow(reader.path, start_ts, end_ts)
    ohlcv_iter = chart_bar_window.bars()

    runner = ScriptRunner(
        script_file, ohlcv_iter, syminfo, last_bar_index=size - 1,
        last_bar_time=reader.get_last_bar_time(start_ts, end_ts),
        plot_path=plot_path, strat_path=strat_path, trade_path=trade_path,
        lossless_volume=True, lossless_prices=True,
        chart_bar_window=chart_bar_window,
    )
    runner.run()

# Signal completion by writing a marker file
(tmp_out / "done").write_text("ok")
`;
    fs.writeFileSync(runnerPath, runnerCode);

    // 4. Spawn Python subprocess
    const pythonBin = resolvePython();

    // Validate strategy file exists
    if (!fs.existsSync(originalScriptPath)) {
      return fail(new Error(`Strategy file not found: ${strategyFile}`));
    }

    const childArgs = [runnerPath];
    const childEnv = { ...process.env, PYTHONUNBUFFERED: "1" };

    const child = spawn(pythonBin ?? "python3", childArgs, {
      cwd: PYNEDIR,
      env: childEnv,
      timeout: 120000, // 2 minute timeout
    });

    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    // Check for completion via marker file polling
    const markerPath = path.join(tmpDir, "done");
    const checkInterval = setInterval(() => {
      if (fs.existsSync(markerPath)) {
        clearInterval(checkInterval);
        readResults();
      }
    }, 200);

    // Timeout fallback
    const timeoutId = setTimeout(() => {
      clearInterval(checkInterval);
      child.kill("SIGTERM");
      fail(new Error(`PyneCore strategy timed out after 120s. Strategy: ${strategyFile}`));
    }, 125000);

    child.on("error", (err) => {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
      fail(new Error(`Failed to start Python: ${err.message}. Make sure pynecore is installed in reference/pynecore-strategies/.venv/`));
    });

    child.on("close", (code) => {
      clearTimeout(timeoutId);
      // If marker not yet found, try reading what we have
      if (!resolved && !fs.existsSync(markerPath)) {
        clearInterval(checkInterval);
        if (code !== 0) {
          fail(new Error(`PyneCore exited with code ${code}. ${stderr.slice(-500)}`));
        }
      }
    });

    function readResults() {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);

      // Read trade CSV
      const tradePath = path.join(tmpDir, "trades.csv");
      const stratPath = path.join(tmpDir, "strat.csv");

      let trades = [];
      let stats = {};

      try {
        if (fs.existsSync(tradePath)) {
          const tradeText = fs.readFileSync(tradePath, "utf8");
          trades = parseTradeCSV(tradeText);
        }
      } catch (e) {
        // Trades parsing failed, continue with empty trades
      }

      try {
        if (fs.existsSync(stratPath)) {
          const stratText = fs.readFileSync(stratPath, "utf8");
          stats = parseStratCSV(stratText, bars);
        }
      } catch (e) {
        // Stats parsing failed, continue with empty stats
      }

      // Build equity curve from trades
      const equity = buildEquityCurve(trades, bars, stats);

      done({
        trades,
        stats: {
          ...stats,
          totalTrades: trades.length,
          fills: "PyneCore (Python subprocess)",
          source: "pynecore",
        },
        equity,
        _stderr: stderr.slice(-200), // Include last 200 chars of stderr for debugging
      });
    }
  });
}

// Build equity curve from trades (matching backtest.js shape)
function buildEquityCurve(trades, bars, stats) {
  if (!bars.length || !trades.length) {
    return bars.map((b) => ({ time: b.time, value: stats.netProfit ?? 10000 }));
  }

  const initialCapital = stats.netProfit
    ? (stats.netProfit / ((stats.netProfitPct ?? 1) / 100))
    : 10000;

  const equity = [];
  let value = initialCapital;
  let tradeIdx = 0;

  for (const bar of bars) {
    // Apply trades that exit on or before this bar
    while (tradeIdx < trades.length && trades[tradeIdx].exitTime <= bar.time) {
      value += trades[tradeIdx].pnl;
      tradeIdx++;
    }
    equity.push({ time: bar.time, value });
  }

  // Apply remaining trades
  for (let i = tradeIdx; i < trades.length; i++) {
    value += trades[i].pnl;
  }

  return equity;
}

// ---------- Health check ----------

export async function healthCheck() {
  const pythonBin = resolvePython();
  if (!pythonBin) {
    return { ok: false, error: "PyneCore venv not found. Run: cd reference/pynecore-strategies && uv sync" };
  }

  return new Promise((resolve) => {
    const child = spawn(pythonBin, ["-c", "import pynecore; print('ok')"], {
      timeout: 10000,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("close", (code) => {
      resolve({
        ok: code === 0 && stdout.trim() === "ok",
        python: pythonBin,
        error: code !== 0 ? stderr.slice(-200) : null,
      });
    });
    child.on("error", () => resolve({ ok: false, error: "Cannot spawn Python" }));
  });
}
