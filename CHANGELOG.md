# Changelog

All notable changes to Toolbox are documented in this file.
This project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-15

### Added
- **Desktop shell & design system**: Tauri v2 + Rust + React + TypeScript + Vite + Tailwind CSS app with locally bundled Inter font, Light / Dark / System themes meeting WCAG AA (4.5:1+), `⌘K` / `Ctrl+K` search, and drag-and-drop file routing.
- **Privacy enforcement**: strict `'self'` Tauri CSP, minimal capabilities without HTTP or arbitrary shell permissions, and automated static + offline E2E privacy verification.
- **50 v1 tools** across 12 categories:
  - **Images (11)**: Compress image, Resize image, Convert image, Crop image, Rotate image, JPG to PNG, PNG to JPG, WebP to JPG, Image to Base64, Favicon Generator, PDF to Images.
  - **PDF (6)**: Merge PDF, Split PDF, Compress PDF, Rotate PDF, Images to PDF, PDF to Text.
  - **Media (4)**: Compress video, Convert video, Trim video, Extract audio (powered by bundled `ffmpeg` sidecar).
  - **Data (3)**: CSV to JSON, JSON to CSV, YAML ⇄ JSON.
  - **Developer (8)**: JSON Formatter, Base64 Encoder / Decoder, URL Encoder / Decoder, UUID Generator, Timestamp Converter, Regex Tester, Diff Checker, JWT Decoder.
  - **Text (5)**: Word Counter, Case Converter, Sort Lines, Remove Duplicate Lines, Markdown Preview.
  - **Design (2)**: Color Converter, Gradient Generator.
  - **Files (2)**: Create ZIP, Extract ZIP.
  - **Security (3)**: Password Generator, File SHA-256, EXIF Remover.
  - **Utilities (4)**: QR Code Generator, Unit Converter, Percentage Calculator, EMI Calculator.
  - **Business (1)**: Invoice Generator.
  - **Career (1)**: Résumé Layout.
- **509 planned tool stubs** scaffolded from `tools-manifest.json` (hidden until implemented; previewable via `?showPlanned=1`).
- **CI/CD & releases**: GitHub Actions CI checks and macOS Apple Silicon + Intel `.dmg` release workflow.
