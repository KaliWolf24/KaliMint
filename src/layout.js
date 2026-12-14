(function () {
  "use strict";
  var cfg = window.KALIMINT || {};
  var util = window.KaliMintUtil;

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var github = document.getElementById("github-link");
  var githubUrl = cfg.social && util.safeHttps(cfg.social.github);
  if (github && githubUrl) github.href = githubUrl;

  var slot = document.getElementById("social-slot");
  if (slot && cfg.social) {
    var labels = {
      x: "X",
      facebook: "Facebook",
      telegram: "Telegram",
      snapchat: "Snapchat"
    };
    Object.keys(labels).forEach(function (key) {
      var href = util.safeHttps(cfg.social[key]);
      if (!href) return;
      var link = document.createElement("a");
      link.href = href;
      link.textContent = labels[key];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      slot.appendChild(link);
    });
  }
})();
