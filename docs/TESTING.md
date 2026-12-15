# Testing & Verification

Benchshelf is verified across six layers: static type/lint/privacy checks, 581 Vitest unit & UI suites, 16 Rust backend tests, offline Playwright UI & Axe accessibility checks, contrast checks, and a macOS desktop smoke test inside a zero-network sandbox.

## Test Suites

| Suite | Command | Scope |
| --- | --- | --- |
| TypeScript & lint | `pnpm typecheck && pnpm lint && pnpm format:check` | Strict TS checking, ESLint + React Hooks, Prettier |
| Privacy static check | `pnpm test:privacy` | Scans `src/`, `src-tauri/`, `package.json`, `index.html`, `tauri.conf.json`, and `capabilities/default.json` for outbound network APIs, telemetry packages, remote CSP origins, `'unsafe-eval'`, or extra capabilities |
| Contrast check | `tests/contrast.test.ts` | Verifies every light and dark foreground/background pair passes WCAG AA (`>= 4.5:1`) |
| 569-tool contract & guides | `tests/contract.test.ts` | Validates every entry in `tools-manifest.json` (`index.tsx`, `<slug>.test.ts`, 2–5 line `README.md`, `aliasOf` / `excluded` visibility rules, required plain-language `guide` on every `ready` tool) |
| Search & synonym accuracy | `tests/search.test.ts` | Tests 150+ synonym entries and 90+ fuzzy/typo/word-order/form queries, failing if top-3 accuracy drops below 95% |
| State, pins & privacy surface | `tests/state-pinning.test.tsx`, `tests/privacy-surface.test.tsx` | Verifies 3-step Welcome tour, max 20 pin limit & 21st pin rejection, reorder/restart persistence, stale-ID cleanup, 8-recent limit, clear-local-data, header `"On your computer"` chip & Privacy route |
| Official-form & offline engines | `tests/form-tools.test.ts` | Verifies unit-to-pixel math, JPEG `APP0` & PNG `pHYs` 300 DPI readback, A4/Letter PDF sizes + KB budget, HEIC decoding, and bundled offline OCR files |
| Unit & coverage | `pnpm test:coverage` | All **581 test files (679 tests)** passing (`80%` overall statement/line coverage; `96.99%` `core/`) |
| Rust backend | `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test` | **16 tests** exercising `zip`, `image`, target-KB compression, JFIF/PNG DPI writers, `sha2`, `img-parts` EXIF stripping, non-overwriting save naming, native `sips` HEIC conversion, and `ffmpeg` sidecar (`--manifest-path src-tauri/Cargo.toml`) |
| UI & accessibility (offline) | `pnpm test:e2e` | **6 Playwright Chromium tests** blocking all non-localhost URLs, checking Welcome tour, header privacy chip, Privacy/About/Help/Settings pages, `⌘K` Command Palette (`compres imge`), pinning to Home, drop-zone routing, theme switching, exact `413×531 @ 300 DPI` form resize, target-KB compression, real browser offline OCR (`sample-ocr.png`), all 12 ready categories, and `@axe-core/playwright` (`0` violations in Light & Dark & Privacy) |

## macOS Desktop Offline Smoke Test (`macOS 27.2.1` / Apple Silicon `arm64`, `v0.2.0`)

Tested against the compiled release bundle (`src-tauri/target/release/bundle/macos/Benchshelf.app`, `80.07 MiB`, bundled `Benchshelf_0.2.0_aarch64.dmg`, `42.08 MiB`):

1. **Bundled Sidecar & Info.plist Inspection**:
   - Verified `Info.plist`: `CFBundleName=Benchshelf`, `CFBundleIdentifier=app.benchshelf.desktop`, `CFBundleShortVersionString=0.2.0`.
   - Verified `Benchshelf.app/Contents/MacOS/ffmpeg` (`43M`) links strictly macOS system frameworks (`/System/Library/Frameworks/*`, `/usr/lib/*`) via `otool -L`.
   - Verified DMG integrity: `hdiutil verify src-tauri/target/release/bundle/dmg/Benchshelf_0.2.0_aarch64.dmg` -> `VALID`.
2. **Offline App Launch (`sandbox-exec` with `(deny network*)`)**:
   - Launched `Benchshelf.app/Contents/MacOS/benchshelf` under `sandbox-exec -p '(version 1)(allow default)(deny network*)'`.
   - Process remained alive cleanly (`PID=76872`) and `lsof -n -P -i -a -p <pid>` reported `Open sockets: []`.
3. **Representative Offline Tool Verification (Images, Form Size, PDF, Video, Search/Pinning/Welcome)**:
   - Executed `cargo test --release --manifest-path src-tauri/Cargo.toml` inside `(deny network*)`: all 16 release tests passed (`0.21s`), including real `sample.jpg` compression & target-KB binary search, DPI embedding, `sample.heic` native conversion, and `ffmpeg` execution.
   - Executed bundled `Benchshelf.app/Contents/MacOS/ffmpeg` inside `(deny network*)` on `tests/fixtures/sample.mp4`, producing valid compressed `12K` MP4 output.
   - Verified PDF merge (`2 + 2 = 4` pages), exact `35×45 mm @ 300 DPI -> 413×531 px` canvas resize, offline Chromium OCR (`sample-ocr.png`), `⌘K` palette search, pinning, and Welcome tour in offline `pnpm test:e2e` (`blocked === []`).
