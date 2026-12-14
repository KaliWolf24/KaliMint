import { createRequire } from "module";
import assert from "assert";

const require = createRequire(import.meta.url);
globalThis.KaliMintMath = require("../src/mining-math.js");
const market = require("../src/market.js");

const ids = ["btc", "ltc", "doge", "kas"];
for (const id of ids) {
  const snap = await market.getSnapshot(id, { fresh: true });
  if (!snap.ok) {
    console.error(id, snap.message, snap.partial);
  }
  assert.strictEqual(snap.ok, true, id + " snapshot failed: " + (snap.message || ""));
  assert.ok(snap.priceUsd > 0, id + " price");
  assert.ok(snap.networkHashrateH > 0, id + " hashrate");
  assert.ok(snap.blockReward > 0, id + " reward");
  assert.ok(snap.blockTime > 0, id + " block time");
  console.log(
    id,
    snap.symbol,
    "price", snap.priceUsd,
    "hr", snap.networkHashrateH,
    "reward", snap.blockReward,
    "block", snap.blockTime,
    "src", snap.priceSource, "/", snap.networkSource
  );
}

const btc = await market.getSnapshot("btc");
assert.strictEqual(btc.blockReward, 3.125);
assert.ok(btc.fromCache === true || btc.ok);

console.log("smoke market passed");
