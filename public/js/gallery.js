// How many photos show at first, and how many more each "Load more" adds.
// Change this to 12 once the real photos are in.
const PAGE_SIZE = 4;

// Builds the photo grid, filters it with the category buttons and opens
// a lightbox for the photos.
(function () {
  "use strict";

  var photos = window.PHOTOS || [];
  var grid = document.getElementById("gallery");
  var empty = document.getElementById("gallery-empty");
  var heading = document.getElementById("gallery-title");

  // If photos.js did not load there is nothing to show, so say so in the
  // grid area instead of leaving it blank.
  if (!photos.length) {
    if (grid) {
      var failed = document.createElement("p");
      failed.className = "state gallery-error";
      failed.textContent = "Photos could not be loaded. Please refresh the page.";
      grid.appendChild(failed);
    }
    return;
  }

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
  var lbError = document.getElementById("lightbox-error");
  var lbRetry = document.getElementById("lightbox-retry");

  // The "Load more" button and the message read out when photos arrive
  var moreButton = document.getElementById("load-more");
  var moreStatus = document.getElementById("gallery-loaded");

  // How wide the grid photo is on screen, so the browser can pick a file.
  var GRID_SIZES = "(max-width: 600px) 100vw, (max-width: 800px) 50vw, 33vw";

  // A photo can hold one file (style A) or a base name plus a list of
  // widths (style B). These three helpers give the addresses for both.

  // "images/photos/harbour-600.webp 600w, ...-1200.webp 1200w, ...", or ""
  function srcSetFor(photo) {
    if (!photo.base || !photo.widths || !photo.widths.length) {
      return "";
    }
    return photo.widths.map(function (width) {
      return photo.base + "-" + width + ".webp " + width + "w";
    }).join(", ");
  }

  // The default file: the single src, or the middle of the widths.
  function gridSrcFor(photo) {
    if (!srcSetFor(photo)) {
      return photo.src;
    }
    return photo.base + "-" + photo.widths[Math.floor(photo.widths.length / 2)] + ".webp";
  }

  // The biggest file, for the lightbox.
  function bigSrcFor(photo) {
    if (!srcSetFor(photo)) {
      return photo.src;
    }
    return photo.base + "-" + photo.widths[photo.widths.length - 1] + ".webp";
  }

  // The words under a photo are the alt text, or the title if there is none.
  function altFor(photo) {
    return photo.alt || photo.title;
  }

  var visible = [];      // every photo in the active category
  var shownCount = 0;    // how many of those are in the grid so far
  var current = 0;       // which of those the lightbox is showing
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
    img.alt = altFor(photo);
    img.width = photo.width;
    img.height = photo.height;
    // Keep the photo's exact shape even before the picture arrives
    img.style.aspectRatio = photo.width + " / " + photo.height;
    img.loading = "lazy";
    img.decoding = "async";

    button.appendChild(img);
    button.addEventListener("click", function () {
      openPhoto(index, button);
    });

    // Shaded space until the photo arrives, then a fade in (see the CSS).
    watchGridImage(photo, figure, button, img);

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

  // Load one grid photo, and handle it failing.
  function watchGridImage(photo, figure, button, img) {
    img.onload = function () {
      button.classList.add("is-loaded");
    };

    img.onerror = function () {
      button.classList.remove("is-loaded");
      showGridError(photo, figure, button, img);
    };

    // Style B gets the list of widths, so a phone picks the small file.
    // Style A has only a src, as before.
    var set = srcSetFor(photo);
    if (set) {
      img.setAttribute("srcset", set);
      img.setAttribute("sizes", GRID_SIZES);
    }
    img.src = gridSrcFor(photo);

    // A photo from the browser's cache can be ready before we start
    // listening, so it never fires "load": check it ourselves.
    if (img.complete && img.naturalWidth > 0) {
      button.classList.add("is-loaded");
    }
  }

  // The photo did not load. Hide the button and put a box of the same shape
  // in its place, with a message and a Try again button.
  function showGridError(photo, figure, button, img) {
    var box = document.createElement("div");
    box.className = "shot-error";
    box.style.aspectRatio = photo.width + " / " + photo.height;

    var message = document.createElement("p");
    message.textContent = "This photo could not be loaded.";

    var retry = document.createElement("button");
    retry.type = "button";
    retry.className = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", function () {
      box.remove();
      button.hidden = false;
      button.classList.remove("is-loaded");
      watchGridImage(photo, figure, button, img); // reload just this photo
    });

    box.appendChild(message);
    box.appendChild(retry);
    button.hidden = true;
    figure.insertBefore(box, button);
  }

  // Point the lightbox at one photo. Style B gets the same list of widths,
  // with the biggest file as the default. Style A has only a src.
  function setLightboxSource(photo) {
    var set = srcSetFor(photo);
    if (set) {
      lbImage.setAttribute("srcset", set);
      lbImage.setAttribute("sizes", "100vw");
    } else {
      lbImage.removeAttribute("srcset");
      lbImage.removeAttribute("sizes");
    }
    lbImage.src = bigSrcFor(photo);
  }

  // Put the photo at "current" into the lightbox.
  function paint() {
    var photo = visible[current];
    if (!photo) {
      return;
    }
    // Show the photo again, in case the last one failed.
    if (lbError) {
      lbError.hidden = true;
    }
    lbImage.hidden = false;
    setLightboxSource(photo);
    lbImage.alt = altFor(photo);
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

  // Add the next batch of photos to the grid. The lightbox still moves
  // through the whole category, not just the ones on the page. Returns the
  // first new button, so the page can move keyboard focus to it.
  function addCards() {
    var from = shownCount;
    var to = Math.min(from + PAGE_SIZE, visible.length);
    var first = null;

    for (var i = from; i < to; i += 1) {
      var card = makeCard(visible[i], i);
      grid.appendChild(card);
      if (!first) {
        first = card.querySelector(".shot-open");
      }
    }

    shownCount = to;
    updateMore();
    return first;
  }

  // Show "Load more (N left)", or hide it when every photo is showing.
  function updateMore() {
    if (!moreButton) {
      return;
    }
    var left = visible.length - shownCount;
    moreButton.hidden = left < 1;
    moreButton.textContent = "Load more (" + left + " left)";
  }

  if (moreButton) {
    moreButton.addEventListener("click", function () {
      var before = shownCount;
      var first = addCards();
      var added = shownCount - before;

      // Read out how many arrived, then move focus to the first new photo.
      if (moreStatus) {
        moreStatus.textContent = "";
        var message = added === 1 ? "1 more photo loaded" : added + " more photos loaded";
        window.setTimeout(function () {
          moreStatus.textContent = message;
        }, 100);
      }
      if (first) {
        first.focus();
      }
    });
  }

  // Draw one category, starting at its first batch. "All" shows every photo.
  function show(category) {
    // The lightbox list is the whole category, not just the photos on show.
    visible = photos.filter(function (photo) {
      return category === "All" || photo.category === category;
    });

    grid.textContent = ""; // clear the old photos first
    shownCount = 0;
    if (moreStatus) {
      moreStatus.textContent = "";
    }

    // Tell the page which category is showing.
    heading.textContent = category;
    empty.hidden = visible.length > 0;

    // A new category always starts with the first batch again.
    addCards();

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

    // The photo failed: the title, description and arrows still work, and
    // the message with a Try again button sits in the photo area.
    if (lbError && lbRetry) {
      lbImage.addEventListener("error", function () {
        lbImage.hidden = true;
        lbError.hidden = false;
      });

      lbRetry.addEventListener("click", function () {
        var photo = visible[current];
        if (!photo) {
          return;
        }
        lbError.hidden = true;
        lbImage.hidden = false;
        setLightboxSource(photo); // try the same photo again, srcset and all
      });
    }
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
