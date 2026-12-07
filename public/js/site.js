// What the Share button sends: always the home page, with this title and text.
const SHARE_TITLE = "Brand Name | Photography";
const SHARE_TEXT = "Have a look at this photography portfolio.";

// Small site-wide helpers: the phone menu, the Share button, and the
// "Copy email" button on the About page.
(function () {
  "use strict";

  // ===== The full-screen phone menu =====
  var menu = document.getElementById("site-menu");
  var menuOpen = document.getElementById("menu-toggle");
  var menuClose = document.getElementById("menu-close");
  var menuList = document.getElementById("menu-list");
  var nav = document.querySelector(".sidebar nav");

  // Copy the sidebar links into the menu, so there is only one list of
  // links to keep up to date. The current page keeps its aria-current.
  if (menuList && nav) {
    nav.querySelectorAll("a").forEach(function (link) {
      var item = document.createElement("li");
      item.appendChild(link.cloneNode(true));
      menuList.appendChild(item);
    });

    // Share is a button, not a link, and sits after the links.
    var shareItem = document.createElement("li");
    var shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.setAttribute("data-share", "");
    shareButton.textContent = "Share";
    shareItem.appendChild(shareButton);
    menuList.appendChild(shareItem);
  }

  // Open the menu, and lock the page behind it
  if (menu && menuOpen) {
    menuOpen.addEventListener("click", function () {
      menu.showModal();
      menuOpen.setAttribute("aria-expanded", "true");
      document.body.classList.add("is-menu-open");
      if (menuClose) {
        menuClose.focus();
      }
    });
  }

  if (menu && menuClose) {
    menuClose.addEventListener("click", function () {
      menu.close();
    });
  }

  // Choosing a link closes the menu too
  if (menu && menuList) {
    menuList.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) {
        menu.close();
      }
    });
  }

  // The X, Esc and a chosen link all end up here. Focus goes back to the
  // menu button, and the page behind can scroll again.
  if (menu) {
    menu.addEventListener("close", function () {
      document.body.classList.remove("is-menu-open");
      if (menuOpen) {
        menuOpen.setAttribute("aria-expanded", "false");
        menuOpen.focus();
      }
    });
  }

  // ===== Share =====
  // Replace openShareMenu() with your own share menu later.
  var shareTimer = 0;

  // The message shows in the open menu, or in the sidebar on a desktop.
  function shareStatus() {
    var inMenu = document.getElementById("menu-share-status");
    if (inMenu && menu && menu.open) {
      return inMenu;
    }
    return document.getElementById("share-status");
  }

  // Show a short message, which clears itself after about 2.5 seconds
  function sayShare(message) {
    var status = shareStatus();
    if (!status) {
      return;
    }
    status.textContent = message;
    window.clearTimeout(shareTimer);
    shareTimer = window.setTimeout(function () {
      status.textContent = "";
    }, 2500);
  }

  // Share the home page, from whichever page the button was pressed on:
  // the phone's own share sheet if it has one, otherwise copy the link.
  function openShareMenu() {
    var homeLink = window.location.origin + "/";
    var page = { title: SHARE_TITLE, text: SHARE_TEXT, url: homeLink };

    if (navigator.share) {
      navigator.share(page).catch(function () {
        // The share sheet was dismissed without sharing. Nothing to do.
      });
      return;
    }

    if (!navigator.clipboard) {
      sayShare("Could not copy the link.");
      return;
    }

    navigator.clipboard.writeText(homeLink).then(function () {
      sayShare("Link copied");
    }, function () {
      sayShare("Could not copy the link.");
    });
  }

  // The Share button in the sidebar and the one in the phone menu
  document.querySelectorAll("[data-share]").forEach(function (button) {
    button.addEventListener("click", openShareMenu);
  });

  // ===== Back to top =====
  var toTop = document.getElementById("to-top");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (toTop) {
    // Out of sight until the page is about 600px down.
    function updateTop() {
      if (window.scrollY > 600) {
        toTop.classList.add("is-visible");
      } else {
        toTop.classList.remove("is-visible");
      }
    }

    window.addEventListener("scroll", updateTop, { passive: true });
    updateTop();

    toTop.addEventListener("click", function () {
      // No glide when the user has asked for less motion.
      window.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });

      // Keyboard focus goes back to the top of the page. preventScroll
      // stops the browser cutting the scroll short.
      var top = document.querySelector("h1");
      if (top) {
        top.setAttribute("tabindex", "-1");
        top.focus({ preventScroll: true });
      }
    });
  }

  // ===== "Copy email" on the About page =====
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
