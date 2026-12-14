import { createRequire } from "module";
import assert from "assert";

const require = createRequire(import.meta.url);
const { subsidyHalving, hashrateFromDifficulty, estimate } = require("../src/mining-math.js");

assert.strictEqual(subsidyHalving(0, 210000, 50), 50);
assert.strictEqual(subsidyHalving(209999, 210000, 50), 50);
assert.strictEqual(subsidyHalving(210000, 210000, 50), 25);
assert.strictEqual(subsidyHalving(839999, 210000, 50), 6.25);
assert.strictEqual(subsidyHalving(840000, 210000, 50), 3.125);
assert.strictEqual(subsidyHalving(980078, 210000, 50), 3.125);
assert.strictEqual(subsidyHalving(3229630, 840000, 50), 6.25);
assert.strictEqual(subsidyHalving(-1, 210000, 50), null);

const derived = hashrateFromDifficulty(134676186573113.9, 600);
assert.ok(derived > 9e20 && derived < 1.05e21);

const loss = estimate({
  userHashrateH: 1e14,
  networkHashrateH: 8e20,
  blockTimeSeconds: 600,
  blockReward: 3.125,
  priceUsd: 100000,
  powerWatts: 3000,
  electricityUsdPerKwh: 0.1,
  poolFeePercent: 0,
  hardwareCostUsd: 3150
});
assert.strictEqual(loss.ok, true);
assert.ok(Math.abs(loss.coinsDay - 5.625e-5) < 1e-12);
assert.ok(Math.abs(loss.revenueDay - 5.625) < 1e-9);
assert.ok(Math.abs(loss.powerCostDay - 7.2) < 1e-9);
assert.ok(loss.profitDay < 0);
assert.strictEqual(loss.breakEven.state, "never");
assert.ok(Math.abs(loss.month.coins - loss.coinsDay * 30) < 1e-12);
assert.ok(Math.abs(loss.year.coins - loss.coinsDay * 365) < 1e-12);

const paid = estimate({
  userHashrateH: 1e14,
  networkHashrateH: 8e20,
  blockTimeSeconds: 600,
  blockReward: 3.125,
  priceUsd: 100000,
  powerWatts: 0,
  electricityUsdPerKwh: 0.1,
  poolFeePercent: 2,
  hardwareCostUsd: 56.25 * 0.98
});
assert.strictEqual(paid.ok, true);
assert.ok(Math.abs(paid.coinsDay - 5.625e-5 * 0.98) < 1e-12);
assert.ok(Math.abs(paid.breakEven.days - 10) < 1e-9);

assert.strictEqual(estimate({
  userHashrateH: 1e21,
  networkHashrateH: 1e21,
  blockTimeSeconds: 600,
  blockReward: 3.125,
  priceUsd: 1,
  powerWatts: 0,
  electricityUsdPerKwh: 0,
  poolFeePercent: 0
}).ok, false);

assert.strictEqual(estimate({
  userHashrateH: 1,
  networkHashrateH: 2,
  blockTimeSeconds: 600,
  blockReward: 1,
  priceUsd: 1,
  powerWatts: 0,
  electricityUsdPerKwh: 0,
  poolFeePercent: 101
}).ok, false);

console.log("mining-math tests passed");
