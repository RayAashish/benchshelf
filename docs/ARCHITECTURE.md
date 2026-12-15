# Architecture

Benchshelf is a Tauri v2 desktop application combining a calm React + TypeScript frontend with a Rust backend for heavy file processing and offline local persistence.

## Directory Layout

- `src/app/` — Application shell, hash router (`#/` Home, `#/categories`, `#/category/:id`, `#/tool/:id`, `#/privacy`, `#/about`, `#/help`, `#/settings`, `#/dropped`), first-run 3-screen `WelcomeModal`, and views.
- `src/core/types.ts` — The `Tool`, `ToolGuide`, `Category`, `ToolStatus`, and `ToolTier` contracts.
- `src/core/registry.ts` — Discovers every tool at build time via `import.meta.glob("../tools/*/*/index.tsx", { eager: true })`, resolves `aliasOf` aliases onto primary tools' search aliases, hides `planned` and `excluded` tools by default (`?showPlanned=1` reveals planned stubs), and feeds home, category, search, and drop-zone views.
- `src/core/search/` — Local MiniSearch + fuzzy Levenshtein + accent/plural normalizer + `synonyms.ts` (160+ everyday and official-form phrases) powering the home search bar and `⌘K` `CommandPalette`.
- `src/core/state/appState.tsx` & `src/core/storage/localStore.ts` — Offline persistence via `tauri-plugin-store` (`benchshelf-settings.json`, `localStorage` fallback in unit/web tests): max 20 ordered pins (with stale ID cleanup), max 8 recents, theme, text size (`Standard`/`Large`/`Extra large`), save folder preferences, welcome completion, and per-tool guide collapse state.
- `src/core/i18n/` — String catalog (`t()`) keeping all UI copy English-ready for future localization.
- `src/core/theme.ts` & `src/styles/tokens.css` — Light and Dark color tokens verified against WCAG AA (4.5:1+) by `tests/contrast.test.ts`.
- `src/core/ui/` — Shared primitives (`TopBar` with `"On your computer"` chip, `DropZone`, `FileCard`, `MultiFileList`, `SegmentedChoice`, `PrimaryButton`, `ResultBar` with `"Show in Finder"`, `BeforeAfterPreview`, `MediaProcessView`, `MediaInspectorView`, `AudioSynthView`, `MediaRecorderView`, `TextTransformView`, `ReferenceToolView`, `PinButton`, `CommandPalette`, `MoreOptions`, `ToolLayout` with collapsible `"How to use this tool"` guide).
- `src/core/engines/` — Reusable engines (`imageEngine`, `imageEffectsEngine`, `gifEngine`, `bgRemoveEngine`, `mockupEngine`, `formImageEngine`, `passportPresets`, `ocrEngine`, `pdfEngine`, `pdfAdvancedEngine`, `documentToPdfEngine`, `mediaEngine`, `mediaInspectEngine`, `audioSynthEngine`, `recorderEngine`, `dataToolsEngine`, `textToolsEngine`, `devCodecsEngine`, `devWebSqlEngine`, `zipEngine`, `securityEngine`, `documentPdfEngine`, `calculatorEngine`, `dataConvert`, `codecs`, `textLines`, `caseConvert`, `diffEngine`, `timestamp`, `colorEngine`).
- `src/tools/<category>/<slug>/` — Self-contained tool modules (`index.tsx`, `<slug>.test.ts`, `README.md`), including 13 search-alias folders referencing `aliasOf` and `excluded` stubs listed in `docs/EXCLUDED.md`.
- `src-tauri/src/commands/` — Rust Tauri command modules (`images.rs`, `pdf.rs`, `files.rs`, `security.rs`, `media.rs`).

## Rust / TypeScript Boundaries & Local Engines

| Workload                                               | Desktop (Tauri) Execution                                                                                                                                              | Browser Fallback (Web/E2E)                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Images, exact sizing & target-KB compression           | Rust `image` crate (`process_image`, `compress_image_to_size`, `set_image_dpi`, `extract_gif_frames`, `create_gif_from_images`) + JFIF `APP0` / PNG `pHYs` DPI writers | HTML5 Canvas API + JS binary DPI / GIF89a LZW encoders                              |
| Vector SVG & AVIF rendering                            | Rust `resvg` (`render_svg_to_image`) & bundled `ffmpeg` (`convert_avif_image`)                                                                                         | Canvas SVG/AVIF rasterization                                                       |
| Offline background segmentation                        | Locally bundled `onnxruntime-web` WASM (`public/ort/`) + Apache-2.0 `u2netp.onnx` (`public/models/u2netp.onnx`, ~4.4 MB impact on app size)                            | Same same-origin local WASM inference (zero CDN)                                    |
| Apple HEIC / HEIF conversion                           | Native macOS `sips` via Rust (`convert_heic_to_image`)                                                                                                                 | Locally bundled `libheif-js` WASM (`public/heif/`)                                  |
| Offline OCR & PII redaction detection                  | Locally bundled `tesseract.js` WebAssembly + `public/ocr/eng.traineddata.gz`                                                                                           | Same local same-origin WASM worker (zero CDN)                                       |
| Video, audio edits, probes & visualizations            | Bundled static `ffmpeg` sidecar (`media_process`, `media_probe`, progress events & cancel)                                                                             | Header parser, ZIP frame pack, GIF89a LZW, SVG waveforms & 16-bit PCM WAV synthesis |
| Local voice, webcam & screen recording                 | Explicit user-triggered `MediaDevices` / `MediaRecorder` with macOS camera/mic usage keys                                                                              | Same local `MediaRecorder` API with honest permission/support messages              |
| PDF merge, split, compress, impose, annotate & inspect | `pdf-lib`, `lopdf` (`inspect_pdf_structure`, `extract_pdf_attachments`), `pdfjs-dist` worker                                                                           | Same local WASM/worker & JS engines                                                 |
| PDF encryption, unlock, permissions & password change  | Bundled Apache-2.0 `qpdf` v12.4.3 sidecar + `libqpdf.30.dylib` (`qpdf_security`, zero guessing/cracking)                                                               | Explicit desktop-required guard                                                     |
| Word (`.docx`) & PowerPoint (`.pptx`) to PDF           | Offline OpenXML archive parsing (`fflate` + `pdf-lib` layout for paragraphs, headings, lists, images & slide outlines)                                                 | Same offline JS OpenXML layout                                                      |
| Hashing, EXIF strip & ZIP archives                     | Rust `sha2`, `img-parts` / `image`, and `zip` crate (`files.rs`, `security.rs`)                                                                                        | WebCrypto (`SubtleCrypto`) + `fflate`                                               |
| QR/Barcodes, PDF docs, File Crypto & SFNT Fonts      | WebCrypto AES-256-GCM + local `pdf-lib` PDFs + bundled `qrcode`/`jsqr`                                                                                                 | Pure-TS `fflate` PNG QR decode, Code39/EAN-13/UPC-A SVGs, binary SFNT/EXIF readers  |
| File naming & "Show in Finder"                         | Rust `pick_non_overwriting_path`, `write_file_unique_bytes`, `reveal_in_finder` (`open -R`)                                                                            | Browser download with non-overwriting suffix                                        |

## Adding Extra Offline OCR Languages

English (`eng.traineddata.gz`) and the `tesseract.js` WASM core/worker files are staged locally into `public/ocr/` at build time by `scripts/prepare-assets.mjs`. To bundle another language locally without network access:

1. Install the corresponding package at build time (e.g. `pnpm add -D @tesseract.js-data/spa` or copy `<lang>.traineddata.gz` into `public/ocr/`).
2. Add the filename copy entry into `scripts/prepare-assets.mjs` and rebuild (`pnpm prepare:assets`).
3. Benchshelf remains 100% offline: `ocrEngine.ts` reads strictly from same-origin `/ocr/` assets (`cacheMethod: "none"`, `gzip: true`).

## Bundled Sidecars (`ffmpeg` and `qpdf`)

`tauri.conf.json` declares `"externalBin": ["binaries/ffmpeg", "binaries/qpdf"]` and bundles `resources/lib/libqpdf.30.dylib` (created as a fat macOS `arm64`/`x86_64` dylib by `scripts/fetch-qpdf.mjs`). During build, Tauri embeds `ffmpeg` and `qpdf` directly inside `Benchshelf.app/Contents/MacOS/` with `@loader_path/../Resources/lib` rpath resolution. At runtime, Rust commands execute them directly via `std::process::Command` on blocking worker threads with zero shell capabilities exposed to the webview.
