# Testing & Verification

Toolbox is verified across five layers: TypeScript unit & contract tests, Rust backend tests, offline Playwright UI & accessibility tests, static privacy & contrast checks, and a macOS desktop smoke test with network access blocked.

## Test Suites

| Suite | Command | Scope |
| --- | --- | --- |
| TypeScript & lint | `pnpm typecheck && pnpm lint && pnpm format:check` | Strict TS checking, ESLint + React Hooks, Prettier |
| Privacy static check | `pnpm test:privacy` | Scans `src/`, `src-tauri/`, `package.json`, `index.html`, `tauri.conf.json`, and `capabilities/default.json` for outbound network APIs, telemetry packages, remote CSP origins, or extra capabilities |
| Contrast check | `tests/contrast.test.ts` | Verifies every light and dark foreground/background pair passes WCAG AA (`>= 4.5:1`) |
| 559-tool contract | `tests/contract.test.ts` | Validates every entry in `tools-manifest.json` (`index.tsx`, `<slug>.test.ts`, 2–5 line `README.md`, `sharesEngineWith` note, `id`/`category` match, `planned` tools hidden by default) |
| Unit & coverage | `pnpm test:coverage` | All 566 test files (641 tests) covering all 50 `v1` tools, 509 planned stubs, core UI/engines, and Tauri IPC bridges |
| Rust backend | `cargo fmt --check && cargo clippy -- -D warnings && cargo test` | 13 tests exercising `zip`, `image`, `sha2`, `img-parts` EXIF stripping, and the bundled `ffmpeg` sidecar (`--manifest-path src-tauri/Cargo.toml`) |
| UI & accessibility (offline) | `pnpm test:e2e` | Playwright Chromium suite blocking all non-localhost requests, checking home, `⌘K` search, `?showPlanned=1`, drop-zone routing, theme switching, all 12 ready categories, and `@axe-core/playwright` (`0` violations in Light & Dark) |

## macOS Desktop Offline Smoke Test (`macOS 27.2.1` / Apple Silicon `arm64`)

Tested against the compiled release bundle (`src-tauri/target/release/bundle/macos/Toolbox.app`, `62.22 MiB`, bundled `Toolbox_0.1.0_aarch64.dmg`, `25.24 MiB`):

1. **Bundled Sidecar Inspection**:
   - Verified `Toolbox.app/Contents/MacOS/ffmpeg` (`43 MB`, ffmpeg `6.0`) links only macOS system frameworks (`/System/Library/Frameworks/*`, `/usr/lib/*`) via `otool -L` with zero Homebrew or third-party dynamic library dependencies.
2. **Offline App Launch (`sandbox-exec` with `(deny network*)` + proxy blackhole)**:
   - Launched `Toolbox.app/Contents/MacOS/toolbox` under `sandbox-exec -p '(version 1)(allow default)(deny network*)'`.
   - Verified process stayed alive cleanly and `lsof -n -P -i -a -p <pid>` reported **zero** open network sockets.
3. **Three Representative Tools Verified Offline**:
   - **Image (`image-compress`)**: Compressed `tests/fixtures/sample.jpg` via Rust `image` crate inside `(deny network*)` sandbox (and `tests/fixtures/sample.png` in offline Playwright E2E, `4.8 KB -> 449 B`, `You saved 91%`).
   - **PDF (`pdf-merge`)**: Merged `tests/fixtures/sample.pdf` copies (`2 + 2 = 4` pages) via `pdf-lib` inside `(deny network*)` sandbox and in offline Playwright E2E.
   - **Video (`video-compress` / `extract-audio`)**: Executed the bundled `Toolbox.app/Contents/MacOS/ffmpeg` sidecar inside `(deny network*)` sandbox on `tests/fixtures/sample.mp4`, producing valid compressed `.mp4` (`libx264` CRF 31 + `aac`) and extracted `.mp3` (`libmp3lame`) outputs.
