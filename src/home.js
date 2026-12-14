(function () {
  "use strict";
  var util = window.KaliMintUtil;
  var box = document.getElementById("btc-readout");
  if (!box || !window.KaliMintMarket) return;

  function line(label, value) {
    var row = document.createElement("div");
    row.className = "readout-row";
    var dt = document.createElement("span");
    dt.textContent = label;
    var dd = document.createElement("strong");
    dd.textContent = value;
    row.appendChild(dt);
    row.appendChild(dd);
    return row;
  }

  window.KaliMintMarket.getSnapshot("btc").then(function (snap) {
    box.textContent = "";
    var kicker = document.createElement("p");
    kicker.className = "readout-kicker";
    kicker.textContent = "Bitcoin";
    box.appendChild(kicker);
    if (!snap.ok) {
      var fail = document.createElement("p");
      fail.textContent = "Live Bitcoin figures are unavailable right now.";
      box.appendChild(fail);
      return;
    }
    var price = document.createElement("p");
    price.className = "readout-price";
    price.textContent = util.formatUsd(snap.priceUsd);
    box.appendChild(price);
    box.appendChild(line("Network", util.formatHashrate(snap.networkHashrateH)));
    box.appendChild(line("Subsidy", util.formatCoin(snap.blockReward, "BTC")));
    var meta = document.createElement("p");
    meta.className = "readout-meta";
    var when = util.formatWhen(snap.fetchedAt);
    meta.textContent = snap.priceSource + " · " + snap.networkSource + " · " + when;
    box.appendChild(meta);
  }).catch(function () {
    box.textContent = "";
    var fail = document.createElement("p");
    fail.textContent = "Live Bitcoin figures are unavailable right now.";
    box.appendChild(fail);
  });
})();
