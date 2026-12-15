# <img src="public/brand/logo-light.svg" alt="Benchshelf logo" width="32" align="center" /> Benchshelf

A calm, simple desktop app for everyday file, photo, official-form, PDF, video, data, and developer tasks — built with Tauri v2, Rust, React, and TypeScript.

> **Everything works on this computer. Your files are never uploaded.** No accounts, no analytics, no network calls — turn off Wi-Fi and every tool keeps working.

![Benchshelf home screen in light mode](docs/screenshots/home-light.png)

## Why Benchshelf?

- **100% private & offline**: Every operation runs locally on your Mac using Rust and locally bundled engines (including offline OCR and HEIC decoding). Nothing ever leaves your computer. See [docs/PRIVACY.md](docs/PRIVACY.md).
- **Calm, obvious interface**: Drop any file on the home screen to see matching tools, pin up to 20 favourites, or press `⌘K` to search using everyday words and typos.
- **Plain-language guides inside every tool**: Collapsible step-by-step instructions plus **"Try an example"** buttons on text/data/developer tools.
- **60 ready tools in v0.2.0** (plus 13 search aliases & 495 upcoming stubs previewable with `?showPlanned=1`):
  - **Photos & Official Forms (20)**: Resize to exact size (`px`/`mm`/`cm`/`in` + DPI), Compress to target size (`KB`/`MB`), Set DPI, Passport / ID photo maker, Signature resizer, Photo sheet maker (`4×6` / `A4`), Document scan cleanup, HEIC to JPG, Offline Image to Text (OCR), Compress, Resize, Convert, Crop, Rotate, JPG ⇄ PNG, WebP to JPG, Image to Base64, Favicon Generator, PDF to Images.
  - **PDF (7)**: Merge, Split, Compress, Compress PDF to target size, Rotate, Images to PDF (A4/Letter + margins + target KB limit), PDF to Text.
  - **Video & Audio (4)**: Compress video, Convert video, Trim video, Extract audio (via bundled `ffmpeg`).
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

Download the latest macOS installer (`.dmg`) from [GitHub Releases](https://github.com/RayAashish/benchshelf/releases/tag/v0.2.0):

- **Apple Silicon (M1 / M2 / M3 / M4)**: `Benchshelf_0.2.0_aarch64.dmg`
- **Intel Mac (x86_64)**: `Benchshelf_0.2.0_x64.dmg`

Updates are manual downloads from GitHub Releases; Benchshelf never checks the network on its own.

### Opening an unsigned build on macOS

If a release is built without Apple notarization secrets, macOS Gatekeeper may show *"Benchshelf cannot be opened because the developer cannot be verified."* To open it:

1. Drag **Benchshelf.app** into **Applications**.
2. **Right-click** (or Control-click) **Benchshelf.app** and choose **Open**.
3. Click **Open** in the confirmation dialog. (You only need to do this once.)

## Quick Start (Development)

Requirements: Node.js 22+, `pnpm`, and Rust (`cargo` / `rustc`).

```bash
pnpm install
pnpm prepare:assets
pnpm fetch:ffmpeg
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
