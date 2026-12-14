(function () {
  "use strict";
  var util = window.KaliMintUtil;
  var math = window.KaliMintMath;
  var market = window.KaliMintMarket;
  var form = document.getElementById("calc-form");
  if (!form || !market || !math) return;

  var statusEl = document.getElementById("calc-status");
  var errorEl = document.getElementById("form-error");
  var facts = document.getElementById("net-facts");
  var notes = document.getElementById("net-notes");
  var resultsEmpty = document.getElementById("results-empty");
  var resultsBody = document.getElementById("results-body");
  var manual = document.getElementById("manual");
  var manualToggle = document.getElementById("manual-toggle");
  var unitTouched = false;
  var requestId = 0;
  var current = null;

  function $(id) { return document.getElementById(id); }

  function selectedCoin() {
    var input = form.querySelector('input[name="coin"]:checked');
    return input ? input.value : "btc";
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function setError(text) {
    if (!errorEl) return;
    errorEl.hidden = !text;
    errorEl.textContent = text || "";
  }

  function clearResults() {
    if (resultsBody) resultsBody.hidden = true;
    if (resultsEmpty) {
      resultsEmpty.hidden = false;
      resultsEmpty.textContent = "Enter your miner numbers and press Calculate.";
    }
  }

  function applyDefaultUnit() {
    if (unitTouched) return;
    var coin = market.coin(selectedCoin());
    var select = $("hash-unit");
    if (coin && select) select.value = coin.defaultUnit;
  }

  function showManual(partial) {
    if (manual) manual.hidden = false;
    if (manualToggle) manualToggle.checked = true;
    partial = partial || {};
    if (partial.priceUsd) $("manual-price").value = String(partial.priceUsd);
    if (partial.networkHashrateH) {
      var split = util.splitHashrate(partial.networkHashrateH);
      $("manual-hr").value = split.value;
      $("manual-hr-unit").value = split.unit;
    } else {
      var coin = market.coin(selectedCoin());
      if (coin) $("manual-hr-unit").value = coin.networkUnitHint;
    }
    if (partial.blockReward) $("manual-reward").value = String(partial.blockReward);
    if (partial.blockTime) $("manual-blocktime").value = String(partial.blockTime);
  }

  function renderFacts(snap) {
    if (!facts) return;
    facts.hidden = false;
    facts.textContent = "";
    var rows = [
      ["Coin", snap.name + " (" + snap.symbol + ")"],
      ["Price", util.formatUsd(snap.priceUsd) + " (" + snap.priceSource + ")"],
      ["Network hashrate", util.formatHashrate(snap.networkHashrateH) + " (" + snap.networkSource + ")"],
      ["Difficulty", snap.difficulty ? util.formatNumber(snap.difficulty, 2) : "Not provided"],
      [snap.heightLabel || "Block height", snap.blockHeight ? util.formatNumber(snap.blockHeight, 0) : "Not provided"],
      ["Block reward", util.formatCoin(snap.blockReward, snap.symbol)],
      ["Block time", util.formatDuration(snap.blockTime)],
      ["Fetched", util.formatWhen(snap.fetchedAt) + (snap.fromCache ? " · short browser cache" : "")]
    ];
    rows.forEach(function (row) {
      var dt = document.createElement("dt");
      dt.textContent = row[0];
      var dd = document.createElement("dd");
      dd.textContent = row[1];
      facts.appendChild(dt);
      facts.appendChild(dd);
    });
    if (notes) {
      notes.hidden = false;
      notes.textContent = "";
      (snap.notes || []).forEach(function (text) {
        var li = document.createElement("li");
        li.textContent = text;
        notes.appendChild(li);
      });
    }
  }

  function hideFacts() {
    if (facts) {
      facts.hidden = true;
      facts.textContent = "";
    }
    if (notes) {
      notes.hidden = true;
      notes.textContent = "";
    }
  }

  function load(fresh) {
    var id = selectedCoin();
    var token = ++requestId;
    current = null;
    setError("");
    setStatus("Loading " + (market.coin(id) ? market.coin(id).name : "coin") + " network data…");
    if (!(manualToggle && manualToggle.checked)) hideFacts();
    market.getSnapshot(id, { fresh: !!fresh }).then(function (snap) {
      if (token !== requestId) return;
      current = snap;
      if (snap.ok) {
        renderFacts(snap);
        if (manualToggle && manualToggle.checked) {
          setStatus("Calculate will use the figures you type. Live data is still shown above.");
          if (manual) manual.hidden = false;
          return;
        }
        setStatus("Live data is ready. Estimates change when price or difficulty changes.");
        if (manual) manual.hidden = true;
        return;
      }
      setStatus(snap.message || "Live data did not load.");
      hideFacts();
      showManual(snap.partial);
    }).catch(function () {
      if (token !== requestId) return;
      current = { ok: false, message: "Live data did not load. You can type the figures yourself." };
      setStatus(current.message);
      hideFacts();
      showManual({});
    });
  }

  function minerInputs() {
    var hashrate = util.readNumber($("hashrate").value);
    var watts = util.readNumber($("watts").value);
    var kwh = util.readNumber($("kwh").value);
    var fee = util.readNumber($("fee").value);
    var hardwareRaw = $("hardware").value;
    var hardware = util.readNumber(hardwareRaw);
    var unit = util.unitMultiplier($("hash-unit").value);
    if (hashrate.commas || watts.commas || kwh.commas || fee.commas || hardware.commas) {
      return { ok: false, error: "Use a dot for decimals, and leave out commas." };
    }
    if (hashrate.empty || hashrate.bad) return { ok: false, error: "Enter your hashrate." };
    if (!unit) return { ok: false, error: "Choose a hashrate unit." };
    if (watts.empty || watts.bad) return { ok: false, error: "Enter miner power in watts, or 0." };
    if (kwh.empty || kwh.bad) return { ok: false, error: "Enter electricity cost in USD per kWh, or 0." };
    if (fee.empty || fee.bad) return { ok: false, error: "Enter the pool fee percent, or 0 if there is no fee." };
    if (!hardware.empty && hardware.bad) return { ok: false, error: "Hardware cost must be a number, or left blank." };
    return {
      ok: true,
      userHashrateH: hashrate.value * unit,
      powerWatts: watts.value,
      electricityUsdPerKwh: kwh.value,
      poolFeePercent: fee.value,
      hardwareCostUsd: hardware.empty ? null : hardware.value
    };
  }

  function typedNetwork() {
    var price = util.readNumber($("manual-price").value);
    var hr = util.readNumber($("manual-hr").value);
    var reward = util.readNumber($("manual-reward").value);
    var blockTime = util.readNumber($("manual-blocktime").value);
    var unit = util.unitMultiplier($("manual-hr-unit").value);
    if (price.commas || hr.commas || reward.commas || blockTime.commas) {
      return { ok: false, error: "Use a dot for decimals, and leave out commas." };
    }
    if (price.empty || price.bad) return { ok: false, error: "Enter a coin price in USD." };
    if (hr.empty || hr.bad || !unit) return { ok: false, error: "Enter the network hashrate." };
    if (reward.empty || reward.bad) return { ok: false, error: "Enter the block reward in coins." };
    if (blockTime.empty || blockTime.bad) return { ok: false, error: "Enter the block time in seconds." };
    return {
      ok: true,
      priceUsd: price.value,
      networkHashrateH: hr.value * unit,
      blockReward: reward.value,
      blockTimeSeconds: blockTime.value,
      priceSource: "figures you typed",
      networkSource: "figures you typed"
    };
  }

  function profitKind(value) {
    if (value < 0) return "down";
    if (value > 0) return "up";
    return "";
  }

  function profitLabel(value) {
    return value < 0 ? "Profit (loss)" : "Profit";
  }

  function fillPeriod(id, title, period, symbol) {
    var host = $(id);
    if (!host) return;
    host.textContent = "";
    var heading = document.createElement("h3");
    heading.textContent = title;
    host.appendChild(heading);
    var grid = document.createElement("div");
    grid.className = "stats";
    [
      ["Coins", util.formatCoin(period.coins, symbol), ""],
      ["Revenue", util.formatUsd(period.revenue), ""],
      ["Power cost", util.formatUsd(period.power), ""],
      [profitLabel(period.profit), util.formatUsd(period.profit), profitKind(period.profit)]
    ].forEach(function (item) {
      var stat = document.createElement("div");
      stat.className = "stat" + (item[2] ? " " + item[2] : "");
      var span = document.createElement("span");
      span.textContent = item[0];
      var strong = document.createElement("b");
      strong.textContent = item[1];
      stat.appendChild(span);
      stat.appendChild(strong);
      grid.appendChild(stat);
    });
    host.appendChild(grid);
  }

  function usedList(coin, miner, net, modeLabel) {
    var list = $("results-used");
    if (!list) return;
    list.textContent = "";
    var rows = [
      "Mode: " + modeLabel,
      "Price: " + util.formatUsd(net.priceUsd) + " (" + net.priceSource + ")",
      "Your hashrate: " + util.formatHashrate(miner.userHashrateH),
      "Network hashrate: " + util.formatHashrate(net.networkHashrateH) + " (" + net.networkSource + ")",
      "Block reward: " + util.formatCoin(net.blockReward, coin.symbol),
      "Block time: " + util.formatDuration(net.blockTimeSeconds || net.blockTime),
      "Pool fee: " + util.formatNumber(miner.poolFeePercent, 4) + "%",
      "Power: " + util.formatNumber(miner.powerWatts, 2) + " W",
      "Electricity: " + util.formatUsd(miner.electricityUsdPerKwh) + " per kWh"
    ];
    if (miner.hardwareCostUsd != null) rows.push("Hardware cost: " + util.formatUsd(miner.hardwareCostUsd));
    rows.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    });
  }

  function renderEstimate(coin, miner, net, modeLabel) {
    var result = math.estimate({
      userHashrateH: miner.userHashrateH,
      networkHashrateH: net.networkHashrateH,
      blockTimeSeconds: net.blockTimeSeconds || net.blockTime,
      blockReward: net.blockReward,
      priceUsd: net.priceUsd,
      powerWatts: miner.powerWatts,
      electricityUsdPerKwh: miner.electricityUsdPerKwh,
      poolFeePercent: miner.poolFeePercent,
      hardwareCostUsd: miner.hardwareCostUsd
    });
    if (!result.ok) {
      setError(result.error);
      clearResults();
      return;
    }
    setError("");
    if (resultsEmpty) resultsEmpty.hidden = true;
    if (resultsBody) resultsBody.hidden = false;
    var heading = $("results-heading");
    if (heading) heading.textContent = coin.name + " estimate";
    var mode = $("results-mode");
    if (mode) {
      mode.textContent = modeLabel === "live"
        ? "These numbers use the live data in the network card. They are averages, not a promise of what a pool will pay."
        : "These numbers use figures you typed, not a fresh network reading.";
    }
    fillPeriod("period-day", "Per day", result.day, coin.symbol);
    fillPeriod("period-month", "30 days", result.month, coin.symbol);
    fillPeriod("period-year", "365 days", result.year, coin.symbol);
    var share = $("results-share");
    if (share) {
      share.textContent = "Your hashrate is " + util.formatShare(result.share) + " of the network hashrate used here.";
    }
    var even = $("results-breakeven");
    if (even) {
      if (result.breakEven.state === "unset") {
        even.textContent = "Add a hardware cost to estimate break-even.";
      } else if (result.breakEven.state === "never") {
        even.textContent = "These inputs do not break even. Estimated power cost is at least the estimated revenue, so there is no payback date.";
      } else {
        even.textContent = "Break-even is about " + util.formatDays(result.breakEven.days) + " if this daily profit stayed the same. Price and difficulty will move, so the real date can be sooner or later.";
      }
    }
    var warnings = $("results-warnings");
    if (warnings) {
      warnings.textContent = "";
      if (miner.powerWatts > 100000) {
        var powerNote = document.createElement("p");
        powerNote.textContent = "That power draw is over 100 kW. Check the watts.";
        warnings.appendChild(powerNote);
      }
      if (miner.electricityUsdPerKwh > 100) {
        var rateNote = document.createElement("p");
        rateNote.textContent = "That electricity price is over $100 per kWh. Check the number.";
        warnings.appendChild(rateNote);
      }
    }
    usedList(coin, miner, net, modeLabel === "live" ? "live network data" : "figures you typed");
  }

  function calculate() {
    var coin = market.coin(selectedCoin());
    var miner = minerInputs();
    if (!miner.ok) {
      setError(miner.error);
      return;
    }
    var typed = manualToggle && manualToggle.checked;
    if (typed) {
      var net = typedNetwork();
      if (!net.ok) {
        setError(net.error);
        return;
      }
      renderEstimate(coin, miner, net, "typed");
      return;
    }
    if (!current || !current.ok) {
      setError(current && current.message ? current.message : "Live data is not ready yet.");
      return;
    }
    renderEstimate(coin, miner, current, "live");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    calculate();
  });

  form.addEventListener("input", function (event) {
    if (event.target && event.target.id === "hash-unit") unitTouched = true;
  });

  form.addEventListener("change", function (event) {
    if (event.target && event.target.name === "coin") {
      unitTouched = false;
      applyDefaultUnit();
      clearResults();
      load(false);
    }
  });

  if (manualToggle) {
    manualToggle.addEventListener("change", function () {
      if (manual) manual.hidden = !manualToggle.checked;
      if (!manualToggle.checked && current && current.ok) {
        renderFacts(current);
        setStatus("Live data is ready. Estimates change when price or difficulty changes.");
      }
      if (manualToggle.checked) {
        setStatus("Calculate will use the figures in this section.");
        var coin = market.coin(selectedCoin());
        if (coin && !$("manual-hr").value) $("manual-hr-unit").value = coin.networkUnitHint;
        if (coin && coin.blockTime && !$("manual-blocktime").value) {
          $("manual-blocktime").value = String(coin.blockTime);
        }
      }
    });
  }

  var reload = $("reload");
  if (reload) {
    reload.addEventListener("click", function () {
      if (manualToggle) manualToggle.checked = false;
      if (manual) manual.hidden = true;
      load(true);
    });
  }

  applyDefaultUnit();
  load(false);
})();
