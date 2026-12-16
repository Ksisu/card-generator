# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A printable card generator (name badges, place cards, tickets). React + TypeScript + Vite. The build is a single self-contained `dist/index.html` (via `vite-plugin-singlefile`) that works offline from `file://` and is published to GitHub Pages by `.github/workflows/deploy.yml`. UI in Hungarian and English.

**This repository is public. Never add personal or private templates, names, logos or other images. The only bundled template is the generic example in `src/model/example.ts` with its own drawn logo (`src/assets/example-logo.svg`).**

## Commands

- `npm run dev`: dev server
- `npm test`: vitest unit tests (pure model code and the Excel round trip, node environment)
- `npm run lint`: oxlint, then `tsc -b`
- `npm run build`: type check, then the single-file build

## No CDN / offline

Nothing may load from the network at runtime. Fonts are bundled from `@fontsource/*` and registered with the FontFace API in `src/fonts.ts` (woff2 only, Latin + Latin Extended subsets for Hungarian ő/ű, weights 400/700); `fontsReady` resolves when they are loaded. The Excel libraries are imported from their `universal-single-thread` entry points because the default browser builds start web workers.

## Architecture

- `src/model/template.ts`: the template model and `parseTemplate` (validation + defaults for imported JSON). Geometry is **mm**, font size **pt**. `elements` order is both the stacking order (later = on top) and the data-table column order. A text with `field: true` is a data column; its `label` is the column header and the Excel header, and its `text` is only the editor sample.
- `src/model/layout.ts`: `computeLayout(card, layout, count)` places cards on pages (paper presets, orientation, margin, gaps, centring). Pure and unit-tested.
- `src/model/rows.ts`: the data table (`Row` = values keyed by field element id), Excel sheet mapping (`sheetFromRows` / `rowsFromSheet`, header match by label, positional fallback), clipboard paste of TSV blocks, and `remapRows` used when another template is loaded.
- `src/components/CardView.tsx`: renders one card at real size with absolutely positioned mm boxes. Auto-shrink texts are fitted after layout (binary search on font size, measured with `offsetWidth/offsetHeight`, which ignore CSS transforms).
- `src/components/editor/*`: the template step. `EditorCanvas` scales the card with `transform: scale(zoom)` and converts pointer deltas to mm (`/ (zoom × 96/25.4)`, snapped to 0.5 mm unless Alt). The resize handle is drawn in its own layer above all element overlays.
- `src/components/data/DataStep.tsx`: the table, paste handling, Excel import/export.
- `src/components/layout/LayoutStep.tsx`: page settings, page preview, and the `@page { size; margin: 0 }` rule. Print CSS (end of `src/styles.css`) hides everything but the `.page` elements.
- `src/i18n.ts` (messages, `useI18n`) and `src/I18nProvider.tsx`. Add every new string to both `en` and `hu`.
- `src/storage.ts`: autosave of template, rows and copies to `localStorage` (debounced, flushed on `pagehide`).
