# Likhari ਲਿਖ਼ਾਰੀ

**Use it here: https://amandhally.github.io/likhari/**

Likhari ("scribe" in Punjabi) makes calligraphy guideline sheets as print-accurate PDFs, and shows your verse on the page as if written with your own nib. Created by [the.sardaarji](https://www.instagram.com/the.sardaarji).

- **Scripts:** Punjabi (Gurmukhi), Devanagari, Urdu Nastaliq, English Italic, Copperplate, Foundational, Gothic, Uncial and Spencerian, plus ruled, grid, dot and slant paper
- **Your nib:** guidelines counted in nib widths, with your slant and pen angle
- **Layouts:** columns, circles, spirals, arches, calligrams, stroke drills, or a shape you upload
- **Finished piece:** title, verse and poet's name in different sizes, with decorative borders
- **Save:** PDF for printing, or a picture for Instagram

Everything runs in your browser. What you type, draw or upload is never sent anywhere.

## Use it on your computer

Download this repository and open `index.html`. There is nothing to install, and it works offline.
Print at 100% ("Actual size"), then check the 50 mm ruler at the foot of the page.

## Planning and practice

- **Text** tab: letters your verse on the page in a font for the script, as a finished piece, pale letters to trace, or small words above each row. It also finds the largest nib that fits. For broad nibs, "Written with my nib and pen angle" finds the centre line of each letter (`centreLines` in `engine.js`) and sweeps your nib along it. Otherwise the thick and thin strokes come from the font.
- **Stroke drills** layout: model strokes drawn from your nib width, pen angle and slant (`STROKES` in `engine.js`).
- **Title and name rows** (Text tab): `endRows` in `engine.js`. **Borders** (Look tab): `BORDERS` and `border` in `engine.js` for the simple ones, `borders.js` for the Persian, Islamic, Sikh heritage, flower and peacock ones.
- **Centre the piece on the page** (Text tab): for the layouts in `FLOWING` in `engine.js`; other layouts keep their fixed shape.
- **Save picture**: the piece without guidelines, as a PNG (`toPicture` in `engine.js`).
- **Under-sheet** (Look tab): heavy black lines for a light box, without the footer.
- **Margin style** (Script tab): even, frame, book pages or binding (`MARGINS` in `engine.js`).

## Your own shape

Upload a solid dark shape on a plain light background (PNG, JPG, WebP or SVG) under Calligrams.
It is traced in the browser and never uploaded anywhere. The "How to use" button has full instructions.

## Saved data

Saved sheets, your own nib sizes and the last settings live in this browser's local storage.
Your own lettering font is kept in the browser too (IndexedDB) and is never uploaded.
Clearing site data deletes them, so use **Save a backup file** in the Saved tab. The same file moves them to another browser or device.
A backup is checked when it is opened (`restore` in `app.js`), and never replaces a sheet you already have.
The app was first called Akhari, so `app.js` still reads data saved under the old `akhari-` names.

## Files

- `engine.js`: script presets (`SHEETS`), layouts (`LAYOUTS`, `layoutRows`), geometry, SVG and PDF output
- `borders.js`: ornate borders, all original vector drawings (`list`), and their colour sets (`SETS`)
- `app.js`: controls, live preview, saved settings
- `fonts/`: lettering fonts from Google Fonts, each with its SIL Open Font License (`*-OFL.txt`)
- `style.css`, `index.html`, `logo.svg`: interface and logo

To add a lettering font, put the file in `fonts/` and add it to `FONTS` in `app.js`.
To add a script, add an entry to `SHEETS` in `engine.js` and a sample letter to `GLYPHS` in `app.js`.
Slant is measured from the baseline, so 90 is upright and 45 leans right.
To add a border, add an entry to `list` in `borders.js` with a `room` and a `draw` function.
To add a calligram, add an outline to `SHAPES` and a name to `LAYOUTS`.

## Licence

The lettering fonts in `fonts/` are from Google Fonts, under the SIL Open Font License. Each licence file is beside its font.
