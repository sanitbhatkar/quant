#!/usr/bin/env node
// Bootstrap PyneCore strategies for backtesting.
// Clones the PyneCore repo and builds the Python venv.
//   node scripts/setup-pynecore.js
//
// This is optional. Without it, the app works normally and the
// strategy tester shows only the built-in (native) strategies.
//
// Requirements: git, and either `uv` (preferred) or `pip` on PATH.

import { execSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PYNEDIR = join(ROOT, "reference", "pynecore-strategies");
const VENV_PY = join(PYNEDIR, ".venv", "bin", "python3");

function log(...a) { console.log(...a); }
function ok(msg) { console.log(`  ✓ ${msg}`); }
function warn(msg) { console.log(`  ⚠ ${msg}`); }

async function main() {
  // 1. Check if already set up
  if (existsSync(VENV_PY)) {
    log("PyneCore is already set up at " + PYNEDIR);
    try {
      execSync(`${VENV_PY} -c "import pynecore"`, { stdio: "inherit" });
      ok("pynecore import OK — nothing to do.");
      process.exit(0);
    } catch {
      warn("pynecore import failed — rebuilding.");
    }
  }

  // 2. Clone if needed
  if (!existsSync(PYNEDIR)) {
    log(`Cloning PyneCore to ${PYNEDIR} ...`);
    try {
      execSync("git clone https://github.com/pynecore/pynecore-strategies.git reference/pynecore-strategies", {
        cwd: ROOT,
        stdio: "inherit",
      });
      ok("clone OK");
    } catch (e) {
      console.error("Failed to clone. Do you have git on PATH?");
      process.exit(1);
    }
  }

  // 3. Build venv with uv (preferred) or pip
  let hasUv = false;
  try {
    execSync("uv --version", { stdio: "ignore" });
    hasUv = true;
  } catch {}

  if (hasUv) {
    log("Building Python venv with uv ...");
    try {
      execSync("uv sync --frozen", { cwd: PYNEDIR, stdio: "inherit" });
      ok("uv sync OK");
    } catch {
      log("uv sync failed, trying without --frozen ...");
      try {
        execSync("uv sync", { cwd: PYNEDIR, stdio: "inherit" });
        ok("uv sync OK");
      } catch (e) {
        console.error("uv sync failed. Trying pip fallback ...");
        hasUv = false;
      }
    }
  }

  if (!hasUv) {
    log("Building Python venv with pip ...");
    try {
      execSync("python3 -m venv .venv", { cwd: PYNEDIR, stdio: "inherit" });
      execSync(".venv/bin/pip install --upgrade pip setuptools wheel", {
        cwd: PYNEDIR,
        stdio: "inherit",
      });
      execSync(".venv/bin/pip install -e .", { cwd: PYNEDIR, stdio: "inherit" });
      ok("pip install OK");
    } catch (e) {
      console.error("pip install failed. Make sure python3 and pip are installed.");
      process.exit(1);
    }
  }

  // 4. Verify
  if (!existsSync(VENV_PY)) {
    console.error("Python binary not found at " + VENV_PY);
    process.exit(1);
  }

  try {
    execSync(`${VENV_PY} -c "import pynecore"`, { stdio: "inherit" });
    ok("pynecore import verified");
  } catch (e) {
    console.error("pynecore import failed. The venv may be incomplete.");
    process.exit(1);
  }

  // 5. Count strategies
  const scriptsDir = join(PYNEDIR, "scripts");
  if (existsSync(scriptsDir)) {
    const { readdirSync } = await import("node:fs");
    const count = readdirSync(scriptsDir).filter((f) => f.startsWith("strategy_") && f.endsWith(".py")).length;
    ok(`${count} strategy files found`);
  }

  log("");
  log("PyneCore is ready. Restart the app to see strategies in the tester.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
