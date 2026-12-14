(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.KaliMintMath = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function subsidyHalving(height, interval, initial) {
    if (!isFinite(height) || height < 0 || !(interval > 0) || !(initial > 0)) return null;
    var era = Math.floor(height / interval);
    if (era >= 64) return 0;
    return initial / Math.pow(2, era);
  }

  function hashrateFromDifficulty(difficulty, blockTimeSeconds) {
    if (!(difficulty > 0) || !(blockTimeSeconds > 0)) return null;
    return difficulty * Math.pow(2, 32) / blockTimeSeconds;
  }

  function scale(coinsDay, revenueDay, powerDay, days) {
    return {
      coins: coinsDay * days,
      revenue: revenueDay * days,
      power: powerDay * days,
      profit: (revenueDay - powerDay) * days
    };
  }

  function estimate(input) {
    var user = Number(input.userHashrateH);
    var network = Number(input.networkHashrateH);
    var blockTime = Number(input.blockTimeSeconds);
    var reward = Number(input.blockReward);
    var price = Number(input.priceUsd);
    var watts = Number(input.powerWatts);
    var rate = Number(input.electricityUsdPerKwh);
    var fee = Number(input.poolFeePercent);
    var hardware = input.hardwareCostUsd;

    if (!(user > 0)) return { ok: false, error: "Enter a hashrate above zero." };
    if (!(network > 0)) return { ok: false, error: "Network hashrate is missing." };
    if (user >= network) {
      return { ok: false, error: "Your hashrate must be lower than the network hashrate. Check the unit." };
    }
    if (!(blockTime > 0) || !isFinite(reward) || reward < 0) {
      return { ok: false, error: "Block reward or block time is missing." };
    }
    if (!(price > 0)) return { ok: false, error: "Price must be above zero." };
    if (!isFinite(watts) || watts < 0) return { ok: false, error: "Enter miner power in watts, or 0." };
    if (!isFinite(rate) || rate < 0) return { ok: false, error: "Enter electricity cost in USD per kWh, or 0." };
    if (!isFinite(fee) || fee < 0 || fee > 100) return { ok: false, error: "Pool fee must be between 0 and 100." };

    var hardwareNumber = null;
    if (hardware != null && hardware !== "") {
      hardwareNumber = Number(hardware);
      if (!isFinite(hardwareNumber) || hardwareNumber < 0) {
        return { ok: false, error: "Hardware cost must be zero or more." };
      }
    }

    var share = user / network;
    var blocksPerDay = 86400 / blockTime;
    var coinsDay = share * blocksPerDay * reward * (1 - fee / 100);
    var revenueDay = coinsDay * price;
    var powerDay = (watts / 1000) * 24 * rate;
    var profitDay = revenueDay - powerDay;
    var breakEven = { state: "unset" };
    if (hardwareNumber != null) {
      if (profitDay > 0) breakEven = { state: "days", days: hardwareNumber / profitDay, cost: hardwareNumber };
      else breakEven = { state: "never", cost: hardwareNumber };
    }

    return {
      ok: true,
      share: share,
      coinsDay: coinsDay,
      revenueDay: revenueDay,
      powerCostDay: powerDay,
      profitDay: profitDay,
      day: scale(coinsDay, revenueDay, powerDay, 1),
      month: scale(coinsDay, revenueDay, powerDay, 30),
      year: scale(coinsDay, revenueDay, powerDay, 365),
      breakEven: breakEven,
      warnings: []
    };
  }

  return {
    subsidyHalving: subsidyHalving,
    hashrateFromDifficulty: hashrateFromDifficulty,
    estimate: estimate
  };
});
