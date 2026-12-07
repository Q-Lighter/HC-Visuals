// Every photo on the portfolio page lives in this list.
// Change a photo here and the grid picks it up by itself.
//
// A photo can be written in two ways:
//   A) src, width and height. The placeholder photos below use this.
//   B) base, widths, width and height, for a real photo saved at several
//      sizes. "base" is the folder and name with no width or extension,
//      "widths" lists the sizes saved, and width/height are the size of
//      the biggest file. This example means images/photos/harbour-600.webp,
//      harbour-1200.webp and harbour-2000.webp:
// { title: "Harbour", description: "Lisbon, spring", category: "Travel",
//   base: "images/photos/harbour", widths: [600, 1200, 2000],
//   width: 2000, height: 1500 }
window.PHOTOS = [
  {
    title: "Mist Valley",
    description: "Morning fog sliding between the hills.",
    category: "Nature",
    src: "images/mist-valley.svg",
    width: 1200,
    height: 800
  },
  {
    title: "Coast Road",
    description: "A quiet road curving along the water.",
    category: "Travel",
    src: "images/coast-road.svg",
    width: 800,
    height: 1200
  },
  {
    title: "Blue Hour Drive",
    description: "Headlights on, city just waking up.",
    category: "Cars",
    src: "images/blue-hour-drive.svg",
    width: 1600,
    height: 1000
  },
  {
    title: "Above the Clouds",
    description: "A plane banking through the last light.",
    category: "Planes",
    src: "images/above-clouds.svg",
    width: 1000,
    height: 1000
  },
  {
    title: "Pine Ridge",
    description: "Tall pines on the walk up to the ridge.",
    category: "Nature",
    src: "images/pine-ridge.svg",
    width: 900,
    height: 1200
  },
  {
    title: "Golden Valley",
    description: "Warm evening light over the valley floor.",
    category: "Travel",
    src: "images/golden-valley.svg",
    width: 1600,
    height: 900
  }
];
