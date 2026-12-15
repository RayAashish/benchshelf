# <img src="public/brand/logo-light.svg" alt="Benchshelf logo" width="32" align="center" /> Benchshelf

A calm, simple desktop app for everyday file, photo, official-form, PDF, video, data, and developer tasks — built with Tauri v2, Rust, React, and TypeScript.

> **Everything works on this computer. Your files are never uploaded.** No accounts, no analytics, no network calls — turn off Wi-Fi and every tool keeps working.

![Benchshelf home screen in light mode](docs/screenshots/home-light.png)

## Why Benchshelf?

- **100% private & offline**: Every operation runs locally on your Mac using Rust and locally bundled engines (including offline OCR and HEIC decoding). Nothing ever leaves your computer. See [docs/PRIVACY.md](docs/PRIVACY.md).
- **Calm, obvious interface**: Drop any file on the home screen to see matching tools, pin up to 20 favourites, or press `⌘K` to search using everyday words and typos.
- **Plain-language guides inside every tool**: Collapsible step-by-step instructions plus **"Try an example"** buttons on text/data/developer tools.
- **230 ready tools in v0.4.0** (100% of `images`, `pdf`, and `media` completed, plus 13 search aliases & 325 upcoming stubs previewable with `?showPlanned=1`):
  - **Photos & Official Forms (105 ready)**: All 25+ pixel/colour filters (`blur`, `sharpen`, `grayscale`, `sepia`, `invert`, `posterize`, `solarize`, `threshold`, `edge`, `emboss`, `grain`, `gamma`, `hue`, `colorize`, `duotone`, `vignette`, `halftone`, `pixelate`, `pixel-art`, `sketch`, chroma key, white knockout, CVD simulation sheets, tone studio), all format converters (`JPG`, `PNG`, `WebP`, `BMP`, `GIF`, `AVIF`, `HEIC`, vector `SVG`, `.ico`, multi-platform app icons), animated GIF maker/extractor, 6 bulk ZIP batch pipelines, geometry/stitch/contact/sprite sheets, colour extractors, offline OCR redaction, local webcam snapshot, and neural segmentation (`remove-background` via bundled `u2netp.onnx`), plus all official-form tools.
  - **PDF (60 ready)**: Full `pdf-inspector` / structure / page dimensions / fonts / colour spaces / attachments / word counter, visual thumbnail drag-and-drop organizer, merge/split/extract/delete/blank-page removal/interleave/N-up/booklet imposition, stamps/Bates numbers/watermarks/metadata scrubber, signature pad + secure rasterized redaction, PDF compare diff, offline viewer/presenter, `text`/`Markdown`/`HTML`/`.docx`/`.pptx` converters, and AES-256 `qpdf` password security (`protect`, `unlock`, `restrict`, `change-password`).
  - **Video & Audio (36 ready)**: Compress/convert/trim/mute/crop/resize/rotate/speed/GIF/contact-sheet/frame/frames-ZIP video tools, audio converter/trimmer/joiner/volume/loudnorm/fade/speed/tempo/pitch-shift/reverse/silence-trimmer/stereo-to-mono, stream inspectors (`media-info`, `audio-inspector`, `video-inspector`), waveform & spectrogram visualizers, offline WAV synths (`binaural-beats`, `dtmf-generator`, `frequency-sweep`), and explicit-click local voice/webcam/screen recorders.
  - **Data (3)**: CSV to JSON, JSON to CSV, YAML ⇄ JSON.
  - **Developer (8)**: JSON Formatter, Base64, URL Encoder/Decoder, UUID Generator, Timestamp Converter, Regex Tester, Diff Checker, JWT Decoder.
  - **Text (5)**: Word Counter, Case Converter, Sort Lines, Remove Duplicate Lines, Markdown Preview.
  - **Design (2)**: Color Converter, Gradient Generator.
  - **Files (2)**: Create ZIP, Extract ZIP.
  - **Security (3)**: Password Generator, File SHA-256, EXIF Remover.
  - **Utilities, Business & Career (6)**: QR Code Generator, Unit Converter, Percentage Calculator, EMI Calculator, Invoice Generator, Résumé Layout.

<details>
<summary>More screenshots (Dark mode & Tool screen)</summary>

![Benchshelf home screen in dark mode](docs/screenshots/home-dark.png)
![Benchshelf Compress image tool with completion bar](docs/screenshots/tool-compress.png)

</details>

## Download

Download the latest macOS installer (`.dmg`) from [GitHub Releases](https://github.com/RayAashish/benchshelf/releases/tag/v0.4.0):

- **Apple Silicon (M1 / M2 / M3 / M4)**: `Benchshelf_0.4.0_aarch64.dmg`
- **Intel Mac (x86_64)**: `Benchshelf_0.4.0_x64.dmg`

Updates are manual downloads from GitHub Releases; Benchshelf never checks the network on its own.

### Opening an unsigned build on macOS

If a release is built without Apple notarization secrets, macOS Gatekeeper may show _"Benchshelf cannot be opened because the developer cannot be verified."_ To open it:

1. Drag **Benchshelf.app** into **Applications**.
2. **Right-click** (or Control-click) **Benchshelf.app** and choose **Open**.
3. Click **Open** in the confirmation dialog. (You only need to do this once.)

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
- [Excluded Tools](docs/EXCLUDED.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE)
