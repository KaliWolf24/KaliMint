(function () {
  "use strict";
  var util = window.KaliMintUtil;

  function normalize(data) {
    if (Array.isArray(data)) {
      return { signups: data, learnAndEarn: [], giveaways: [] };
    }
    data = data || {};
    return {
      signups: Array.isArray(data.signups) ? data.signups : [],
      learnAndEarn: Array.isArray(data.learnAndEarn) ? data.learnAndEarn : [],
      giveaways: Array.isArray(data.giveaways) ? data.giveaways : []
    };
  }

  function valid(item) {
    return item && typeof item.name === "string" && item.name.trim() && util.safeHttps(item.url);
  }

  function fill(id, items, emptyText) {
    var host = document.getElementById(id);
    if (!host) return;
    host.textContent = "";
    var ready = items.filter(valid);
    if (!ready.length) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = emptyText;
      host.appendChild(empty);
      return;
    }
    var list = document.createElement("ul");
    list.className = "link-list";
    ready.forEach(function (item) {
      var li = document.createElement("li");
      var link = document.createElement("a");
      link.href = util.safeHttps(item.url);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.name.trim();
      li.appendChild(link);
      if (item.description) {
        var desc = document.createElement("p");
        desc.textContent = String(item.description);
        li.appendChild(desc);
      }
      list.appendChild(li);
    });
    host.appendChild(list);
  }

  fetch("data/referrals.json", { credentials: "omit", cache: "no-cache" }).then(function (res) {
    if (!res.ok) throw new Error("load");
    return res.json();
  }).then(function (data) {
    var lists = normalize(data);
    fill("signup-list", lists.signups, "No sign-up links are listed yet.");
    fill("learn-list", lists.learnAndEarn, "No learn-and-earn links are listed yet.");
    fill("giveaway-list", lists.giveaways, "No free mints or giveaways are listed yet.");
  }).catch(function () {
    ["signup-list", "learn-list", "giveaway-list"].forEach(function (id) {
      var host = document.getElementById(id);
      if (!host) return;
      host.textContent = "";
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "This list could not be loaded. Refresh the page.";
      host.appendChild(p);
    });
  });
})();
