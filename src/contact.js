(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;
  var cfg = window.KALIMINT || {};
  var email = cfg.email || "ktbug2024@gmail.com";
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("contact-name").value.trim();
    var from = document.getElementById("contact-email").value.trim();
    var topic = document.getElementById("contact-topic").value;
    var message = document.getElementById("contact-message").value.trim();
    var status = document.getElementById("contact-status");
    if (!name || !from || from.indexOf("@") === -1 || !message) {
      status.textContent = "Enter your name, email, and a message.";
      return;
    }
    var body = "Name: " + name + "\nEmail: " + from + "\nTopic: " + topic + "\n\n" + message + "\n";
    window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent("KaliMint: " + topic) + "&body=" + encodeURIComponent(body);
    status.textContent = "Your email app should open with a message to " + email + ". Send it from there. If no app opens, copy the address and email Katie yourself. This site does not store the message.";
  });
})();
