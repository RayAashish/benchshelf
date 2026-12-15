# Progress Log

## Round 1 (`v0.1.0` Baseline)

- **Phases 1–6**: Built initial Tauri v2 + Rust + React shell, design tokens, 559 scaffolded tool folders, 50 `v1` tools, CI/CD, and released `v0.1.0`.

## Round 2 — Wave A (`v0.2.0`, Complete)

- **Rebrand & Icons**: Renamed to **Benchshelf** (`app.benchshelf.desktop`, conflict research in `docs/BRANDING.md`), renamed GitHub repo to `https://github.com/RayAashish/benchshelf`, created geometric SVG mark (light/dark/monochrome/menubar) and full macOS `.icns` icon set.
- **100% Local Visibility & Navigation**: Added permanent `"On your computer"` header chip + popover + `#/privacy` Privacy page (`docs/PRIVACY.md`), tool-screen footer line, Settings → Your data + `"Clear all local data"`, About page + private-file-safe Report a problem link, Help & searchable guides page, and 3-screen skippable Welcome tour.
- **Pinning & State (`tauri-plugin-store`)**: Added max-20 ordered pins (with 21st pin notice + accessible move up/down + drag reorder + stale-ID cleanup), max-8 recents, text size setting, default save folder / ask-before-saving / `"Show in Finder"`, and non-overwriting file names.
- **Search & Per-Tool Guides**: Built MiniSearch + 160+-entry synonym/typo/word-order engine (`⌘K` Command Palette + highlight ranges), mandatory `guide` on all ready tools, `"Try an example"` buttons, `<BeforeAfterPreview />` on image tools, 13 `aliasOf` entries, and excluded `developer/http-client` in `docs/EXCLUDED.md`.
- **Official-Form Tools (10 new + extended `images-to-pdf`, total `60` ready tools)**: Implemented `image-resize-exact`, `image-compress-to-size`, `set-dpi`, `passport-photo-maker` (with `docs/PRESETS.md`), `signature-resizer`, `photo-sheet-print`, `pdf-compress-to-size`, `document-scan-cleanup`, `heic-to-jpg`, and offline `ocr-image-to-text` (`eng` bundled under `public/ocr/`).
- **Verification**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test:privacy`, `pnpm test:coverage` (`581` files / `679` tests / `80%` overall), `cargo test` (`16/16`), `pnpm test:e2e` (`6/6`, 0 Axe violations, offline), and macOS `(deny network*)` smoke test on `Benchshelf.app` (`80.07 MiB`) / `Benchshelf_0.2.0_aarch64.dmg` (`42.08 MiB`).

## Round 2 — Wave B (`v0.3.0`, Complete)

- **Images (`105` ready tools, `0` remaining primary planned)**: Implemented all remaining `images` tools across shared engines (`imageEffectsEngine.ts`, `gifEngine.ts`, `mockupEngine.ts`, `bgRemoveEngine.ts`, `ocrEngine.ts`, `formImageEngine.ts`, `BatchImageView.tsx`, `ImageFilterView.tsx`), including pixel filters, color blindness simulation, format converters (JPG/PNG/WebP/BMP/GIF/AVIF/SVG/ICO), animated GIF tools, batch image processing, collage/stitching/contact/sprite sheets, EXIF inspection/removal, mockups, watermarks, procedural patterns/gradients, bundled offline `u2netp.onnx` background removal, OCR redaction, signature extraction, and explicit-click webcam capture.
- **PDF (`60` ready tools, `0` remaining primary planned)**: Implemented all remaining `pdf` tools across `pdfEngine.ts`, `pdfAdvancedEngine.ts`, `documentToPdfEngine.ts`, `PdfInspectView.tsx`, `PdfTransformView.tsx`, Rust `lopdf` inspection, and bundled `qpdf` sidecar + `libqpdf.30.dylib` (page geometry/inspector/word count, split/reorder/interleave/booklet/n-up/crop/margins, stamps/watermarks/signatures/redaction/annotation, JPEG/PNG/WebP/HTML export, Text/Markdown/HTML/DOCX/PPTX conversion, and user-password-only `qpdf` protect/unlock/restrict/change-password).
- **Performance & Release Polish**: Added `WeakMap` + cached MiniSearch index in `searchEngine.ts` plus Damerau-Levenshtein transposition distance and Wave B search synonyms; total **`198` ready tools** (`v0.3.0`).
- **Verification**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test:privacy`, `pnpm test:coverage` (`582` files / `848` tests / `80.89%` overall / `96.99%` `core/`), `cargo fmt`, `cargo clippy`, `cargo test --release` (`19/19`), `pnpm test:e2e` (`7/7`, offline, 0 Axe violations), and macOS `(deny network*)` smoke test on `Benchshelf.app` (`112.66 MiB`) / `Benchshelf_0.3.0_aarch64.dmg` (`61.31 MiB`).

## Round 2 — Wave C (`v0.4.0`, Complete)

- **Media (`36` ready tools, `0` remaining primary planned)**: Implemented all `32` remaining `media` tools via expanded Rust `ffmpeg` worker (`media_process`, `media_probe`, `media_cancel`, `-progress` events, `resolve_unique_output_path`) and shared TypeScript engines/UIs (`mediaEngine.ts`, `mediaInspectEngine.ts`, `audioSynthEngine.ts`, `recorderEngine.ts`, `MediaProcessView.tsx`, `MediaInspectorView.tsx`, `AudioSynthView.tsx`, `MediaRecorderView.tsx`): audio format converter, trim, multi-file joiner, volume, loudnorm, fade, speed, tempo, pitch shift, reverse, silence removal, stereo-to-mono, video mute/crop/resize/rotate/speed/frame/frames-ZIP/thumbnails/GIF, stream inspectors, waveforms/spectrograms, PCM-16 WAV synths (`binaural-beats`, `dtmf-generator`, `frequency-sweep`), and explicit-click `voice-recorder`, `webcam-recorder`, `screen-recorder`. Total **`230` ready tools** (`v0.4.0`).
- **Verification**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test:privacy`, `pnpm test:coverage` (`582` files / `876` tests / `82.51%` overall / `82.51%` `core/`), `cargo fmt`, `cargo clippy`, `cargo test --release` (`19/19`), `pnpm test:e2e` (`8/8`, offline, 0 Axe violations), and macOS `(deny network*)` smoke test on `Benchshelf.app` (`112.97 MiB`) / `Benchshelf_0.4.0_aarch64.dmg` (`61.42 MiB`).

## Round 2 — Wave D (`v0.5.0`, Complete)

- **Data, Developer & Text (`174` new primary ready tools, `0` remaining primary planned)**: Implemented all remaining `35 data`, `94 developer`, and `45 text` tools (`developer/http-client` stays excluded in `docs/EXCLUDED.md`), reaching **`404` ready tools** (`100%` of `images`, `pdf`, `media`, `data`, `developer`, and `text`). Shared pure-TypeScript & WebCrypto engines added in `dataToolsEngine.ts`, `textToolsEngine.ts`, `devCodecsEngine.ts`, `devWebSqlEngine.ts`, `securityEngine.ts` (PBKDF2-SHA256 + AES-256-GCM encryption), `TextTransformView.tsx`, and `ReferenceToolView.tsx` (CSP-safe JS expression runner, RFC 6238 TOTP, offline keypair PEM/SSH generators, CIDR/IPv6 calculators, Cron/SemVer, CSV/JSON/SQL/Markdown/Unicode tools).
- **Verification**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test:privacy`, `pnpm test:coverage` (`582` files / `878` tests / `84.81%` overall / `96.99%` `core` / `81.59%` `core/engines`), `cargo fmt`, `cargo clippy`, `cargo test --release` (`19/19`), `pnpm test:e2e` (`9/9`, offline, `0` Axe violations), and macOS `(deny network*)` smoke test on `Benchshelf.app` (`113.01 MiB`) / `Benchshelf_0.5.0_aarch64.dmg` (`61.46 MiB`, `VALID` CRC32 `$BF9AB8EB`).

## Next Up

- **Wave E (`v0.6.0`)**: Remaining `design`, `files`, `security`, `utilities`, `business`, `social`, and `career` tools (`151` planned primary tools).
- **Wave F (`v0.7.0`)**: Up to 30 `tier: "extra"` offline tools (`docs/ADDITIONS.md`) and final verification.
