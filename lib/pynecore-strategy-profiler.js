// PyneCore Strategy Profiler
// Scans all strategy_*.py files and extracts metadata:
//   - indicators used (SMA, EMA, RSI, MACD, Bollinger, Supertrend, ATR, etc.)
//   - process_orders_on_close flag (known PnL distortion)
//   - strategy direction (long only, short only, both)
//   - initial capital, commission settings
//   - entry/exit signal complexity
//
// Output: JSON profile + Markdown summary report
// This serves as both a RAG knowledge base and smoke-test selector.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SCRIPTS = path.join(ROOT, "..", "reference", "pynecore-strategies", "scripts");

// Indicator detection patterns — what each library import / function call means
const INDICATOR_PATTERNS = [
  { name: "SMA", patterns: [/ta\.sma\b/i, /simple moving average/i] },
  { name: "EMA", patterns: [/ta\.ema\b/i, /exponential moving average/i] },
  { name: "RSI", patterns: [/ta\.rsi\b/i] },
  { name: "MACD", patterns: [/ta\.macd\b/i] },
  { name: "Bollinger Bands", patterns: [/ta\.bb\b/i, /bollinger/i] },
  { name: "Supertrend", patterns: [/supertrend/i, /super_trend/i] },
  { name: "ATR", patterns: [/ta\.atr\b/i] },
  { name: "Stochastic", patterns: [/ta\.stoch/i, /stochastic/i] },
  { name: "ADX", patterns: [/ta\.adx\b/i, /ta\.dmi\b/i] },
  { name: "CCI", patterns: [/ta\.cci\b/i] },
  { name: "Williams %R", patterns: [/ta\.wr\b/i, /williams/i] },
  { name: "VWAP", patterns: [/vwap/i] },
  { name: "Ichimoku", patterns: [/ichimoku/i] },
  { name: "Parabolic SAR", patterns: [/sar\b/i, /parabolic/i] },
  { name: "Volume", patterns: [/volume/i, /vol\b/i] },
  { name: "Pivot", patterns: [/pivot/i] },
  { name: "HMA", patterns: [/hma/i, /hull/i] },
  { name: "ZigZag", patterns: [/zig.?zag/i] },
  { name: "OBV", patterns: [/obv/i] },
  { name: "Fibonacci", patterns: [/fibonacci/i, /fibo/i] },
  { name: "Keltner", patterns: [/keltner/i] },
  { name: "Donchian", patterns: [/donchian/i, /channel/i] },
];

// Compatibility flags: patterns that cause failures with our runner
const COMPATIBILITY_ISSUES = [
  { label: "request_security", pattern: /request\.security\b/, reason: "Needs multi-timeframe data — not supported by single-symbol runner" },
  { label: "request_earnings", pattern: /request\.earnings\b/, reason: "request.earnings() not implemented in PyneCore" },
  { label: "currency_mismatch", pattern: /strategy\s*\([^)]*currency\s*=\s*currency\.USD/, reason: "Uses USD currency with INR data — needs FX rate" },
  { label: "request_pivot", pattern: /request\.pivot\b/, reason: "request.pivot() may not be implemented" },
  { label: "request_gaps", pattern: /request\.gaps\b/, reason: "request.gaps() may not be implemented" },
];

// Complexity signals: what makes a strategy "complex" vs "simple"
const COMPLEXITY_SIGNALS = [
  { label: "multi_indicator", test: (code) => {
    const found = INDICATOR_PATTERNS.filter(ind =>
      ind.patterns.some(p => p.test(code))
    );
    return found.length >= 3;
  }},
  { label: "dynamic_position_sizing", test: (code) =>
    /percent_of_equity|position.*size|qty.*calc|equity.*pct/i.test(code) },
  { label: "trailing_stop", test: (code) =>
    /trail|trailing|move.*stop|breakeven|chandelier/i.test(code) },
  { label: "multi_tf", test: (code) =>
    /request\.security|timeframe\.change|ta\.change/i.test(code) },
  { label: "market_regime_filter", test: (code) =>
    /regime|trend.*filter|ADX.*filter|slope.*filter|volatility.*filter/i.test(code) },
  { label: "custom_entry_logic", test: (code) =>
    /entry.*condition|armed|pending.*order|precondition/i.test(code) },
];

function extractDecoratorInfo(code) {
  const decoratorMatch = code.match(/@script\.strategy\(([\s\S]*?)\)/);
  if (!decoratorMatch) return {};

  const dec = decoratorMatch[1];
  const info = {};

  // Strategy title
  const titleMatch = dec.match(/'([^']+?)'/);
  if (titleMatch) info.title = titleMatch[1];

  // process_orders_on_close
  info.processOrdersOnClose = /process_orders_on_close\s*=\s*True/.test(dec);

  // initial_capital
  const capitalMatch = dec.match(/initial_capital\s*=\s*(\d+)/);
  if (capitalMatch) info.initialCapital = parseInt(capitalMatch[1]);

  // default_qty_type
  const qtyTypeMatch = dec.match(/default_qty_type\s*=\s*strategy\.(\w+)/);
  if (qtyTypeMatch) info.qtyType = qtyTypeMatch[1];

  // pyramiding
  const pyrMatch = dec.match(/pyramiding\s*=\s*(\d+)/);
  if (pyrMatch) info.pyramiding = parseInt(pyrMatch[1]);

  // commission
  const commMatch = dec.match(/commission_type\s*=\s*strategy\.commission\.(\w+)/);
  if (commMatch) info.commissionType = commMatch[1];

  // margin
  const marginLongMatch = dec.match(/margin_long\s*=\s*([\d.]+)/);
  if (marginLongMatch) info.marginLong = parseFloat(marginLongMatch[1]);

  return info;
}

function detectIndicators(code) {
  const found = [];
  for (const ind of INDICATOR_PATTERNS) {
    if (ind.patterns.some(p => p.test(code))) {
      found.push(ind.name);
    }
  }
  return found;
}

function assessComplexity(code) {
  const signals = [];
  for (const sig of COMPLEXITY_SIGNALS) {
    if (sig.test(code)) {
      signals.push(sig.label);
    }
  }
  // Score: 0 = simple, 1-2 = moderate, 3+ = complex
  let score = 0;
  if (signals.includes("multi_indicator")) score++;
  if (signals.includes("dynamic_position_sizing")) score++;
  if (signals.includes("trailing_stop")) score++;
  if (signals.includes("multi_tf")) score++;
  if (signals.includes("market_regime_filter")) score++;
  if (signals.includes("custom_entry_logic")) score++;
  return { score, level: score <= 1 ? "simple" : score <= 3 ? "moderate" : "complex", signals };
}

function countEntrySignals(code) {
  // Count strategy.entry calls (entry points)
  const entries = (code.match(/strategy\.entry/g) || []).length;
  const exits = (code.match(/strategy\.exit/g) || []).length;
  return { entries, exits, total: entries + exits };
}

function checkCompatibility(code) {
  const issues = [];
  for (const check of COMPATIBILITY_ISSUES) {
    if (check.pattern.test(code)) {
      issues.push({ label: check.label, reason: check.reason });
    }
  }
  return {
    compatible: issues.length === 0,
    issues,
  };
}

// ---------- Main scan ----------

function scanStrategies() {
  const files = fs.readdirSync(SCRIPTS)
    .filter(f => f.startsWith("strategy_") && f.endsWith(".py"));

  const profiles = [];
  console.log(`Scanning ${files.length} strategies...`);

  for (const file of files) {
    const filePath = path.join(SCRIPTS, file);
    const code = fs.readFileSync(filePath, "utf8");

    const decorator = extractDecoratorInfo(code);
    const indicators = detectIndicators(code);
    const complexity = assessComplexity(code);
    const signals = countEntrySignals(code);
    const compat = checkCompatibility(code);

    profiles.push({
      file,
      title: decorator.title || file.replace(/^strategy_/, "").replace(/_[a-zA-Z0-9]{8,}\.py$/, "").replace(/\.py$/, ""),
      processOrdersOnClose: decorator.processOrdersOnClose,
      initialCapital: decorator.initialCapital,
      qtyType: decorator.qtyType,
      pyramiding: decorator.pyramiding,
      commissionType: decorator.commissionType,
      indicators,
      complexity: complexity.level,
      complexityScore: complexity.score,
      complexitySignals: complexity.signals,
      entryPoints: signals.entries,
      exitPoints: signals.exits,
      totalSignals: signals.total,
      compatible: compat.compatible,
      compatibilityIssues: compat.issues,
      linesOfCode: code.split("\n").length,
    });
  }

  return profiles;
}

function generateSummary(profiles) {
  const total = profiles.length;
  const withPoc = profiles.filter(p => p.processOrdersOnClose).length;
  const withoutPoc = total - withPoc;

  // Complexity distribution
  const simple = profiles.filter(p => p.complexity === "simple").length;
  const moderate = profiles.filter(p => p.complexity === "moderate").length;
  const complex = profiles.filter(p => p.complexity === "complex").length;

  // Indicator frequency
  const indicatorCounts = {};
  for (const p of profiles) {
    for (const ind of p.indicators) {
      indicatorCounts[ind] = (indicatorCounts[ind] || 0) + 1;
    }
  }
  const indicatorRanking = Object.entries(indicatorCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, pct: ((count / total) * 100).toFixed(1) }));

  // Smoke test candidates: pick one "safe" (no POC) strategy from each complexity tier
  // that uses common indicator combos
  const smokeCandidates = [];
  const safeStrategies = profiles.filter(p => !p.processOrdersOnClose);

  // Only consider compatible strategies for smoke testing
  const compatibleSafe = safeStrategies.filter(p => p.compatible);

  // Pick representative from each complexity level
  for (const level of ["simple", "moderate", "complex"]) {
    const pool = compatibleSafe.filter(p => p.complexity === level);
    if (pool.length > 0) {
      // Prefer strategies with 2-3 indicators (most common real-world case)
      const preferred = pool.filter(p => p.indicators.length >= 2 && p.indicators.length <= 4);
      smokeCandidates.push(preferred.length > 0 ? preferred[0] : pool[0]);
    }
  }

  // Also pick strategies covering most common indicators
  for (const ind of indicatorRanking.slice(0, 6)) {
    const candidate = compatibleSafe.find(p =>
      p.indicators.includes(ind.name) && !smokeCandidates.find(s => s.file === p.file)
    );
    if (candidate) smokeCandidates.push(candidate);
  }

  return {
    total,
    withProcessOrdersOnClose: withPoc,
    withoutProcessOrdersOnClose: withoutPoc,
    complexityDistribution: { simple, moderate, complex },
    indicatorRanking,
    smokeTestCandidates: smokeCandidates.map(c => ({
      file: c.file,
      title: c.title,
      indicators: c.indicators,
      complexity: c.complexity,
      linesOfCode: c.linesOfCode,
    })),
    // Summary of common patterns
    patterns: {
      avgLinesOfCode: Math.round(profiles.reduce((s, p) => s + p.linesOfCode, 0) / total),
      avgIndicators: (profiles.reduce((s, p) => s + p.indicators.length, 0) / total).toFixed(1),
      avgEntryPoints: (profiles.reduce((s, p) => s + p.entryPoints, 0) / total).toFixed(1),
      mostCommonQtyType: safeStrategies.reduce((best, p) => {
        const key = p.qtyType || "fixed";
        best[key] = (best[key] || 0) + 1;
        return best;
      }, {}),
    },
  };
}

function writeMarkdownReport(summary) {
  const { total, withProcessOrdersOnClose, withoutProcessOrdersOnClose,
    complexityDistribution, indicatorRanking, smokeTestCandidates, patterns } = summary;

  let md = `# PyneCore Strategy Profile

**Generated:** ${new Date().toISOString()}
**Total Strategies:** ${total}
**Safe (no process_orders_on_close):** ${withoutProcessOrdersOnClose}
**Limited (process_orders_on_close=True):** ${withProcessOrdersOnClose}

---

## Complexity Distribution

| Level | Count | % |
|-------|-------|---|
`;
  for (const [level, count] of Object.entries(complexityDistribution)) {
    md += `| ${level} | ${count} | ${((count / total) * 100).toFixed(1)}% |\n`;
  }

  md += `
---

## Indicator Usage Ranking

| Indicator | Strategies | % |
|-----------|-----------|---|
`;
  for (const ind of indicatorRanking) {
    md += `| ${ind.name} | ${ind.count} | ${ind.pct}% |\n`;
  }

  md += `
---

## Smoke Test Candidates

These are safe strategies (no \`process_orders_on_close\`) selected to cover
each complexity level and the most common indicators:

| # | Strategy | Indicators | Complexity | LOC |
|---|----------|-----------|------------|-----|
`;
  smokeTestCandidates.forEach((c, i) => {
    md += `| ${i + 1} | \`${c.file}\` | ${c.indicators.join(", ")} | ${c.complexity} | ${c.linesOfCode} |\n`;
  });

  md += `
---

## Code Patterns

- **Average lines of code:** ${patterns.avgLinesOfCode}
- **Average indicators per strategy:** ${patterns.avgIndicators}
- **Average entry points per strategy:** ${patterns.avgEntryPoints}

---

## Notes

- Strategies with \`process_orders_on_close=True\` produce same-bar exits with zero PnL — a PyneComp limitation, not a bug.
- Smoke test candidates are chosen from safe strategies only.
- This profile is used as a RAG knowledge base for future development and as input for automated smoke testing.
`;

  return md;
}

// ---------- CLI entry point ----------

const profiles = scanStrategies();
const summary = generateSummary(profiles);

// Write JSON profile
const jsonPath = path.join(ROOT, "..", "reference", "pynecore-strategies", "strategy-profile.json");
fs.writeFileSync(jsonPath, JSON.stringify({ profiles, summary }, null, 2));
console.log(`\nJSON profile written to: ${jsonPath}`);

// Write Markdown report
const mdPath = path.join(ROOT, "..", "reference", "pynecore-strategies", "strategy-profile.md");
fs.writeFileSync(mdPath, writeMarkdownReport(summary));
console.log(`Markdown report written to: ${mdPath}`);

// Console summary
console.log(`\n=== Scan Complete ===`);
console.log(`Total strategies: ${summary.total}`);
console.log(`Safe (no POC): ${summary.withoutProcessOrdersOnClose}`);
console.log(`Limited (POC): ${summary.withProcessOrdersOnClose}`);
console.log(`Complexity: ${JSON.stringify(summary.complexityDistribution)}`);
console.log(`\nSmoke test candidates:`);
for (const c of summary.smokeTestCandidates) {
  console.log(`  - ${c.title} (${c.indicators.join(", ")}) [${c.complexity}]`);
}
