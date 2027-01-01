import fs from "node:fs";
import * as data from "./providers.js";

const candles = (await data.getCandles("BTC/USDT", "1D", 500)).candles;
const lines = ["time,open,high,low,close,volume"];
for (const b of candles) {
  lines.push([b.time, b.open, b.high, b.low, b.close, b.volume ?? 0].join(","));
}
fs.writeFileSync("/tmp/pyne-debug/data.csv", lines.join("\n"));

const tomlContent = [
  "[symbol]",
  'prefix = "QT"',
  'description = "Quant Terminal data"',
  'ticker = "SYNTH"',
  'currency = "USD"',
  'basecurrency = "SYNTH"',
  'period = "1D"',
  'type = "crypto"',
  'mintick = 0.01',
  'pricescale = 100',
  'minmove = 1',
  'pointvalue = 1.0',
  'mincontract = 0.000001',
  'timezone = "UTC"',
  'session = "regular"',
  'volumetype = "base"',
  'taker_fee = 0.001',
  'maker_fee = 0.001',
].join("\n");
fs.writeFileSync("/tmp/pyne-debug/data.toml", tomlContent);
console.log("CSV + TOML written to /tmp/pyne-debug/");
console.log("CSV head:");
console.log(lines.slice(0, 5).join("\n"));
