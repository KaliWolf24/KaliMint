(function () {
  "use strict";
  var cfg = window.KALIMINT || {};
  var util = window.KaliMintUtil;
  var slot = document.getElementById("plan-slot");
  if (!slot) return;

  var email = cfg.email || "ktbug2024@gmail.com";
  var SESSION = "kalimint-subscription-id";

  function mailtoNotify(name, from) {
    var body = "Please tell me when KaliMint memberships open.\n\nName: " + name + "\nEmail: " + from + "\n";
    return "mailto:" + email + "?subject=" + encodeURIComponent("KaliMint memberships") + "&body=" + encodeURIComponent(body);
  }

  function showSoon() {
    slot.textContent = "";
    var box = document.createElement("div");
    box.className = "empty";
    var heading = document.createElement("h2");
    heading.textContent = "Memberships open soon";
    var text = document.createElement("p");
    text.textContent = "Katie has not added a PayPal plan yet, so there is nothing to subscribe to and nothing is charged.";
    var form = document.createElement("form");
    form.id = "notify-form";
    form.noValidate = true;
    form.innerHTML = ""
      + "<div class='field'><label for='notify-name'>Your name</label><input id='notify-name' name='name' type='text' autocomplete='name' maxlength='100' required></div>"
      + "<div class='field'><label for='notify-email'>Your email</label><input id='notify-email' name='email' type='email' autocomplete='email' maxlength='200' required></div>"
      + "<button class='btn' type='submit'>Email me when memberships open</button>"
      + "<p id='notify-status' role='status'></p>";
    box.appendChild(heading);
    box.appendChild(text);
    box.appendChild(form);
    slot.appendChild(box);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = form.querySelector("#notify-name").value.trim();
      var from = form.querySelector("#notify-email").value.trim();
      var status = form.querySelector("#notify-status");
      if (!name || !from || from.indexOf("@") === -1) {
        status.textContent = "Enter your name and a real email address.";
        return;
      }
      window.location.href = mailtoNotify(name, from);
      status.textContent = "Your email app should open with a message to " + email + ". Send that email and Katie can tell you when memberships open. If no app opens, email her yourself. Nothing is stored on this site.";
    });
  }

  function showThanks(subscriptionId) {
    slot.textContent = "";
    var box = document.createElement("div");
    box.className = "note";
    var heading = document.createElement("h2");
    heading.textContent = "PayPal accepted this subscription";
    var idLine = document.createElement("p");
    idLine.textContent = "Save this subscription ID: " + subscriptionId;
    var mail = document.createElement("p");
    mail.textContent = "Katie will email the members-only Telegram invite to the email address on your PayPal account. It can take a few days. Check spam if it is not there.";
    var cancel = document.createElement("p");
    cancel.textContent = "You can cancel anytime in your PayPal account. KaliMint does not see or store your card.";
    box.appendChild(heading);
    box.appendChild(idLine);
    box.appendChild(mail);
    var invite = util.safeHttps(cfg.telegramInvite);
    if (invite) {
      var linkP = document.createElement("p");
      var link = document.createElement("a");
      link.href = invite;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open the members Telegram invite";
      linkP.appendChild(link);
      box.appendChild(linkP);
    }
    box.appendChild(cancel);
    slot.appendChild(box);
  }

  function plans() {
    return (cfg.memberships || []).filter(function (tier) {
      return tier && typeof tier.planId === "string" && tier.planId.trim();
    });
  }

  function renderTiers(list) {
    slot.textContent = "";
    var clientId = String(cfg.paypalClientId || "").trim();
    if (!clientId) {
      var missing = document.createElement("p");
      missing.className = "warning";
      missing.textContent = "A plan is listed, but the PayPal client ID is missing, so the subscribe button cannot load. Email Katie and she can fix the site settings.";
      slot.appendChild(missing);
      return;
    }
    list.forEach(function (tier, index) {
      var card = document.createElement("article");
      card.className = "tier";
      var title = document.createElement("h2");
      title.textContent = tier.name && String(tier.name).trim() ? String(tier.name).trim() : "Membership";
      card.appendChild(title);
      if (tier.price && String(tier.price).trim()) {
        var price = document.createElement("p");
        price.className = "price";
        price.textContent = String(tier.price).trim();
        card.appendChild(price);
      } else {
        var unpriced = document.createElement("p");
        unpriced.className = "hint";
        unpriced.textContent = "A price is not written here. The PayPal window shows the amount that plan bills. Check it before you confirm.";
        card.appendChild(unpriced);
      }
      if (tier.description) {
        var desc = document.createElement("p");
        desc.textContent = String(tier.description);
        card.appendChild(desc);
      }
      if (Array.isArray(tier.perks) && tier.perks.length) {
        var ul = document.createElement("ul");
        tier.perks.forEach(function (perk) {
          if (!perk) return;
          var li = document.createElement("li");
          li.textContent = String(perk);
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }
      var paypalBox = document.createElement("div");
      paypalBox.className = "paypal-slot";
      paypalBox.id = "paypal-tier-" + index;
      card.appendChild(paypalBox);
      var payNote = document.createElement("p");
      payNote.className = "hint";
      payNote.textContent = "The price text above is what Katie wrote. PayPal bills the amount on the plan. They should match. Read the PayPal window before you confirm. The subscription renews until you cancel it in PayPal.";
      card.appendChild(payNote);
      slot.appendChild(card);
    });

    var script = document.createElement("script");
    script.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(clientId) + "&vault=true&intent=subscription";
    script.async = true;
    script.addEventListener("error", function () {
      var fail = document.createElement("p");
      fail.className = "warning";
      fail.textContent = "PayPal buttons could not be loaded. You can email Katie about memberships.";
      slot.appendChild(fail);
    });
    script.addEventListener("load", function () {
      if (!window.paypal || !window.paypal.Buttons) {
        var fail = document.createElement("p");
        fail.className = "warning";
        fail.textContent = "PayPal buttons could not be loaded. You can email Katie about memberships.";
        slot.appendChild(fail);
        return;
      }
      list.forEach(function (tier, index) {
        window.paypal.Buttons({
          style: { shape: "rect", color: "gold", layout: "vertical", label: "subscribe" },
          createSubscription: function (data, actions) {
            return actions.subscription.create({ plan_id: String(tier.planId).trim() });
          },
          onApprove: function (data) {
            var id = data && data.subscriptionID ? String(data.subscriptionID) : "";
            try { sessionStorage.setItem(SESSION, id || "accepted"); } catch (err) { /* ignore */ }
            showThanks(id || "accepted");
          },
          onCancel: function () {
            var note = document.createElement("p");
            note.className = "hint";
            note.textContent = "You closed PayPal before confirming. You have not been subscribed.";
            var box = document.getElementById("paypal-tier-" + index);
            if (box && box.parentNode) box.parentNode.appendChild(note);
          },
          onError: function () {
            var note = document.createElement("p");
            note.className = "warning";
            note.textContent = "PayPal could not start this subscription. Email Katie so she can check the plan ID.";
            var box = document.getElementById("paypal-tier-" + index);
            if (box && box.parentNode) box.parentNode.appendChild(note);
          }
        }).render("#paypal-tier-" + index);
      });
    });
    document.body.appendChild(script);
  }

  var saved = "";
  try { saved = sessionStorage.getItem(SESSION) || ""; } catch (err) { saved = ""; }
  if (saved) {
    showThanks(saved);
    return;
  }
  var list = plans();
  if (!list.length) {
    showSoon();
    return;
  }
  renderTiers(list);
})();
