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
- `src/core/ui/` — Shared primitives (`TopBar` with `"On your computer"` chip, `DropZone`, `FileCard`, `MultiFileList`, `SegmentedChoice`, `PrimaryButton`, `ResultBar` with `"Show in Finder"`, `BeforeAfterPreview`, `MediaProcessView`, `MediaInspectorView`, `AudioSynthView`, `MediaRecorderView`, `TextTransformView`, `ReferenceToolView`, `DesignWorkbenchView`, `FilesToolView`, `CareerToolView`, `BusinessToolView`, `SocialToolView`, `UtilitiesToolView`, `UtilitiesInteractiveView`, `ExtraInteractiveView`, `ExtraToolsView`, `PinButton`, `CommandPalette`, `MoreOptions`, `ToolLayout` with collapsible `"How to use this tool"` guide).
- `src/core/engines/` — Reusable engines (`imageEngine`, `imageEffectsEngine`, `gifEngine`, `bgRemoveEngine`, `mockupEngine`, `formImageEngine`, `passportPresets`, `ocrEngine`, `pdfEngine`, `pdfAdvancedEngine`, `pdfFormEngine`, `documentToPdfEngine`, `mediaEngine`, `mediaInspectEngine`, `audioSynthEngine`, `recorderEngine`, `dataToolsEngine`, `textToolsEngine`, `devCodecsEngine`, `devWebSqlEngine`, `designEngine`, `fileToolsEngine`, `securityToolsEngine`, `careerEngine`, `businessEngine`, `socialEngine`, `utilitiesMathEngine`, `financeEngine`, `dateTimeEngine`, `barcodeQrEngine`, `utilitiesInteractiveEngine`, `extraToolsEngine`, `zipEngine`, `securityEngine`, `documentPdfEngine`, `calculatorEngine`, `dataConvert`, `codecs`, `textLines`, `caseConvert`, `diffEngine`, `timestamp`, `colorEngine`).
- `src/tools/<category>/<slug>/` — Self-contained tool modules (`index.tsx`, `<slug>.test.ts`, `README.md`), covering all `555` primary tools, `24` Wave F `tier: "extra"` tools (`docs/ADDITIONS.md`), `13` search-alias folders referencing `aliasOf`, and `excluded` stubs listed in `docs/EXCLUDED.md`.
- `src-tauri/src/commands/` — Rust Tauri command modules (`images.rs`, `pdf.rs`, `files.rs`, `security.rs`, `media.rs`).

## Rust / TypeScript Boundaries & Local Engines

| Workload                                               | Desktop (Tauri) Execution                                                                                                                                              | Browser Fallback (Web/E2E)                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Images, exact sizing & target-KB compression           | Rust `image` crate (`process_image`, `compress_image_to_size`, `set_image_dpi`, `extract_gif_frames`, `create_gif_from_images`) + JFIF `APP0` / PNG `pHYs` DPI writers | HTML5 Canvas API + JS binary DPI / GIF89a LZW encoders                              |
| Vector SVG & AVIF rendering                            | Rust `resvg` (`render_svg_to_image`) & bundled `ffmpeg` (`convert_avif_image`)                                                                                         | Canvas SVG/AVIF rasterization                                                       |
| Offline background segmentation                        | Locally bundled `onnxruntime-web` WASM (`public/ort/`) + Apache-2.0 `u2netp.onnx` (`public/models/u2netp.onnx`, ~4.4 MB impact on app size)                            | Same same-origin local WASM inference (zero CDN)                                    |
| Apple HEIC / HEIF conversion                           | Native macOS `sips` via Rust (`convert_heic_to_image`); automatic fallback to bundled `libheif-js` WASM on Windows & Linux                                             | Locally bundled `libheif-js` WASM (`public/heif/`)                                  |
| Offline OCR & PII redaction detection                  | Locally bundled `tesseract.js` WebAssembly + `public/ocr/eng.traineddata.gz`                                                                                           | Same local same-origin WASM worker (zero CDN)                                       |
| Video, audio edits, probes & metadata tags               | Bundled static `ffmpeg` sidecar (`media_process`, `media_probe`, `media_edit_metadata`, progress events & cancel)                                                      | Header parser, ZIP frame pack, GIF89a LZW, SVG waveforms & 16-bit PCM WAV synthesis |
| Local voice, webcam & screen recording                 | Explicit user-triggered `MediaDevices` / `MediaRecorder` with macOS camera/mic usage keys                                                                              | Same local `MediaRecorder` API with honest permission/support messages              |
| PDF merge, split, compress, impose, annotate & inspect | `pdf-lib`, `lopdf` (`inspect_pdf_structure`, `extract_pdf_attachments`), `pdfjs-dist` worker                                                                           | Same local WASM/worker & JS engines                                                 |
| PDF encryption, unlock, permissions & password change  | Bundled Apache-2.0 `qpdf` v12.4.3 sidecar (`libqpdf.30.dylib` on macOS, `qpdf30.dll` + MSVC DLLs on Windows, `qpdf-lib/*.so` via `LD_LIBRARY_PATH` on Linux; zero cracking) | Explicit desktop-required guard                                                     |
| Word (`.docx`) & PowerPoint (`.pptx`) to PDF           | Offline OpenXML archive parsing (`fflate` + `pdf-lib` layout for paragraphs, headings, lists, images & slide outlines)                                                 | Same offline JS OpenXML layout                                                      |
| Hashing, EXIF strip & ZIP archives                     | Rust `sha2`, `img-parts` / `image`, and `zip` crate (`files.rs`, `security.rs`)                                                                                        | WebCrypto (`SubtleCrypto`) + `fflate`                                               |
| QR/Barcodes, PDF docs, File Crypto & SFNT Fonts      | WebCrypto AES-256-GCM + local `pdf-lib` PDFs + bundled `qrcode`/`jsqr`                                                                                                 | Pure-TS `fflate` PNG QR decode, Code39/EAN-13/UPC-A SVGs, binary SFNT/EXIF readers  |
| File naming & reveal in file manager                   | Rust `pick_non_overwriting_path`, `write_file_unique_bytes`, `reveal_in_finder` (`open -R` / `explorer.exe /select` / `xdg-open`)                                      | Browser download with non-overwriting suffix                                        |

## Adding Extra Offline OCR Languages

English (`eng.traineddata.gz`) and the `tesseract.js` WASM core/worker files are staged locally into `public/ocr/` at build time by `scripts/prepare-assets.mjs`. To bundle another language locally without network access:

1. Install the corresponding package at build time (e.g. `pnpm add -D @tesseract.js-data/spa` or copy `<lang>.traineddata.gz` into `public/ocr/`).
2. Add the filename copy entry into `scripts/prepare-assets.mjs` and rebuild (`pnpm prepare:assets`).
3. Benchshelf remains 100% offline: `ocrEngine.ts` reads strictly from same-origin `/ocr/` assets (`cacheMethod: "none"`, `gzip: true`).

## Bundled Sidecars (`ffmpeg` and `qpdf`)

`tauri.conf.json` declares `"externalBin": ["binaries/ffmpeg", "binaries/qpdf"]`, while platform overrides (`tauri.macos.conf.json`, `tauri.windows.conf.json`, `tauri.linux.conf.json`) supply OS-specific targets and `qpdf` runtime libraries:
- **macOS**: Universal fat `resources/lib/libqpdf.30.dylib` bundled into `Contents/Resources/lib/` with `@loader_path/../Resources/lib` rpath.
- **Windows (x64)**: `qpdf30.dll` and MSVC runtime DLLs bundled from `resources/qpdf-win-dll/` directly alongside `benchshelf.exe` and `qpdf.exe` (and copied beside `binaries/qpdf-*.exe` for `cargo test`).
- **Linux (x64)**: Dereferenced `libqpdf.so.30` and companion shared libraries bundled from `resources/qpdf-linux-lib/` into `qpdf-lib/` and supplied via `LD_LIBRARY_PATH` resolved from `resource_dir()`.

At runtime, Rust commands execute `ffmpeg` and `qpdf` directly via `std::process::Command` (with `CREATE_NO_WINDOW` on Windows) on blocking worker threads with zero shell capabilities exposed to the webview.
