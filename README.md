# <img src="public/brand/logo-light.svg" alt="Benchshelf logo" width="32" align="center" /> Benchshelf

A calm, simple desktop app for everyday file, photo, official-form, PDF, video, data, and developer tasks — built with Tauri v2, Rust, React, and TypeScript.

> **Everything works on this computer. Your files are never uploaded.** No accounts, no analytics, no network calls — turn off Wi-Fi and every tool keeps working.

![Benchshelf home screen in light mode](docs/screenshots/home-light.png)

## Why Benchshelf?

- **100% private & offline**: Every operation runs locally on your computer (macOS, Windows, or Linux) using Rust and locally bundled engines (including offline OCR and HEIC decoding). Nothing ever leaves your computer. See [docs/PRIVACY.md](docs/PRIVACY.md).
- **Calm, obvious interface**: Drop any file on the home screen to see matching tools, pin up to 20 favourites, or press `⌘K` to search using everyday words and typos.
- **Plain-language guides inside every tool**: Collapsible step-by-step instructions plus **"Try an example"** buttons on text/data/developer tools.
- **579 ready tools in v0.8.0** (every single primary offline manifest entry across all 13 categories implemented, **24** Wave F extra tools logged in [docs/ADDITIONS.md](docs/ADDITIONS.md), plus 13 search aliases; `developer/http-client` stays excluded in [docs/EXCLUDED.md](docs/EXCLUDED.md)):
  - **Photos & Official Forms (106 ready)**: All 25+ pixel/colour filters (`blur`, `sharpen`, `grayscale`, `sepia`, `invert`, `posterize`, `solarize`, `threshold`, `edge`, `emboss`, `grain`, `gamma`, `hue`, `colorize`, `duotone`, `vignette`, `halftone`, `pixelate`, `pixel-art`, `sketch`, chroma key, white knockout, CVD simulation sheets, tone studio), all format converters (`JPG`, `PNG`, `WebP`, `BMP`, `GIF`, `AVIF`, `HEIC`, vector `SVG`, `.ico`, multi-platform app icons), animated GIF maker/extractor, 6 bulk ZIP batch pipelines, geometry/stitch/contact/sprite/poster-tiling sheets, colour extractors, offline OCR redaction, local webcam snapshot, and neural segmentation (`remove-background` via bundled `u2netp.onnx`), plus all official-form tools.
  - **PDF (61 ready)**: Full `pdf-inspector` / structure / page dimensions / fonts / colour spaces / attachments / word counter, visual thumbnail drag-and-drop organizer, interactive AcroForm **PDF Form Filler**, merge/split/extract/delete/blank-page removal/interleave/N-up/booklet imposition, stamps/Bates numbers/watermarks/metadata scrubber, signature pad + secure rasterized redaction, PDF compare diff, offline viewer/presenter, `text`/`Markdown`/`HTML`/`.docx`/`.pptx` converters, and AES-256 `qpdf` password security (`protect`, `unlock`, `restrict`, `change-password`).
  - **Video & Audio (37 ready)**: Compress/convert/trim/mute/crop/resize/rotate/speed/GIF/contact-sheet/frame/frames-ZIP video tools, audio converter/trimmer/joiner/volume/loudnorm/fade/speed/tempo/pitch-shift/reverse/silence-trimmer/stereo-to-mono, lossless `ffmpeg` **Media Metadata Editor**, stream inspectors (`media-info`, `audio-inspector`, `video-inspector`), waveform & spectrogram visualizers, offline WAV synths (`binaural-beats`, `dtmf-generator`, `frequency-sweep`), and explicit-click local voice/webcam/screen recorders.
  - **Data (38 ready)**: CSV profiler/cleaner/delimiter/deduper/formatter/merge/split/missing/sort-filter/validator/studio/chart/SQL converter, TSV ⇄ CSV, JSON diff/escape/unescape/flatten/unflatten/minifier/JSONPath/schema/sort-keys/TypeScript interface generator/studio/validator/viewer, mock generators, and statistics/stddev/percentile calculators.
  - **Developer (102 ready, `http-client` excluded in `docs/EXCLUDED.md`)**: Identifier cases (`camel`, `snake`, `kebab`, `pascal`, `constant`, `dot`, `path`, `slug`, `sentence`, `title`), codecs/bases (`ASCII`, `Base32`, `Base64`, `Binary`, `Octal`, `Hex`, hex dump viewer, `Unicode` inspector, `Morse`, `ROT13`, `HTML entities`), WebCrypto `NanoID`/`secret`/`HS256 JWT`/`ECDSA P-256`/`RSA-2048`/`OpenSSH`/`RFC 6238 TOTP`, URL/UTM/GitHub/UA parsers, HTML/CSS/XML/YAML/SQL formatters & minifiers, offline `cURL`/`fetch`/`Axios`/`HTTPie`/`.gitignore`/Conventional Commit builders, regex/SemVer/Cron/chmod utilities, IPv4 CIDR subnet/splitter/range-aggregator & IPv6 expander, CSS `px-rem`/`clamp`/`viewport`/`grid`/`golden-ratio` math, SVG code & OG banner makers, keyboard/system info, searchable cheat sheets, and CSP-safe playgrounds.
  - **Text (53 ready)**: Character/line/sentence/paragraph/word/reading-time counters & analyzers, readability grade scorer, multi-file **Batch Text Extract**, **Clipboard Cleaner**, whitespace cleaners, find-replace, duplicate/phrase analysis, email/URL/phone/number/hashtag/mention extractors, sensitive log redactor, Unicode bold/italic/cursive/bubble/small-caps/strikethrough/upside-down & plain normalizers, Markdown ⇄ HTML, TOC/link extractors, line/word diffs, Lorem Ipsum, and **AES-256-GCM + PBKDF2-SHA256** offline note encryption/decryption (`encrypt-text`, `decrypt-text`).
  - **Design (24 ready)**: CSS Grid layout builder, border-radius/box-shadow/text-shadow/glassmorphism/neumorphism/neo-brutalism/button/blob/noise CSS generators, color converter & gradient builder, WCAG contrast checker, palette harmony/scale generator, type scale, spacing grid, fluid CSS `clamp()`, display DPI/print calculator, offline font pairings, SFNT (`TTF`/`OTF`/`WOFF`/`WOFF2`) Font Inspector, SVG Inspector, SVG Optimizer, and SVG Viewer/PNG exporter.
  - **Files (13 ready)**: AES-256-GCM **Encrypt File** & **Decrypt File**, **Checksum Verifier**, binary **File Splitter / Joiner**, Create/Extract ZIP archives, File Info & magic-byte File Type Detector, binary/text File Compare, exact SHA-256 Duplicate File Finder, Folder Overview, File Size Analyzer, and collision-safe Batch Rename ZIP exporter.
  - **Security (10 ready)**: Local **Secret Scanner** (AWS/GitHub/Stripe/Slack/PEM keys), **SRI Hash Generator**, Password, Diceware Passphrase, PIN, Random Hex & Random Base64 generators, File SHA-256 checksums, binary JPEG/PNG/WebP EXIF Viewer, and lossless EXIF Remover.
  - **Utilities (89 ready)**: Magic-byte **Smart File Converter**, QR, Wi-Fi QR, vCard QR, **Batch CSV → QR ZIP** & offline `jsQR` QR Scanner, EAN-13/UPC-A/Code 39 vector barcodes, 7 focused unit converters, 18 offline financial/loan/SIP/mortgage/salary/vat/energy calculators, offline **Expense Splitter**, **Age & Eligibility**, **Reading Pace**, **GPA**, **Sleep Cycle**, **Recipe Scaler**, **Shoe Size**, & **Flashcard Maker** utilities, 11 date/working-day/duration/timezone/live World Clock tools, BMI/TDEE/running-pace calculators, scientific math parser, fraction/prime/quadratic/factorial/Roman/cheque-words tools, CSPRNG dice/number/name/color/picker randomizers, timers/stopwatch/metronome, and tone/noise WAV generators.
  - **Business (24 ready)**: Printable Letter PDF Invoice, Timesheet Invoice, **Timesheet Overtime Tracker**, **Meeting Agenda & Notes PDF**, Price Quote, Proforma Invoice, Purchase Order, Simple Bill, Receipt, Credit Note, Expense Report, and Packing Slip generators, plus Break-even, Margin, Markup, Profit Margin, Commission, Discount, Revenue, ROAS, Conversion Rate, CPC, CPM, and CTR calculators.
  - **Social (18 ready)**: Instagram Post/Story, LinkedIn Banner/Post, X Header/Post, YouTube Banner/Thumbnail, Profile Picture circular framer, multi-platform ZIP Resizer, Quote Card Maker, caption/hashtag/line-break formatters, thread splitter, social character counters, and offline share-link snippet builders.
  - **Career (4 ready)**: Résumé Layout, Cover Letter Layout (PDF), **Interview STAR Prep Cards**, and offline ATS Job Keyword Matcher.

<details>
<summary>More screenshots (Dark mode & Tool screen)</summary>

![Benchshelf home screen in dark mode](docs/screenshots/home-dark.png)
![Benchshelf Compress image tool with completion bar](docs/screenshots/tool-compress.png)

</details>

## Download

Download the latest installers for **macOS, Windows, and Linux** from [GitHub Releases](https://github.com/RayAashish/benchshelf/releases/tag/v0.8.0):

- **macOS (Apple Silicon — M1 / M2 / M3 / M4)**: `Benchshelf_0.8.0_aarch64.dmg`
- **macOS (Intel — x86_64)**: `Benchshelf_0.8.0_x64.dmg`
- **Windows (x64)**: `Benchshelf_0.8.0_x64_en-US.msi` or `Benchshelf_0.8.0_x64-setup.exe`
- **Linux (x64)**: `Benchshelf_0.8.0_amd64.AppImage` or `Benchshelf_0.8.0_amd64.deb`

Updates are manual downloads from GitHub Releases; Benchshelf never checks the network on its own.

### Opening an unsigned build

- **macOS**: If Gatekeeper warns that the developer cannot be verified, drag **Benchshelf.app** into **Applications**, **right-click** (or Control-click) it, choose **Open**, and click **Open** once.
- **Windows**: If SmartScreen shows *"Windows protected your PC"*, click **More info** → **Run anyway**.
- **Linux (`.AppImage`)**: Mark it executable (`chmod +x Benchshelf_*.AppImage`) and run it (requires FUSE or `--appimage-extract-and-run`), or install the `.deb` package (`sudo dpkg -i Benchshelf_*.deb`).

## Quick Start (Development)

Requirements: Node.js 22+, `pnpm`, and Rust (`cargo` / `rustc`).

```bash
pnpm install
pnpm prepare:assets
pnpm fetch:ffmpeg
pnpm fetch:qpdf
pnpm fetch:models
pnpm tauri:dev
```

Run checks and tests:

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test:privacy
pnpm test
pnpm test:rust
pnpm test:e2e
```

## Documentation

- [Architecture & Adding OCR Languages](docs/ARCHITECTURE.md)
- [Privacy Promise & Enforcement](docs/PRIVACY.md)
- [Adding a Tool](docs/ADDING_A_TOOL.md)
- [Testing & Verification](docs/TESTING.md)
- [Releasing](docs/RELEASING.md)
- [Branding](docs/BRANDING.md)
- [Form & Passport Presets](docs/PRESETS.md)
- [Extra Offline Tools](docs/ADDITIONS.md)
- [Excluded Tools](docs/EXCLUDED.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE)
