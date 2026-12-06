// Builds the photo grid from window.PHOTOS and filters it with the
// category buttons in the sidebar.
(function () {
  "use strict";

  var photos = window.PHOTOS || [];
  var grid = document.getElementById("gallery");
  var empty = document.getElementById("gallery-empty");
  var heading = document.getElementById("gallery-title");
  var buttons = document.querySelectorAll(".cats button");

  // One card: the photo, then its title and description.
  function makeCard(photo) {
    var figure = document.createElement("figure");
    figure.className = "shot";
    // The CSS uses this number to size the row like a justified gallery.
    figure.style.setProperty("--ratio", photo.width / photo.height);

    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title;
    img.width = photo.width;
    img.height = photo.height;
    img.loading = "lazy";

    var caption = document.createElement("figcaption");
    var name = document.createElement("h2");
    name.textContent = photo.title;
    var text = document.createElement("p");
    text.textContent = photo.description;
    caption.appendChild(name);
    caption.appendChild(text);

    figure.appendChild(img);
    figure.appendChild(caption);
    return figure;
  }

  // Draw one category. "All" shows every photo.
  function show(category) {
    var shown = 0;
    grid.textContent = ""; // clear the old photos first

    photos.forEach(function (photo) {
      if (category !== "All" && photo.category !== category) {
        return;
      }
      grid.appendChild(makeCard(photo));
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

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      show(button.textContent.trim());
    });
  });

  show("All");
})();
