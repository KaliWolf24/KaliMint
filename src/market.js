(function (root, factory) {
  var math = root.KaliMintMath;
  if (!math && typeof require === "function") {
    math = require("./mining-math.js");
  }
  var api = factory(math);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.KaliMintMarket = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (math) {
  "use strict";

  if (!math) throw new Error("KaliMintMath missing");

  var CACHE_MS = 120000;
  var TIMEOUT_MS = 12000;
  var memory = {};
  var bcInflight = {};
  var cgPromise = null;
  var cgAt = 0;

  var COINS = {
    btc: {
      id: "btc",
      name: "Bitcoin",
      symbol: "BTC",
      algorithm: "SHA-256",
      blockTime: 600,
      defaultUnit: "TH/s",
      networkUnitHint: "EH/s",
      cg: "bitcoin",
      paprikaId: "btc-bitcoin",
      blockchair: "bitcoin",
      priceMin: 100,
      priceMax: 10000000,
      notes: [
        "Block reward is the new-coin subsidy only. Transaction fees are not included.",
        "Block time is Bitcoin's 10-minute target, not the luck of the latest block."
      ]
    },
    ltc: {
      id: "ltc",
      name: "Litecoin",
      symbol: "LTC",
      algorithm: "Scrypt",
      blockTime: 150,
      defaultUnit: "GH/s",
      networkUnitHint: "PH/s",
      cg: "litecoin",
      paprikaId: "ltc-litecoin",
      blockchair: "litecoin",
      priceMin: 0.01,
      priceMax: 100000,
      notes: [
        "Block reward is the new-coin subsidy only. Transaction fees are not included.",
        "This estimate is Litecoin alone. Some Scrypt pools also pay Dogecoin (merge mining). Add a Dogecoin estimate only if your pool pays both."
      ]
    },
    doge: {
      id: "doge",
      name: "Dogecoin",
      symbol: "DOGE",
      algorithm: "Scrypt",
      blockTime: 60,
      defaultUnit: "GH/s",
      networkUnitHint: "PH/s",
      cg: "dogecoin",
      paprikaId: "doge-dogecoin",
      blockchair: "dogecoin",
      priceMin: 0.0000001,
      priceMax: 100,
      notes: [
        "Block reward is Dogecoin's fixed 10,000 DOGE subsidy. Transaction fees are not included.",
        "This estimate is Dogecoin alone. Some Scrypt pools also pay Litecoin (merge mining). Add a Litecoin estimate only if your pool pays both."
      ]
    },
    kas: {
      id: "kas",
      name: "Kaspa",
      symbol: "KAS",
      algorithm: "kHeavyHash",
      blockTime: null,
      defaultUnit: "TH/s",
      networkUnitHint: "PH/s",
      cg: "kaspa",
      paprikaId: "kas-kaspa",
      blockchair: "",
      priceMin: 0.0000001,
      priceMax: 10000,
      heightLabel: "DAA score",
      notes: [
        "Block time is cross-checked from Kaspa difficulty and hashrate. The reward is the current block reward from api.kaspa.org.",
        "Transaction fees are not included. The reward changes on Kaspa's schedule."
      ]
    }
  };

  function publicCoin(coin) {
    return {
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      algorithm: coin.algorithm,
      blockTime: coin.blockTime,
      defaultUnit: coin.defaultUnit,
      networkUnitHint: coin.networkUnitHint,
      heightLabel: coin.heightLabel || "Block height",
      notes: coin.notes.slice()
    };
  }

  function storage() {
    try {
      if (typeof sessionStorage === "undefined") return null;
      var probe = "__kalimint";
      sessionStorage.setItem(probe, "1");
      sessionStorage.removeItem(probe);
      return sessionStorage;
    } catch (err) {
      return null;
    }
  }

  function readCache(id) {
    var row = memory[id];
    if (!row) {
      var store = storage();
      if (store) {
        try {
          var raw = store.getItem("kalimint-snap-v1-" + id);
          if (raw) row = JSON.parse(raw);
        } catch (err) {
          row = null;
        }
      }
    }
    if (!row || !row.snap || Date.now() - row.at > CACHE_MS) return null;
    var copy = JSON.parse(JSON.stringify(row.snap));
    copy.fromCache = true;
    return copy;
  }

  function writeCache(id, snap) {
    var row = { at: Date.now(), snap: snap };
    memory[id] = row;
    var store = storage();
    if (!store) return;
    try {
      store.setItem("kalimint-snap-v1-" + id, JSON.stringify(row));
    } catch (err) {
      /* Ignore quota errors. The page still works. */
    }
  }

  function fetchAny(url) {
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) controller.abort();
    }, TIMEOUT_MS);
    var headers = { Accept: "application/json" };
    if (typeof navigator === "undefined") {
      headers["User-Agent"] = "KaliMint/1.0";
    }
    return fetch(url, {
      method: "GET",
      headers: headers,
      credentials: "omit",
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (res.status === 429) {
        var limited = new Error("rate limited");
        limited.rateLimited = true;
        throw limited;
      }
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    }).then(function (text) {
      var body = String(text || "").trim();
      if (!body) throw new Error("empty");
      if (body.charAt(0) === "{" || body.charAt(0) === "[") {
        try {
          return JSON.parse(body);
        } catch (err) {
          throw new Error("bad json");
        }
      }
      return body;
    }).catch(function (err) {
      if (err && err.name === "AbortError") {
        var timeout = new Error("timeout");
        timeout.timeout = true;
        throw timeout;
      }
      throw err;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  function asNumber(value) {
    var number = Number(value);
    return isFinite(number) ? number : null;
  }

  function inRange(value, min, max) {
    return typeof value === "number" && isFinite(value) && value > min && value < max;
  }

  function priceOk(coin, value) {
    return inRange(value, coin.priceMin, coin.priceMax);
  }

  function firstSuccess(fns) {
    var index = 0;
    var sawLimit = false;
    var sawTimeout = false;
    function next() {
      if (index >= fns.length) {
        var done = new Error("all failed");
        done.rateLimited = sawLimit;
        done.timeout = sawTimeout;
        return Promise.reject(done);
      }
      var fn = fns[index];
      index += 1;
      return Promise.resolve().then(fn).catch(function (err) {
        if (err && err.rateLimited) sawLimit = true;
        if (err && err.timeout) sawTimeout = true;
        if (index >= fns.length) {
          if (err) {
            err.rateLimited = err.rateLimited || sawLimit;
            err.timeout = err.timeout || sawTimeout;
          }
          throw err;
        }
        return next();
      });
    }
    return next();
  }

  function loadCg(fresh) {
    if (!fresh && cgPromise && Date.now() - cgAt < CACHE_MS) return cgPromise;
    cgAt = Date.now();
    var url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,litecoin,dogecoin,kaspa&vs_currencies=usd";
    cgPromise = fetchAny(url).then(function (body) {
      if (!body || typeof body !== "object") throw new Error("coingecko");
      return {
        btc: asNumber(body.bitcoin && body.bitcoin.usd),
        ltc: asNumber(body.litecoin && body.litecoin.usd),
        doge: asNumber(body.dogecoin && body.dogecoin.usd),
        kas: asNumber(body.kaspa && body.kaspa.usd)
      };
    }).catch(function (err) {
      cgPromise = null;
      throw err;
    });
    return cgPromise;
  }

  function blockchair(chain) {
    if (!bcInflight[chain]) {
      var pending = fetchAny("https://api.blockchair.com/" + chain + "/stats").then(function (body) {
        if (!body || !body.data) throw new Error("blockchair");
        return body.data;
      });
      bcInflight[chain] = pending;
      pending.finally(function () {
        if (bcInflight[chain] === pending) delete bcInflight[chain];
      });
    }
    return bcInflight[chain];
  }

  function paprikaPrice(coin) {
    return function () {
      return fetchAny("https://api.coinpaprika.com/v1/tickers/" + coin.paprikaId).then(function (body) {
        var price = asNumber(body && body.quotes && body.quotes.USD && body.quotes.USD.price);
        if (!priceOk(coin, price)) throw new Error("price");
        return { priceUsd: price, priceSource: "CoinPaprika" };
      });
    };
  }

  function mempoolPrice(coin) {
    return function () {
      return fetchAny("https://mempool.space/api/v1/prices").then(function (body) {
        var price = asNumber(body && body.USD);
        if (!priceOk(coin, price)) throw new Error("price");
        return { priceUsd: price, priceSource: "mempool.space" };
      });
    };
  }

  function blockchainPrice(coin) {
    return function () {
      return fetchAny("https://api.blockchain.info/stats").then(function (body) {
        var price = asNumber(body && body.market_price_usd);
        if (!priceOk(coin, price)) throw new Error("price");
        return { priceUsd: price, priceSource: "blockchain.info" };
      });
    };
  }

  function blockchairPrice(coin) {
    return function () {
      return blockchair(coin.blockchair).then(function (stats) {
        var price = asNumber(stats.market_price_usd);
        if (!priceOk(coin, price)) throw new Error("price");
        return { priceUsd: price, priceSource: "Blockchair" };
      });
    };
  }

  function priceFallbacks(coin) {
    var list = [];
    if (coin.paprikaId) list.push(paprikaPrice(coin));
    if (coin.id === "btc") {
      list.push(mempoolPrice(coin));
      list.push(blockchainPrice(coin));
    }
    if (coin.blockchair) list.push(blockchairPrice(coin));
    return list;
  }

  function loadPrice(coin, fresh) {
    return loadCg(fresh).then(
      function (map) {
        var price = map && map[coin.id];
        if (priceOk(coin, price)) return { priceUsd: price, priceSource: "CoinGecko" };
        return null;
      },
      function () { return null; }
    ).then(function (found) {
      if (found) return found;
      return firstSuccess(priceFallbacks(coin));
    });
  }

  function assertHeight(height, min, max) {
    if (!inRange(height, min, max)) throw new Error("height");
  }

  function assertHashrate(value, min, max) {
    if (!inRange(value, min, max)) throw new Error("hashrate");
  }

  function subsidyOrThrow(height, interval) {
    var reward = math.subsidyHalving(height, interval, 50);
    if (!(reward > 0) || reward > 50) throw new Error("subsidy");
    return reward;
  }

  function pickMempoolHashrate(body) {
    var current = asNumber(body && body.currentHashrate);
    if (current > 0) return current;
    var rows = body && body.hashrates;
    if (rows && rows.length) return asNumber(rows[rows.length - 1].avgHashrate);
    return null;
  }

  function pickMempoolDifficulty(body) {
    var current = asNumber(body && body.currentDifficulty);
    if (current > 0) return current;
    var rows = body && body.difficulty;
    if (Array.isArray(rows) && rows.length) return asNumber(rows[rows.length - 1].difficulty);
    return null;
  }

  function loadBtcMempool() {
    return Promise.all([
      fetchAny("https://mempool.space/api/v1/mining/hashrate/3d"),
      fetchAny("https://mempool.space/api/blocks/tip/height")
    ]).then(function (parts) {
      var height = asNumber(parts[1]);
      var hashrate = pickMempoolHashrate(parts[0]);
      var difficulty = pickMempoolDifficulty(parts[0]);
      assertHeight(height, 800000, 2000000);
      assertHashrate(hashrate, 1e18, 1e24);
      return {
        networkHashrateH: hashrate,
        difficulty: difficulty,
        blockHeight: height,
        blockReward: subsidyOrThrow(height, 210000),
        blockTime: 600,
        networkSource: "mempool.space"
      };
    });
  }

  function fromBlockchair(coin, stats, reward, blockTime, hrMin, hrMax, heightMin, heightMax) {
    var hashrate = asNumber(stats.hashrate_24h);
    var height = asNumber(stats.best_block_height);
    var difficulty = asNumber(stats.difficulty);
    assertHeight(height, heightMin, heightMax);
    assertHashrate(hashrate, hrMin, hrMax);
    if (difficulty > 0 && blockTime > 0) {
      var derived = math.hashrateFromDifficulty(difficulty, blockTime);
      if (derived > 0 && (hashrate / derived > 3 || derived / hashrate > 3)) {
        throw new Error("hashrate mismatch");
      }
    }
    return {
      networkHashrateH: hashrate,
      difficulty: difficulty > 0 ? difficulty : null,
      blockHeight: height,
      blockReward: reward,
      blockTime: blockTime,
      networkSource: "Blockchair"
    };
  }

  function loadBtcBlockchair() {
    return blockchair("bitcoin").then(function (stats) {
      var height = asNumber(stats.best_block_height);
      assertHeight(height, 800000, 2000000);
      return fromBlockchair(
        COINS.btc,
        stats,
        subsidyOrThrow(height, 210000),
        600,
        1e18,
        1e24,
        800000,
        2000000
      );
    });
  }

  function loadBtcBlockchainInfo() {
    return Promise.all([
      fetchAny("https://blockchain.info/q/getdifficulty"),
      fetchAny("https://blockchain.info/q/getblockcount")
    ]).then(function (parts) {
      var difficulty = asNumber(parts[0]);
      var height = asNumber(parts[1]);
      var hashrate = math.hashrateFromDifficulty(difficulty, 600);
      assertHeight(height, 800000, 2000000);
      assertHashrate(hashrate, 1e18, 1e24);
      return {
        networkHashrateH: hashrate,
        difficulty: difficulty,
        blockHeight: height,
        blockReward: subsidyOrThrow(height, 210000),
        blockTime: 600,
        networkSource: "blockchain.info (hashrate computed from difficulty)"
      };
    });
  }

  function loadLtcPrimary() {
    return Promise.all([
      fetchAny("https://litecoinspace.org/api/v1/mining/hashrate/3d"),
      fetchAny("https://litecoinspace.org/api/blocks/tip/height")
    ]).then(function (parts) {
      var height = asNumber(parts[1]);
      var hashrate = pickMempoolHashrate(parts[0]);
      var difficulty = pickMempoolDifficulty(parts[0]);
      assertHeight(height, 2000000, 10000000);
      assertHashrate(hashrate, 1e14, 1e19);
      return {
        networkHashrateH: hashrate,
        difficulty: difficulty,
        blockHeight: height,
        blockReward: subsidyOrThrow(height, 840000),
        blockTime: 150,
        networkSource: "litecoinspace.org"
      };
    });
  }

  function loadLtcBlockchair() {
    return blockchair("litecoin").then(function (stats) {
      var height = asNumber(stats.best_block_height);
      assertHeight(height, 2000000, 10000000);
      return fromBlockchair(
        COINS.ltc,
        stats,
        subsidyOrThrow(height, 840000),
        150,
        1e14,
        1e19,
        2000000,
        10000000
      );
    });
  }

  function loadDoge() {
    return blockchair("dogecoin").then(function (stats) {
      var height = asNumber(stats.best_block_height);
      if (!(height >= 600000)) throw new Error("doge height");
      return fromBlockchair(COINS.doge, stats, 10000, 60, 1e14, 1e19, 600000, 20000000);
    });
  }

  function loadKas() {
    return Promise.all([
      fetchAny("https://api.kaspa.org/info/hashrate"),
      fetchAny("https://api.kaspa.org/info/blockreward"),
      fetchAny("https://api.kaspa.org/info/blockdag")
    ]).then(function (parts) {
      var terahashes = asNumber(parts[0] && parts[0].hashrate);
      var hashrate = terahashes * 1e12;
      var reward = asNumber(parts[1] && parts[1].blockreward);
      var dag = parts[2] || {};
      var difficulty = asNumber(dag.difficulty);
      if (!(difficulty > 0) || !(hashrate > 0)) throw new Error("kaspa");
      var blockTime = (difficulty * 2) / hashrate;
      if (!(blockTime > 0.05 && blockTime < 2)) throw new Error("kaspa block time");
      if (!(reward > 0 && reward < 500)) throw new Error("kaspa reward");
      var score = asNumber(dag.virtualDaaScore);
      return {
        networkHashrateH: hashrate,
        difficulty: difficulty,
        blockHeight: score,
        blockReward: reward,
        blockTime: blockTime,
        networkSource: "api.kaspa.org"
      };
    });
  }

  function loadNetwork(coin) {
    if (coin.id === "btc") {
      return firstSuccess([loadBtcMempool, loadBtcBlockchair, loadBtcBlockchainInfo]);
    }
    if (coin.id === "ltc") return firstSuccess([loadLtcPrimary, loadLtcBlockchair]);
    if (coin.id === "doge") return firstSuccess([loadDoge]);
    if (coin.id === "kas") return firstSuccess([loadKas]);
    return Promise.reject(new Error("coin"));
  }

  function failMessage(coin, price, net, err) {
    var rate = err && err.rateLimited;
    var timeout = err && err.timeout;
    if (rate) {
      return coin.name + " data is rate-limited right now. Wait a minute and reload, or type the figures yourself.";
    }
    if (timeout) {
      return coin.name + " data took too long to load. Reload, or type the figures yourself.";
    }
    if (!price.priceUsd && !net.networkHashrateH) {
      return "Live " + coin.name + " price and network data did not load. You can type the figures yourself.";
    }
    if (!price.priceUsd) {
      return "The live " + coin.name + " price did not load. You can type a price yourself.";
    }
    return "Live " + coin.name + " network data did not load. You can type the network figures yourself.";
  }

  function getSnapshot(id, opts) {
    opts = opts || {};
    var coin = COINS[id];
    if (!coin) return Promise.resolve({ ok: false, message: "That coin is not on this calculator." });
    if (!opts.fresh) {
      var cached = readCache(id);
      if (cached) return Promise.resolve(cached);
    }
    return Promise.all([
      loadPrice(coin, !!opts.fresh).then(
        function (price) { return price; },
        function (err) { return { error: err }; }
      ),
      loadNetwork(coin).then(
        function (net) { return net; },
        function (err) { return { error: err }; }
      )
    ]).then(function (pair) {
      var price = pair[0];
      var net = pair[1];
      var flags = price.error || net.error || null;
      if (price.priceUsd && net.networkHashrateH && net.blockReward > 0 && net.blockTime > 0) {
        var snap = {
          ok: true,
          id: coin.id,
          name: coin.name,
          symbol: coin.symbol,
          algorithm: coin.algorithm,
          heightLabel: coin.heightLabel || "Block height",
          priceUsd: price.priceUsd,
          priceSource: price.priceSource,
          networkHashrateH: net.networkHashrateH,
          difficulty: net.difficulty || null,
          blockHeight: net.blockHeight || null,
          blockReward: net.blockReward,
          blockTime: net.blockTime,
          networkSource: net.networkSource,
          notes: coin.notes.slice(),
          fetchedAt: Date.now(),
          fromCache: false
        };
        writeCache(id, snap);
        return snap;
      }
      return {
        ok: false,
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        rateLimited: !!(flags && flags.rateLimited),
        message: failMessage(coin, price, net, flags),
        partial: {
          priceUsd: price.priceUsd || null,
          priceSource: price.priceSource || null,
          networkHashrateH: net.networkHashrateH || null,
          difficulty: net.difficulty || null,
          blockHeight: net.blockHeight || null,
          blockReward: net.blockReward || null,
          blockTime: net.blockTime || coin.blockTime || null,
          networkSource: net.networkSource || null
        }
      };
    });
  }

  return {
    coins: function () {
      return Object.keys(COINS).map(function (id) { return publicCoin(COINS[id]); });
    },
    coin: function (id) {
      return COINS[id] ? publicCoin(COINS[id]) : null;
    },
    getSnapshot: getSnapshot
  };
});
