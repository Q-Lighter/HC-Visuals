// Builds the photo grid, filters it with the category buttons and opens
// a lightbox for the photos.
(function () {
  "use strict";

  var photos = window.PHOTOS || [];
  var grid = document.getElementById("gallery");
  var empty = document.getElementById("gallery-empty");
  var heading = document.getElementById("gallery-title");

  // The phone filter panel and its button (portfolio page only)
  var filterToggle = document.getElementById("filter-toggle");
  var filterPanel = document.getElementById("filter-panel");
  var sidebarCats = document.querySelector(".sidebar .cats ul");

  // Copy the sidebar categories into the phone panel, so there is only
  // one list of categories to keep up to date.
  if (filterPanel && sidebarCats) {
    var panelList = document.createElement("ul");
    sidebarCats.querySelectorAll("button").forEach(function (source) {
      var item = document.createElement("li");
      item.appendChild(source.cloneNode(true));
      panelList.appendChild(item);
    });
    filterPanel.appendChild(panelList);
  }

  // Every category button: the sidebar ones and the phone panel ones
  var buttons = document.querySelectorAll(".cats button, .filter-panel button");

  // Parts of the lightbox, all found in the page
  var lightbox = document.getElementById("lightbox");
  var lbImage = document.getElementById("lightbox-image");
  var lbTitle = document.getElementById("lightbox-title");
  var lbDesc = document.getElementById("lightbox-desc");
  var lbCount = document.getElementById("lightbox-count");
  var lbClose = document.getElementById("lightbox-close");
  var lbPrev = document.getElementById("lightbox-prev");
  var lbNext = document.getElementById("lightbox-next");

  var visible = [];      // the photos in the active category
  var current = 0;       // which of those is showing
  var lastButton = null; // the photo button to focus when we close

  // One card: a button holding the photo, then its title and description.
  function makeCard(photo, index) {
    var figure = document.createElement("figure");
    figure.className = "shot";
    // The CSS uses this number to size the row like a justified gallery.
    figure.style.setProperty("--ratio", photo.width / photo.height);
    // Tall photos sit beside their words on a phone (see the CSS).
    if (photo.height > photo.width) {
      figure.classList.add("shot--portrait");
    }

    var button = document.createElement("button");
    button.type = "button";
    button.className = "shot-open";
    button.setAttribute("aria-label", "Open " + photo.title);

    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title;
    img.width = photo.width;
    img.height = photo.height;
    img.loading = "lazy";

    button.appendChild(img);
    button.addEventListener("click", function () {
      openPhoto(index, button);
    });

    var caption = document.createElement("figcaption");
    var name = document.createElement("h2");
    name.textContent = photo.title;
    var text = document.createElement("p");
    text.textContent = photo.description;
    caption.appendChild(name);
    caption.appendChild(text);

    figure.appendChild(button);
    figure.appendChild(caption);
    return figure;
  }

  // Put the photo at "current" into the lightbox.
  function paint() {
    var photo = visible[current];
    if (!photo) {
      return;
    }
    lbImage.src = photo.src;
    lbImage.alt = photo.title;
    lbImage.width = photo.width;
    lbImage.height = photo.height;
    lbTitle.textContent = photo.title;
    lbDesc.textContent = photo.description;
    lbCount.textContent = (current + 1) + "/" + visible.length;
  }

  // Open the lightbox on one photo of the active category.
  function openPhoto(index, button) {
    if (!lightbox) {
      return;
    }
    current = index;
    lastButton = button;
    paint();
    lightbox.showModal();
    // Stop the page behind the photo from scrolling
    document.body.classList.add("is-lightbox-open");
  }

  // Move through the active category, wrapping round at both ends.
  function step(by) {
    if (!visible.length) {
      return;
    }
    current = (current + by + visible.length) % visible.length;
    paint();
  }

  // Draw one category. "All" shows every photo.
  function show(category) {
    var shown = 0;
    visible = [];
    grid.textContent = ""; // clear the old photos first

    photos.forEach(function (photo) {
      if (category !== "All" && photo.category !== category) {
        return;
      }
      grid.appendChild(makeCard(photo, visible.length));
      visible.push(photo);
      shown += 1;
    });

    // Tell the page which category is showing.
    heading.textContent = category;
    empty.hidden = shown > 0;

    // The highlighted button is the one with aria-pressed="true".
    buttons.forEach(function (button) {
      var pressed = button.textContent.trim() === category;
      button.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
  }

  // ===== The phone category panel =====
  function openFilters() {
    if (!filterPanel || !filterToggle) {
      return;
    }
    filterPanel.hidden = false;
    filterToggle.setAttribute("aria-expanded", "true");
  }

  function closeFilters() {
    if (!filterPanel || !filterToggle) {
      return;
    }
    filterPanel.hidden = true;
    filterToggle.setAttribute("aria-expanded", "false");
    filterToggle.focus();
  }

  if (filterToggle && filterPanel) {
    filterToggle.addEventListener("click", function () {
      if (filterPanel.hidden) {
        openFilters();
      } else {
        filterPanel.hidden = true;
        filterToggle.setAttribute("aria-expanded", "false");
      }
    });

    // Esc closes the panel, unless the phone menu is the thing that is open
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || filterPanel.hidden) {
        return;
      }
      if (document.body.classList.contains("is-menu-open")) {
        return;
      }
      closeFilters();
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      show(button.textContent.trim());
      // A choice in the phone panel closes it and goes back to its button
      if (filterPanel && filterToggle && filterPanel.contains(button)) {
        closeFilters();
      }
    });
  });

  if (lightbox) {
    var startX = 0;
    var startY = 0;
    var swiped = false;

    lbClose.addEventListener("click", function () {
      lightbox.close();
    });
    lbPrev.addEventListener("click", function () {
      step(-1);
    });
    lbNext.addEventListener("click", function () {
      step(1);
    });

    // Left and right arrow keys work while the lightbox is open
    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    });

    // Clicking the dark area (not the photo) closes it
    lightbox.addEventListener("click", function (event) {
      if (swiped) {
        return; // this click came from the end of a swipe
      }
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    // Swipe left or right on a touch screen
    lightbox.addEventListener("touchstart", function (event) {
      startX = event.changedTouches[0].clientX;
      startY = event.changedTouches[0].clientY;
      swiped = false;
    }, { passive: true });

    lightbox.addEventListener("touchend", function (event) {
      var dx = event.changedTouches[0].clientX - startX;
      var dy = event.changedTouches[0].clientY - startY;
      // Mostly sideways, and far enough to count as a swipe
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        step(dx < 0 ? 1 : -1);
        // Ignore the click the browser sends after a swipe
        window.setTimeout(function () {
          swiped = false;
        }, 400);
      }
    }, { passive: true });

    // Esc, the X and the dark area all fire "close", so let the page scroll
    // again and put the keyboard back on the photo that was opened.
    lightbox.addEventListener("close", function () {
      document.body.classList.remove("is-lightbox-open");
      if (lastButton && lastButton.isConnected) {
        lastButton.focus();
      }
    });
  }

  show("All");
})();
