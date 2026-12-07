# Adding your own photos

This explains how to put real photos into the portfolio without touching the
code, beyond adding a few lines to one list. It is written in plain English.

## 1. Export each photo in three widths

Save every photo as **WebP** at three widths: **600px**, **1200px** and
**2000px** wide. Keep the photo's own shape; do not crop it differently for
each width.

Name each file after the photo, with the width on the end, and put them in
`public/images/photos/`:

- `harbour-600.webp`
- `harbour-1200.webp`
- `harbour-2000.webp`

That way a phone downloads the small file, a laptop a middle one, and a big
screen the 2000px one. It is what keeps the site quick on a phone.

## 2. Keep the files small

Aim for **under about 300 KB** for the 2000px file, using a WebP quality of
about **75 to 82**. The 1200px and 600px files will be smaller still.

If a 2000px file is much bigger than 300 KB, lower the quality a little and
export it again. A slightly softer photo that loads quickly is better than a
perfect one that makes people wait.

## 3. Remove the metadata

When you export, remove the location (GPS) data and any other metadata, such
as the camera model and the date taken. Most photo editors have a "remove
metadata", "strip metadata" or "remove location" option when saving or
exporting.

## 4. Add the photo to photos.js

Open `public/js/photos.js` and add an entry like this one to the list:

```js
{
  title: "Harbour",
  description: "Lisbon, spring",
  category: "Travel",
  base: "images/photos/harbour",
  widths: [600, 1200, 2000],
  width: 2000,
  height: 1500
}
```

What each line means:

- `title` is the name shown under the photo.
- `description` is the line under the title.
- `category` must match one of the categories in the menu ("Nature", "Cars",
  "Planes", "Travel", "Portraits"). If you want a new one, add it to the
  category list in the page as well.
- `base` is the folder and file name with no width and no `.webp` on the end.
- `widths` lists the widths you saved. Keep them in order, smallest first.
- `width` and `height` are the pixel size of the **2000px** file. The page
  uses them to hold the right space before the photo arrives.

### Finding the width and height

Look at the size of the 2000px file:

- **Mac:** select the file and press Command+I. The size is under "More
  info".
- **Windows:** right-click the file, choose Properties, then the Details
  tab.
- **Any system:** open the file in a photo editor and look under
  Image > Image Size, or in any image viewer's information panel.

The entry above is for a file that is 2000 pixels wide and 1500 pixels tall.
For a portrait (tall) photo the height is the bigger number.

## 5. Alt text

Add an `alt` field describing what is in the photo, for people using a screen
reader:

```js
  alt: "A small fishing boat on calm harbour water at sunrise"
```

If `alt` is missing, the title is used instead, so the page always has some
text. A real description is much better.

## 6. The home page photo

The big photo on the home page is set in the stylesheet, not in photos.js.
Export it twice:

- `hero.webp`, about **2400px** wide
- `hero-mobile.webp`, about **1200px** wide

Put both in `public/images/`. Then open `public/css/style.css` and follow the
comment next to `--hero-image`: uncomment the two lines that point at the
files and remove the two gradient lines.

You can also change `--hero-focus` (near those lines) to pick which part of
the photo shows, for example `center`, `top`, or `30% 50%`. It is useful on
phones, where a wide photo gets cropped at the sides.
