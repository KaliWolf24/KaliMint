(function () {
  "use strict";
  var cfg = window.KALIMINT || {};
  var util = window.KaliMintUtil;
  var host = document.getElementById("tip-list");
  if (!host) return;

  var methods = [
    {
      key: "btc",
      name: "Bitcoin",
      note: "Send Bitcoin on the Bitcoin network only.",
      uri: function (address) { return "bitcoin:" + address; }
    },
    {
      key: "eth",
      name: "Ethereum and Base",
      note: "This is one address text for Ethereum and for Base. They are different networks. In your wallet, pick the network you mean before you send. A transfer on the wrong network can be lost, and KaliMint cannot reverse it.",
      uri: function (address) { return "ethereum:" + address; }
    },
    {
      key: "sol",
      name: "Solana",
      note: "Send SOL on Solana only.",
      uri: function (address) { return "solana:" + address; }
    }
  ];

  function empty(text) {
    host.textContent = "";
    var box = document.createElement("div");
    box.className = "empty";
    var heading = document.createElement("h2");
    heading.textContent = "No tip addresses yet";
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    box.appendChild(heading);
    box.appendChild(paragraph);
    host.appendChild(box);
  }

  function copyAddress(address, button) {
    var previous = button.textContent;
    function done() {
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = previous; }, 1600);
    }
    function fallback() {
      var area = document.createElement("textarea");
      area.value = address;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        done();
      } catch (err) {
        button.textContent = "Copy failed";
      }
      area.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(address).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  host.textContent = "";
  var shown = 0;
  var wallets = cfg.wallets || {};
  methods.forEach(function (method) {
    var address = typeof wallets[method.key] === "string" ? wallets[method.key].trim() : "";
    if (!address) return;
    shown += 1;
    var card = document.createElement("article");
    card.className = "wallet";
    var copy = document.createElement("div");
    var title = document.createElement("h2");
    title.textContent = method.name;
    var addr = document.createElement("p");
    addr.className = "addr";
    addr.textContent = address;
    var note = document.createElement("p");
    note.className = "hint";
    note.textContent = method.note;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-secondary";
    button.textContent = "Copy address";
    button.addEventListener("click", function () { copyAddress(address, button); });
    copy.appendChild(title);
    copy.appendChild(addr);
    copy.appendChild(note);
    copy.appendChild(button);
    var qrWrap = document.createElement("div");
    qrWrap.className = "qr-wrap";
    var canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", method.name + " QR code");
    var drew = window.KaliMintQr && window.KaliMintQr.draw(canvas, method.uri(address));
    if (drew) {
      var caption = document.createElement("p");
      caption.className = "hint";
      caption.textContent = "QR code for " + method.uri(address);
      qrWrap.appendChild(canvas);
      qrWrap.appendChild(caption);
    }
    card.appendChild(copy);
    if (drew) card.appendChild(qrWrap);
    host.appendChild(card);
  });

  var paypal = util.safeHttps(cfg.paypalTipUrl);
  if (paypal) {
    shown += 1;
    var card = document.createElement("article");
    card.className = "wallet";
    var title = document.createElement("h2");
    title.textContent = "PayPal";
    var paragraph = document.createElement("p");
    paragraph.textContent = "This opens PayPal. KaliMint does not see your PayPal login.";
    var link = document.createElement("a");
    link.className = "btn";
    link.href = paypal;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Tip with PayPal";
    card.appendChild(title);
    card.appendChild(paragraph);
    card.appendChild(link);
    host.appendChild(card);
  }

  if (!shown) {
    empty("Katie has not published a tip address yet. You can email her from the contact page.");
  }
})();
