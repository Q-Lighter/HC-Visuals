// Small site-wide helpers. For now: the "Copy email" button on the About page.
(function () {
  "use strict";

  var button = document.getElementById("copy-email");
  var status = document.getElementById("copy-status");
  if (!button || !status) {
    return;
  }

  var timer = 0;

  // Show a short message, which clears itself after about 2.5 seconds.
  function say(message) {
    status.textContent = message;
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      status.textContent = "";
    }, 2500);
  }

  button.addEventListener("click", function () {
    var email = button.getAttribute("data-email") || "";

    if (!navigator.clipboard) {
      say("Could not copy. Please select the address and copy it.");
      return;
    }

    navigator.clipboard.writeText(email).then(function () {
      say("Copied");
    }, function () {
      say("Could not copy. Please select the address and copy it.");
    });
  });
})();
