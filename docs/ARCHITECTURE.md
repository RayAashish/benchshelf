# Architecture

Toolbox is a Tauri v2 desktop application combining a calm React + TypeScript frontend with a Rust backend for heavy file processing.

## Directory Layout

```text
src/
  app/                  Shell, hash router, home screen, category pages, search, drop-zone routing
  core/
    constants.ts        Home cards, category metadata, privacy copy
    registry.ts         Auto-discovers tools via Vite `import.meta.glob`
    theme.ts            System / Light / Dark token state and persistence
    types.ts            The `Tool` contract
    engines/            Shared local processing logic (image, pdf, zip, media, text, data, security, color, calculators)
    runtime/            Environment detection, file abstractions, opener, file transfer context
    ui/                 Shared accessible components (TopBar, DropZone, FileCard, SegmentedChoice, PrimaryButton, ResultBar, MoreOptions)
  styles/
    tokens.css          Single stylesheet defining light & dark CSS variables + bundled Inter font
  tools/
    _template/          Starter template copied by `pnpm new-tool`
    <category>/<slug>/  One self-contained folder per tool (`index.tsx`, `<slug>.test.ts`, `README.md`)
src-tauri/
  src/
    lib.rs              Tauri builder + registered commands
    commands/
      images.rs         Image resize, compress, convert, crop, rotate (`image` crate) + favicon pack
      files.rs          File read/write/metadata + ZIP create/inspect/extract (`zip` crate)
      security.rs       Streaming SHA-256 (`sha2`) + lossless EXIF/XMP/IPTC removal (`img-parts`)
      media.rs          Video/audio commands delegating to the bundled `ffmpeg` sidecar
  binaries/             Static `ffmpeg-<target-triple>` sidecar location (`pnpm fetch:ffmpeg`)
```

## The `Tool` Contract & Auto-Discovery

Every tool folder exports a `tool: Tool` object from `src/tools/<category>/<slug>/index.tsx`:

```ts
export interface Tool {
  id: string;              // matches folder slug
  name: string;
  category: Category;      // matches parent category folder
  description: string;     // one plain-language sentence
  status: "ready" | "planned";
  accepts?: string[];      // drives "drop a file here" routing
  keywords: string[];      // drives search
  component: React.ComponentType;
}
```

`src/core/registry.ts` discovers every `../tools/*/*/index.tsx` module eagerly via Vite's `import.meta.glob`. Tools with `status: "planned"` are registered for contract checks and hidden from the UI, category counts, and search unless `?showPlanned=1` is present in the URL. Adding a tool never requires editing files outside its folder.

## Rust vs. TypeScript Boundaries

- **Rust backend (`src-tauri/src/commands/`)**:
  - Image decoding/encoding (`image` crate), EXIF/metadata stripping (`img-parts`), SHA-256 file hashing (`sha2`), ZIP creation/extraction (`zip` crate), and audio/video transcoding (`ffmpeg` sidecar).
- **TypeScript frontend (`src/core/engines/`)**:
  - Lightweight text, data, color, unit, financial, regex, JWT, UUID, and QR operations run directly in pure TypeScript.
  - PDF merging, splitting, rotation, compression, image-to-PDF, PDF-to-images, and PDF-to-text use `pdf-lib` and `pdfjs-dist` with its locally bundled worker (`pdf.worker.min.mjs`).
- **Runtime adapter (`isTauri()`)**:
  - Inside the Tauri desktop app, heavy file commands invoke Rust directly.
  - When running in standalone browser mode (such as Vite dev/preview or Playwright E2E), engines fall back to local browser primitives (Canvas, WebCrypto, `fflate`) so every UI flow can be exercised without network access.

## The `ffmpeg` Sidecar

`tauri.conf.json` declares `"externalBin": ["binaries/ffmpeg"]`. During build, Tauri embeds `src-tauri/binaries/ffmpeg-<target-triple>` directly inside `Toolbox.app/Contents/MacOS/ffmpeg`. At runtime, `commands::media::resolve_ffmpeg_binary()` locates the sibling binary next to `std::env::current_exe()` and executes it via `std::process::Command` on a blocking worker thread, exposing zero shell capabilities to the webview.
