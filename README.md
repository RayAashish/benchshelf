# Toolbox

A calm, simple desktop app for everyday file, photo, PDF, video, text, data, and developer tasks — built with Tauri v2, Rust, React, and TypeScript.

> **Everything works on your computer. Your files are never uploaded.**

![Toolbox home screen in light mode](docs/screenshots/home-light.png)

## Why Toolbox?

- **100% private & offline**: Every operation runs locally on your machine. There are no servers, no telemetry, no analytics, no remote fonts, and no network auto-updaters. See [docs/PRIVACY.md](docs/PRIVACY.md).
- **Calm, obvious interface**: Drop any file on the home screen to see matching tools, or pick a task from the grid. Every tool follows one clear step-by-step layout.
- **50 ready tools in v0.1.0**:
  - **Photos (11)**: Compress, Resize, Convert, Crop, Rotate, JPG ⇄ PNG, WebP to JPG, Image to Base64, Favicon Generator, PDF to Images
  - **PDF (6)**: Merge, Split, Compress, Rotate, Images to PDF, PDF to Text
  - **Video & Audio (4)**: Compress video, Convert video, Trim video, Extract audio (via bundled `ffmpeg`)
  - **Data (3)**: CSV to JSON, JSON to CSV, YAML ⇄ JSON
  - **Developer (8)**: JSON Formatter, Base64, URL Encoder/Decoder, UUID Generator, Timestamp Converter, Regex Tester, Diff Checker, JWT Decoder
  - **Text (5)**: Word Counter, Case Converter, Sort Lines, Remove Duplicate Lines, Markdown Preview
  - **Design (2)**: Color Converter, Gradient Generator
  - **Files (2)**: Create ZIP, Extract ZIP
  - **Security (3)**: Password Generator, File SHA-256, EXIF Remover
  - **Utilities & Business & Career (6)**: QR Code Generator, Unit Converter, Percentage Calculator, EMI Calculator, Invoice Generator, Résumé Layout

<details>
<summary>More screenshots (Dark mode & Tool screen)</summary>

![Toolbox home screen in dark mode](docs/screenshots/home-dark.png)
![Toolbox Compress image tool with completion bar](docs/screenshots/tool-compress.png)

</details>

## Download

Download the latest macOS installer (`.dmg`) from [GitHub Releases](https://github.com/RayAashish/toolbox/releases/tag/v0.1.0):

- **Apple Silicon (M1 / M2 / M3 / M4)**: `Toolbox_0.1.0_aarch64.dmg`
- **Intel Mac (x86_64)**: `Toolbox_0.1.0_x64.dmg`

Updates are manual downloads from GitHub Releases; Toolbox never checks the network on its own.

### Opening an unsigned build on macOS

If a release is built without Apple notarization secrets, macOS Gatekeeper may show *"Toolbox cannot be opened because the developer cannot be verified."* To open it:

1. Drag **Toolbox.app** into **Applications**.
2. **Right-click** (or Control-click) **Toolbox.app** and choose **Open**.
3. Click **Open** in the confirmation dialog. (You only need to do this once.)

## Quick Start (Development)

Requirements: Node.js 22+, `pnpm`, and Rust (`cargo` / `rustc`).

```bash
pnpm install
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

- [Architecture](docs/ARCHITECTURE.md)
- [Privacy Promise & Enforcement](docs/PRIVACY.md)
- [Adding a Tool](docs/ADDING_A_TOOL.md)
- [Testing & Verification](docs/TESTING.md)
- [Releasing](docs/RELEASING.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE)
