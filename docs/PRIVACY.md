# Privacy Promise & Enforcement

Toolbox is built on one non-negotiable rule: **everything runs locally on your computer**. Your files, photos, PDFs, videos, tokens, and text never leave your machine.

## What Toolbox Does NOT Have

- **No servers or cloud APIs**: There is no backend service to upload files to.
- **No telemetry, analytics, or crash reporting**: No Sentry, PostHog, Google Analytics, or usage pings.
- **No auto-updater network pings**: Toolbox never phones home to check for updates. Updates are manual downloads from GitHub Releases.
- **No remote fonts, CDNs, or remote images**: The Inter font (`@fontsource/inter`), PDF.js worker (`pdfjs-dist`), and all icons are bundled directly inside the application.

## How This Is Enforced Technically

1. **Strict Tauri Content Security Policy (`src-tauri/tauri.conf.json`)**:
   ```
   default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data: asset: http://asset.localhost; media-src 'self' blob: data: asset: http://asset.localhost; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; form-action 'self'
   ```
   All remote origins are forbidden by WebKit at the browser-engine level.

2. **Minimal Tauri Capabilities (`src-tauri/capabilities/default.json`)**:
   - Grants `core:default`, `dialog:allow-open`, and `dialog:allow-save` for choosing and saving local files.
   - Grants `opener:allow-open-url` scoped **strictly** to `https://buymeacoffee.com/*`.
   - Grants **no** `http` plugin, **no** `updater` plugin, and **no** webview `shell` execution permissions.

3. **Bundled `ffmpeg` Sidecar**:
   Media tools invoke a static `ffmpeg` binary bundled inside the app package directly from Rust (`std::process::Command`), never downloading binaries at runtime.

4. **The Only Outbound Action**:
   The quiet **Buy me a coffee** button opens `https://buymeacoffee.com/toolbox` in your default web browser **only** when you explicitly click it.

5. **Automated Privacy Tests (Run in CI on Every Push)**:
   - `scripts/check-privacy.mjs` and `tests/privacy.test.ts` fail the build if any source file calls `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or `navigator.sendBeacon`, adds telemetry/HTTP packages, or loosens the CSP/capabilities.
   - `e2e/toolbox.spec.ts` runs every Playwright test with a route interceptor blocking all non-localhost URLs and asserts zero outbound requests occurred.
