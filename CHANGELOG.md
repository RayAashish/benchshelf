# Changelog

All notable changes to Benchshelf are documented in this file.
This project uses [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-15

### Added
- **Official-form & government-document suite (10 new tools + extended Images to PDF)**:
  - **Resize to exact size** (`px`, `mm`, `cm`, `in` with DPI selector, Fit/Fill/Stretch, aspect lock, live pixel readout).
  - **Compress to target size** (`KB`/`MB` limit via quality binary search + gentle downscale + optional minimum KB bound).
  - **Set DPI** (lossless JFIF `APP0` & PNG `pHYs` DPI update or physical resampling).
  - **Passport / ID photo maker** (interactive framing + editable presets verified against public passport guidelines in `docs/PRESETS.md`).
  - **Signature resizer** (white-background cleanup, dark-ink contrast, exact pixel dimensions, optional KB limit).
  - **Photo sheet maker** (`4×6 in` & `A4` print grids at 300 DPI with optional cut marks).
  - **Compress PDF to target size** (lossless metadata cleanup + adaptive raster quality binary search under a KB/MB budget).
  - **Document scan cleanup** (rotate, brighten, contrast, Crisp B&W/Greyscale/Color to A4 PDF, PNG, or JPG).
  - **HEIC to JPG** (iPhone `.heic`/`.heif` conversion via native macOS `sips` / local `libheif-js` WebAssembly).
  - **Image to text (OCR)** (100% offline `tesseract.js` + bundled `eng.traineddata.gz` + local multi-language support).
  - Extended **Images to PDF** with A4/US Letter/Fit page size, configurable mm margins, and optional KB limit.
  - Added **"For forms and applications"** group on Photos & PDF category pages.
- **Forgiving search & Command Palette (`⌘K`)**: bundled MiniSearch + diacritic/plural/typo/word-order ranking + 160+-entry everyday synonym map (`src/core/search/synonyms.ts`) + highlight matching + alias routing across 13 `sharesEngineWith` tools.
- **Local visibility, Pinning & Persistence (`tauri-plugin-store`)**:
  - Permanent **"On your computer"** header chip + popover + dedicated Privacy page (`#/privacy`) with `"How to check this yourself"` and build metadata.
  - Tool-screen footer privacy line (`"Your file stays on this computer."`) + collapsible per-tool **"How to use this tool"** guide + **"Try an example"** buttons.
  - Home tool total (`60 tools, all on your computer`), category tool counts, compact **Pinned** row (max 20 pins, accessible reordering, stale-ID cleanup), and **Recently used** row (max 8).
  - First-run 3-screen skippable **Welcome tour** (reopenable via Help or Settings), **About**, **Help & tool guides**, and **Settings** (theme, text size `Standard/Large/Extra large`, default output folder, ask-before-saving toggle, `"Show in Finder"` button, non-overwriting file naming, and `"Clear all local data"`).
  - Before/after image comparison slider (`BeforeAfterPreview`) on compression, resize, crop, rotate, and form tools.
- **Exclusions & Architecture docs**: Excluded `developer/http-client` cleanly in `docs/EXCLUDED.md`; documented brand research in `docs/BRANDING.md` and preset citations in `docs/PRESETS.md`.

### Changed
- Renamed application from **Toolbox** to **Benchshelf** (`app.benchshelf.desktop`) with original geometric light/dark/monochrome SVG & macOS `.icns` icon set.

## [0.1.0] - 2026-12-15

### Added
- Initial release (then named Toolbox) with Tauri v2 + Rust + React + TypeScript shell, strict offline privacy checks, and 50 `v1` tools.
