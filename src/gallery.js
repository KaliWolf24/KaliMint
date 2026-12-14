(function () {
  "use strict";
  var util = window.KaliMintUtil;
  var root = document.getElementById("nft-gallery");
  if (!root) return;

  function message(title, text) {
    root.textContent = "";
    var box = document.createElement("div");
    box.className = "empty";
    var heading = document.createElement("h2");
    heading.textContent = title;
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    box.appendChild(heading);
    box.appendChild(paragraph);
    root.appendChild(box);
  }

  function safeImage(src) {
    if (typeof src !== "string") return "";
    var value = src.trim();
    if (value.indexOf("assets/") === 0 && value.indexOf("..") === -1) return value;
    return util.safeHttps(value);
  }

  fetch("data/nfts.json", { credentials: "omit", cache: "no-cache" }).then(function (res) {
    if (!res.ok) throw new Error("load");
    return res.json();
  }).then(function (data) {
    var items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : null);
    if (!items) throw new Error("shape");
    var cards = items.filter(function (item) {
      return item && typeof item.title === "string" && item.title.trim();
    });
    if (!cards.length) {
      message("No pieces listed yet", "Katie has not added NFTs to the gallery. When a piece is ready, it will show up here with a link to the marketplace where it is actually listed.");
      return;
    }
    root.textContent = "";
    var grid = document.createElement("div");
    grid.className = "gallery";
    cards.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "nft";
      var image = safeImage(item.image);
      if (image) {
        var img = document.createElement("img");
        img.src = image;
        img.alt = item.title.trim();
        img.addEventListener("error", function () {
          var fallback = document.createElement("p");
          fallback.className = "hint";
          fallback.textContent = "Image did not load.";
          img.replaceWith(fallback);
        });
        card.appendChild(img);
      }
      var title = document.createElement("h2");
      title.textContent = item.title.trim();
      card.appendChild(title);
      if (item.chain) {
        var chain = document.createElement("p");
        chain.className = "kicker";
        chain.textContent = String(item.chain);
        card.appendChild(chain);
      }
      if (item.description) {
        var desc = document.createElement("p");
        desc.textContent = String(item.description);
        card.appendChild(desc);
      }
      if (item.price) {
        var price = document.createElement("p");
        price.className = "price";
        price.textContent = String(item.price);
        card.appendChild(price);
      }
      var href = util.safeHttps(item.url);
      if (href) {
        var link = document.createElement("a");
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View listing";
        card.appendChild(link);
      }
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }).catch(function () {
    message("The NFT list could not be loaded", "Refresh the page. If you just edited the list, a comma or quote may be out of place.");
  });
})();
