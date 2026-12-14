(function (root) {
  "use strict";

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[ch];
    });
  }

  function isHttps(url) {
    if (typeof url !== "string") return false;
    try {
      var parsed = new URL(url.trim());
      return parsed.protocol === "https:";
    } catch (err) {
      return false;
    }
  }

  function safeHttps(url) {
    if (!isHttps(url)) return "";
    return new URL(url.trim()).href;
  }

  function formatUsd(value) {
    var number = Number(value);
    if (!isFinite(number)) return "Unavailable";
    var abs = Math.abs(number);
    var digits = abs > 0 && abs < 0.01 ? 6 : 2;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: digits
    }).format(number);
  }

  function formatCoin(value, symbol) {
    var number = Number(value);
    if (!isFinite(number)) return "Unavailable";
    var abs = Math.abs(number);
    var digits = 2;
    if (abs !== 0 && abs < 0.000001) digits = 10;
    else if (abs < 0.001) digits = 8;
    else if (abs < 1) digits = 6;
    else if (abs < 1000) digits = 4;
    var text = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: digits
    }).format(number);
    return symbol ? text + " " + symbol : text;
  }

  function formatHashrate(hashesPerSecond) {
    var value = Number(hashesPerSecond);
    if (!(value > 0) || !isFinite(value)) return "Unavailable";
    var units = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s", "ZH/s"];
    var index = 0;
    while (value >= 1000 && index < units.length - 1) {
      value /= 1000;
      index += 1;
    }
    var digits = value >= 100 ? 1 : 2;
    return value.toLocaleString("en-US", { maximumFractionDigits: digits }) + " " + units[index];
  }

  function formatNumber(value, digits) {
    var number = Number(value);
    if (!isFinite(number)) return "Unavailable";
    return number.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 2 : digits });
  }

  function formatDuration(seconds) {
    var value = Number(seconds);
    if (!(value > 0) || !isFinite(value)) return "Unavailable";
    if (value < 1) {
      return value.toLocaleString("en-US", { maximumFractionDigits: 3 }) + " seconds";
    }
    if (value < 90) {
      return value.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " seconds";
    }
    var minutes = value / 60;
    var rounded = Math.round(minutes);
    if (Math.abs(minutes - rounded) < 0.05) {
      return rounded + (rounded === 1 ? " minute" : " minutes");
    }
    return minutes.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " minutes";
  }

  function formatShare(share) {
    var pct = Number(share) * 100;
    if (!isFinite(pct)) return "Unavailable";
    if (pct === 0) return "0%";
    if (pct >= 0.0001) {
      return pct.toLocaleString("en-US", { maximumSignificantDigits: 4 }) + "%";
    }
    return pct.toExponential(2) + "%";
  }

  function formatDays(days) {
    var value = Number(days);
    if (!(value >= 0) || !isFinite(value)) return "Unavailable";
    if (value === 0) return "0 days";
    if (value < 1) {
      var hours = value * 24;
      if (hours < 1) return Math.max(1, Math.round(hours * 60)) + " minutes";
      return hours.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " hours";
    }
    if (value < 60) return value.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " days";
    var years = value / 365;
    return Math.round(value).toLocaleString("en-US") + " days (about " + years.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " years)";
  }

  function formatWhen(timestamp) {
    var date = new Date(timestamp);
    if (isNaN(date.getTime())) return "Unavailable";
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function unitMultiplier(unit) {
    var table = {
      "H/s": 1,
      "kH/s": 1e3,
      "MH/s": 1e6,
      "GH/s": 1e9,
      "TH/s": 1e12,
      "PH/s": 1e15,
      "EH/s": 1e18,
      "ZH/s": 1e21
    };
    return table[unit] || null;
  }

  function splitHashrate(hashesPerSecond) {
    var units = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s", "ZH/s"];
    var index = 0;
    var value = Number(hashesPerSecond);
    if (!(value > 0)) return { value: "", unit: "TH/s" };
    while (value >= 1000 && index < units.length - 1) {
      value /= 1000;
      index += 1;
    }
    var digits = value >= 100 ? 2 : 4;
    return {
      value: String(Number(value.toFixed(digits))),
      unit: units[index]
    };
  }

  function readNumber(raw) {
    var text = String(raw == null ? "" : raw).trim();
    if (text === "") return { empty: true };
    if (/[, ]/.test(text)) return { bad: true, commas: true };
    var number = Number(text);
    if (!isFinite(number)) return { bad: true };
    return { ok: true, value: number };
  }

  root.KaliMintUtil = {
    escapeHtml: escapeHtml,
    isHttps: isHttps,
    safeHttps: safeHttps,
    formatUsd: formatUsd,
    formatCoin: formatCoin,
    formatHashrate: formatHashrate,
    formatNumber: formatNumber,
    formatDuration: formatDuration,
    formatShare: formatShare,
    formatDays: formatDays,
    formatWhen: formatWhen,
    unitMultiplier: unitMultiplier,
    splitHashrate: splitHashrate,
    readNumber: readNumber
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
