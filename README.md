# Card generator

Design a printable card once, then print one for every row of a table: name badges, place
cards, tickets, labels. You place texts and images freely on a card of any size, fill in the
data (or import it from Excel), choose the paper and the spacing, and print. The cards come out
at their real size, ready to cut. The interface is available in **Hungarian and English**, and the
built app is **one self-contained HTML file** that works offline: no CDN, no server, no account.

## A note on how this was made

This project is **fully AI-generated**. The application code, this README and the in-app texts
and Hungarian/English translations were written by an AI coding assistant. Use it as such.

## Quick start

Run `npm install && npm run build`, then open `dist/index.html` in any modern browser. That one
file is the whole app: copy it anywhere, it needs nothing else. Your work is saved in the browser
automatically.

The app has three steps:

1. **Template**: set the card size and place the elements. Drag an element to move it, drag its
   corner to resize it, or type exact values in millimetres. Arrow keys nudge the selection.
2. **Data**: one row per card, one column per data field. Type, paste a block of cells from a
   spreadsheet, or import an `.xlsx` file. **Download Excel** gives you a sheet with the right
   column headers to fill in.
3. **Layout & print**: choose the paper (A4, A5, A3, Letter, Legal or a custom size), the
   orientation, the page margin and the gaps between cards. The preview shows the actual pages.

## Features

- **Any card size**, in millimetres.
- **Texts**, each in its own box with position, size, font (Open Sans, Roboto and Lora are
  bundled, plus the system serif and sans-serif), size in points, color, bold, italic, uppercase,
  and horizontal and vertical alignment.
  - A text is either **fixed** (the same on every card) or a **data field** (a column of the table).
  - **Shrink to fit** keeps a text on one line and reduces its size until it fits the box, so long
    names never overflow.
- **Images** (PNG, JPEG, SVG and others) with position, size, opacity and an optional locked
  aspect ratio. Elements are stacked in list order, so an image can be a background or an overlay.
- **Templates** download and load as JSON files, with the images embedded.
- **Blank cards**: tick "Print empty rows as blank cards" on the Data step and every empty row
  prints as a card with only the fixed texts and images, for example to fill in by hand.
- **Excel import and export**. Columns are matched to the data fields by their header, in any
  order; unknown columns are ignored and reported.
- **Page layout**: paper size and orientation (with the number of cards that fit each way), page
  margin, column and row gaps, centring, and an optional light cutting outline around each card.
- **Undo and redo** (⌘Z / ⇧⌘Z, or Ctrl+Z / Ctrl+Y) for every change to the template, the table
  and the page layout. Undo takes you to the step where the change was made. A whole drag, or
  typing in one field, undoes in one go. The history is kept until the page is reloaded.
- **Example template**: a name badge with a logo, the full name above the nickname, and two footer
  lines. It has a third field, "Nickname only", that spans the whole name area for people who
  only want a nickname on their badge.

## Printing

In the print dialog choose **100% scale** (Actual size) so the cards print at their real size.
The app sets the paper size and orientation for the browser; check that the dialog shows the same,
since some browsers (Firefox, Safari) need it to be set by hand. If the card has a colored
background, turn on **Background graphics**.

When printing to a real printer, also set **Margins** to **None** (Chrome and Brave: More
settings). With the printer's default margins the browser shrinks each page to fit inside them,
so the cards come out a few percent smaller (about 3% with 4 mm margins). "Save as PDF" has no
margins and is always exact.

## File formats

**Template (`.json`)**: `format: "card-generator-template"`, `version: 1`. Geometry is in
millimetres, font sizes in points. `elements` is an ordered list (later elements are drawn on
top) of `text` and `image` elements; images are stored as data URLs. The page layout is part of
the template, so a template reproduces the same print.

**Data (`.xlsx`)**: the first sheet is read. Its first row holds the column headers, which are
matched to the names of the data fields (case does not matter). If no header matches, the columns
are taken in order and the first row is treated as data.

## Development

```bash
npm install
npm run dev     # development server
npm test        # unit tests (vitest)
npm run lint    # oxlint and type check
npm run build   # one self-contained dist/index.html
```

Built with React, TypeScript and Vite. `vite-plugin-singlefile` inlines the scripts, styles,
fonts and images into the HTML. Excel files are read and written by `read-excel-file` and
`write-excel-file`; fonts come from Fontsource. Pushing to `main` builds the app and publishes it
to GitHub Pages (`.github/workflows/deploy.yml`).

## License

ISC
