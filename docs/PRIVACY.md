# Privacy Promise & Enforcement

Benchshelf is built on one non-negotiable rule: **everything runs locally on your computer**. Your files, photos, PDFs, videos, tokens, and text never leave your machine.

## What Benchshelf Does NOT Have

- **No servers or cloud APIs**: There is no backend service to upload files to.
- **No telemetry, analytics, or crash reporting**: No Sentry, PostHog, Google Analytics, or usage pings.
- **No auto-updater network pings**: Benchshelf never phones home to check for updates. Updates are manual downloads from GitHub Releases.
- **No remote fonts, CDNs, or remote images**: The Inter font (`@fontsource/inter`), PDF.js worker (`pdfjs-dist`), offline OCR (`tesseract.js` + `eng.traineddata.gz` in `public/ocr/`), neural background removal (`onnxruntime-web` + `u2netp.onnx`), QR generation/scanning (`qrcode` / `jsqr`), and HEIC WebAssembly (`libheif-js` in `public/heif/`) are bundled directly inside the application.

## What Is Stored Locally

Benchshelf uses `tauri-plugin-store` (`benchshelf-settings.json` in your app data folder) **only** for:
- Pinned tool IDs (up to 20)
- Recently used tool IDs (up to 8)
- Display and saving preferences (theme, text size, default output folder, ask-before-saving, welcome tour flag, collapsed guide IDs)

File contents, file paths, and user text inputs are **never** persisted to disk or sent anywhere. Users can wipe all stored preferences cleanly in **Settings → Your data → Clear all local data**.

## How This Is Enforced Technically

1. **Strict Tauri Content Security Policy (`src-tauri/tauri.conf.json`)**:
   ```
   default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data: asset: http://asset.localhost; media-src 'self' blob: data: asset: http://asset.localhost; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; form-action 'self'
   ```
   All remote origins are forbidden by WebKit at the browser-engine level. `'wasm-unsafe-eval'` allows WebAssembly modules (offline OCR and HEIC decoding) while `'unsafe-eval'` for JavaScript remains strictly prohibited.

2. **Minimal Tauri Capabilities (`src-tauri/capabilities/default.json`)**:
   - Grants `core:default`, `dialog:allow-open`, `dialog:allow-save`, and `store:default`.
   - Grants `opener:allow-open-url` scoped **strictly** to `https://buymeacoffee.com/*` and `https://github.com/RayAashish/benchshelf/issues*`.
   - Grants **no** `http` plugin, **no** `updater` plugin, and **no** webview `shell` execution permissions.

3. **Bundled Sidecars (`ffmpeg` & `qpdf`)**:
   Media tools and `pdf-protect`/`pdf-unlock`/`pdf-restrict`/`pdf-change-password` invoke static `ffmpeg` and Apache-2.0 `qpdf` + `libqpdf.30.dylib` binaries bundled inside the app package directly from Rust (`std::process::Command`), never downloading binaries at runtime.

4. **Explicit Outbound Links Only**:
   The only outbound links are user-triggered opens in your default browser: **Buy me a coffee** (`https://buymeacoffee.com/benchshelf`) and **Report a problem** (`https://github.com/RayAashish/benchshelf/issues/new`, whose template warns users never to attach private files).

5. **Automated Privacy Tests (Run in CI on Every Push)**:
   - `scripts/check-privacy.mjs` and `tests/privacy.test.ts` fail the build if any source file uses `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or `navigator.sendBeacon`, adds telemetry/HTTP packages, adds `'unsafe-eval'`, or loosens capabilities.
   - `tests/privacy-surface.test.tsx` verifies the always-visible `"On your computer"` header chip, popover, Privacy page route, and `"Your file stays on this computer."` footer line are never accidentally removed.
   - `e2e/toolbox.spec.ts` runs every Playwright test (including offline OCR) with a route interceptor blocking all non-localhost URLs and asserts zero outbound requests occurred.
