# Changelog

All notable changes to Benchshelf are documented in this file.
This project uses [Semantic Versioning](https://semver.org/).

## [0.8.1] - 2026-12-21

### Fixed

- Added `.gitattributes` enforcing consistent LF line endings so Windows Prettier checks pass reliably.
- Passed `LD_LIBRARY_PATH` pointing to `src-tauri/resources/qpdf-linux-lib` during Linux AppImage bundling so `linuxdeploy` resolves `libqpdf.so.30` and companion shared libraries cleanly (plus `--verbose` diagnostics).

## [0.8.0] - 2026-12-21

### Added

- **Windows & Linux desktop builds & releases**: Enabled CI verification and GitHub Release installers across macOS (`.dmg`, Apple Silicon & Intel), Windows (`.msi` & `-setup.exe`, x64), and Linux (`.deb` & `.AppImage`, x64).
- **Cross-platform sidecar bundling (`scripts/fetch-qpdf.mjs`, `tauri.{macos,windows,linux}.conf.json`)**: Split platform-specific resource bundling out of `tauri.conf.json`; Windows stages `qpdf.exe` plus `qpdf30.dll`/MSVC runtime DLLs next to the executable, and Linux stages `qpdf` plus dereferenced shared libraries loaded via `LD_LIBRARY_PATH` from `resource_dir()`.
- **Cross-platform desktop integration**:
  - `reveal_in_finder` opens File Explorer (`/select`) on Windows and `xdg-open` on Linux in addition to Finder on macOS, with OS-aware button text (`Show in Explorer` / `Show in folder` / `Show in Finder`).
  - `convertHeicImage` automatically falls back to locally bundled `libheif-js` WebAssembly on Windows & Linux desktop apps.
  - Added `CREATE_NO_WINDOW` when spawning `ffmpeg.exe`, `qpdf.exe`, and `taskkill` on Windows to eliminate console flashes.
  - Fixed Windows backslash default-save path joining in `fileTypes.ts`, `curl.exe` usage in sidecar fetch scripts, and Windows `pathToFileURL` entrypoint detection in `scripts/check-privacy.mjs`.

## [0.7.0] - 2026-12-15

### Added

- **Wave F complete (`24` new `tier: "extra"` offline tools -> `579` ready tools total, `0` remaining planned primary tools, logged in `docs/ADDITIONS.md`)**:
  - **Files & Security (`4`)**: `checksum-verifier` (compare SHA-256/SHA-512/SHA-1 hashes against published checksums), `file-splitter` (fixed-chunk split ZIP & binary rejoin), `secret-scanner` (local detection of leaked AWS/GitHub/Stripe/Slack/PEM keys), and `sri-hash-generator` (Subresource Integrity SHA-256/384/512 attributes).
  - **PDF, Images & Media (`3`)**: `pdf-form-filler` (interactive AcroForm inspection, field filling & optional flattening with offline sample form), `image-tiling-poster` (split large photos into multi-sheet printable ZIP tiles), and lossless container `media-metadata-editor` via bundled `ffmpeg` (`media_edit_metadata` Rust command).
  - **Utilities, Text, Design, Business & Career (`17`)**: Magic-byte `smart-file-converter` router, `batch-csv-qr` (bulk QR ZIP from CSV), `batch-text-extract`, `clipboard-cleaner`, `readability-checker`, `css-grid-generator`, `meeting-agenda-notes` PDF exporter, `timesheet-tracker`, `interview-prep-cards` STAR deck, `age-eligibility-calculator`, `expense-splitter`, `reading-pace-planner`, `gpa-calculator`, `sleep-cycle-calculator`, `recipe-scaler`, `clothing-shoe-size`, and `flashcard-maker`.
  - **Tooling & Contract**: Added `--extra` flag to `scripts/new-tool.mjs` and updated `tests/contract.test.ts` to validate `tier: "extra"` count `<= 30` and mandatory logging in `docs/ADDITIONS.md`.

## [0.6.0] - 2026-12-15

### Added

- **Wave E complete (`design` + `files` + `security` + `utilities` + `business` + `social` + `career` — 151 new tools -> `555` primary ready tools across all 13 categories, `0` remaining planned primary tools)**:
  - **Design (`21` new -> `23` ready)**: `border-radius`, `contrast-checker`, `css-blob-generator`, `css-button-generator`, `css-noise-generator`, `css-shadow`, `shadow`, `text-shadow-generator`, `glassmorphism-generator`, `neumorphism-generator`, `neo-brutalism-generator`, `palette-generator`, `type-scale`, `spacing-calculator`, `responsive-font-calculator`, `dpi-calculator`, local `font-pairing`, binary SFNT `font-inspector`, `svg-inspector`, `svg-optimizer`, and `svg-tools`.
  - **Files (`9` new -> `11` ready)**: AES-256-GCM `encrypt-file` & `decrypt-file`, `file-info`, magic-byte `file-type-detector`, byte/text `file-compare`, SHA-256 `duplicate-files`, `file-size-analyzer`, `folder-inspector`, and collision-safe `batch-rename` ZIP packager.
  - **Security (`5` new -> `8` ready)**: Binary JPEG/PNG/WebP `exif-viewer` with GPS privacy warning, diceware `passphrase`, `pin-generator`, `random-base64`, and `random-hex`.
  - **Utilities (`75` new -> `79` ready)**: Offline `jsqr` `qr-scanner`, `wifi-qr`, `vcard-qr`, vector `ean-barcode`/`upc-barcode`/`barcode-generator`, CSP-safe recursive-descent `scientific-calculator`, 7 unit converters, 18 financial/loan/mortgage/salary/VAT/energy/unit-price calculators, 11 date/working-day/duration/time-zone/live `world-clock` tools (built-in IANA `Intl`), BMI/TDEE/pace calculators, 18 math/fraction/prime/factorial/quadratic/Roman/cheque-words tools, CSPRNG randomizers, timers/stopwatch/metronome, and synthesized WAV tone/noise generators.
  - **Business (`21` new -> `22` ready)**: Letter PDF `bill-generator`, `credit-note`, `expense-report`, `invoice-hours`, `packing-slip`, `proforma-invoice`, `purchase-order`, `quote`, and `receipt-generator`, plus 12 business & ad calculators (`break-even`, `margin`, `markup`, `profit-margin`, `commission`, `discount`, `revenue`, `roas`, `conversion-rate`, `cpc`, `cpm`, `ctr`).
  - **Social (`18` new -> `18` ready)**: `instagram-post-image`, `instagram-story-image`, `linkedin-banner-image`, `linkedin-post-image`, `x-header-image`, `x-post-image`, `youtube-banner-image`, `youtube-thumbnail-image`, circular `profile-picture-maker`, multi-size ZIP `social-image-resizer`, gradient `social-image-maker`, `caption-formatter`, `hashtag-formatter`, `hashtags`, `line-break-formatter`, `thread-splitter`, `social-count`, and offline `share-link` builder.
  - **Career (`2` new -> `3` ready)**: `cover-letter` (PDF export) and offline ATS `keyword-match`.

## [0.5.0] - 2026-12-15

### Added

- **Wave D complete (`data` + `developer` + `text` suites — 174 new pure TypeScript tools -> 404 ready total)**:
  - **Data (35 new -> 38 ready)**: `csv-analyzer`, `csv-chart` (SVG bar/line), `csv-cleaner`, `csv-delimiter-converter`, `csv-duplicates`, `csv-formatter`, `csv-merge-columns`, `csv-missing`, `csv-preview`, `csv-sort-filter`, `csv-split-column`, `csv-studio`, `csv-to-sql`, `csv-to-tsv`, `tsv-to-csv`, `csv-validator`, structural `json-diff`, `json-escape`/`json-unescape`, `json-flatten`/`json-unflatten`, `json-minifier`, `json-path`, `json-schema`, `json-sort-keys`, `json-studio`, `json-to-sql`, `json-to-typescript`, `json-validator`/`json-viewer`, seeded `mock-csv`/`mock-data-generator`, and `statistics-calculator`/`standard-deviation`/`percentile-calculator`.
  - **Developer (94 new -> 102 ready)**: Case transforms, `ASCII`/`Base32`/`Binary`/`Octal`/`Hex`/`Unicode`/`Morse`/`ROT13`/`HTML entities`, `NanoID`/`Random String`/`Secret`/`JWT Signer`/`ECDSA P-256`/`RSA-2048`/`OpenSSH`/`RFC 6238 TOTP`, URL/UTM/GitHub/UA parsers, CSS/HTML/XML/YAML/SQL formatters & minifiers, offline `cURL`/`fetch`/`Axios`/`HTTPie`/`.gitignore`/Conventional Commit generators, regex/SemVer/Cron/chmod helpers, IPv4 CIDR/splitter/range & IPv6 tools, responsive CSS math (`px-to-rem`, `clamp-generator`, `viewport-calculator`, `grid-calculator`, `golden-ratio`), SVG `code-to-image` & `og-image-maker`, `keyboard-tester`, desktop `browser-info`, offline reference tables, and CSP-safe interactive playgrounds. (`developer/http-client` stays excluded in `docs/EXCLUDED.md`.)
  - **Text (45 new -> 50 ready)**: Character/line/sentence/paragraph counters & keyword analyzers, whitespace/line cleaners, find & replace, duplicate word/phrase detectors, pattern extractors, sensitive text redactor, smart quotes, Unicode typography stylers & plain-text normalizer, HTML ⇄ Markdown / formatter / TOC / links / diffs / Lorem Ipsum, plus NIST-vector verified **AES-256-GCM + PBKDF2-SHA256** `encrypt-text` and `decrypt-text` with explicit lost-password warnings.

## [0.4.0] - 2026-12-15

### Added

- **Wave C complete (`media` suite — 32 new tools -> 36 ready in media, 230 ready total)**:
  - **Audio processing (`ffmpeg` sidecar)**: `audio-converter` (MP3, WAV, M4A, FLAC, OGG), `audio-trim`, multi-file `audio-joiner`, `audio-volume`, EBU R128 `normalize-audio`, `audio-fade`, `audio-speed`, pitch-preserving `audio-tempo`, duration-preserving `audio-pitch`, `reverse-audio`, `remove-silence`, and `stereo-to-mono`.
  - **Video processing (`ffmpeg` sidecar)**: `mute-video`, `video-crop`, `video-resize`, `video-rotate`, `video-speed`, single `video-frame` grabber, `video-frames` burst-to-ZIP exporter, `video-thumbnails` contact sheet, and two-pass palette `video-to-gif`.
  - **Inspectors & visualizers**: `media-info`, `audio-inspector`, `video-inspector` (`media_probe` in desktop + pure TS header analysis fallback), `audio-waveform`, and `audio-spectrogram`.
  - **Offline WAV synths & local capture**: Pure PCM-16 WAV `binaural-beats`, `dtmf-generator`, and `frequency-sweep` plus explicit-click `voice-recorder`, `webcam-recorder`, and `screen-recorder` with friendly macOS permission guidance.
  - **Progress, cancellation & Finder save routing**: Real `ffmpeg` progress streaming (`media-progress`), safe process cancellation (`media_cancel`), and default save folder / non-overwriting paths (`resolve_unique_output_path`) for media exports.

## [0.3.0] - 2026-12-15

### Added

- **Wave B complete (`images` + `pdf` suites — 138 new tools, 198 ready total)**:
  - **Images (85 new tools -> 105 ready)**:
    - 25+ pixel/colour filters (`blur-image`, `sharpen-image`, `grayscale-image`, `sepia-filter`, `invert-image`, `posterize-image`, `solarize-image`, `threshold-image`, `edge-detection`, `emboss-image`, `film-grain`, `gamma-correction`, `hue-shift`, `colorize-image`, `duotone-generator`, `vignette-effect`, `halftone-generator`, `image-pixelate`, `pixel-art-maker`, `photo-to-sketch`, chroma key & white-background knockout, CVD vision simulation & 2×2 comparison sheets, tone presets, and multi-control **Photo Editor**).
    - Full format converters (`jpg-to-webp`, `png-to-webp`, `webp-to-png`, `bmp-to-png`, `gif-to-png`, `avif-to-jpg`, `avif-to-png`, Rust `resvg` `svg-to-png`, `image-to-ico`, `app-icon-generator`, `text-favicon`), animated GIF creation & frame splitting (`gif-maker`, `gif-frames`), and 6 bulk ZIP pipelines (`batch-compress`, `batch-convert`, `batch-resize`, `batch-crop`, `batch-rotate`, `batch-images`).
    - Geometry/layout/inspection/privacy tools (`circle-crop`, `rounded-corners`, `image-flip`, `image-transform`, `image-border`, `image-split`, `image-combine`, horizontal/vertical stitchers, `contact-sheet`, `sprite-sheet-generator` with `atlas.json`, `color-extractor`, `image-palette`, `image-to-ascii`, `image-dimensions`, `image-metadata`, `remove-metadata`, `image-viewer`, split-slider `image-compare`, `signature-extractor`, and `image-redact` with offline OCR email/number detection).
    - 6 device/window mockup studios, 4 text/meme/watermark tools, `placeholder-image`, 5 procedural gradient/mesh/pattern/noise generators, offline neural background removal (`remove-background` via bundled `u2netp.onnx`), and explicit permission-gated `webcam-photo`.
  - **PDF (53 new tools -> 60 ready)**:
    - Deep Rust `lopdf` & JS structural inspectors (`pdf-page-counter`, `pdf-page-dimensions`, `pdf-size-analyzer`, `pdf-inspector`, `pdf-structure`, `pdf-version`, `pdf-fonts`, `pdf-color-space`, `pdf-attachments`, `pdf-word-counter`).
    - Visual thumbnail drag-and-drop `pdf-organizer` plus transform/imposition suite (`pdf-reverse`, `pdf-delete-pages`, `pdf-delete-blank`, `pdf-extract`, `pdf-extract-odd-even`, `pdf-duplicate`, `pdf-interleave`, `pdf-crop`, `pdf-margins`, `pdf-resize`, `pdf-n-up`, `pdf-booklet`, `pdf-reorder`, `pdf-remove-metadata`).
    - Stamps, editing, comparison & viewing (`pdf-page-numbers`, `pdf-header-footer`, `pdf-add-date`, `pdf-bates`, `pdf-watermark`, `pdf-flatten`, `pdf-annotate`, drawing-pad `pdf-sign`, rasterized `pdf-redact`, `pdf-editor`, `pdf-studio`, `pdf-compare`, `pdf-viewer`, `pdf-presentation`, `pdf-screenshot`, `pdf-to-jpg`, `pdf-to-png`, `pdf-to-webp`, `pdf-to-html`).
    - Bundled `qpdf` v12.4.3 AES-256 security (`pdf-protect`, `pdf-unlock`, `pdf-restrict`, `pdf-change-password`) and offline document converters (`text-to-pdf`, `markdown-to-pdf`, `html-to-pdf`, `docx-to-pdf`, `pptx-to-pdf`).
- **Search upgrade**: Added Damerau-Levenshtein transposition distance (catching short swap typos like `jgp` and `mrege`) and non-contiguous multi-word synonym phrase expansion (`src/core/search/searchEngine.ts`).

### Fixed

- Automatically ensured empty/blank PDF pages generate a valid invisible content stream before `pdf-lib` page embedding (`cropOrResizePdfPages`, `arrangePdfNUp`, `createPdfBooklet`).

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
