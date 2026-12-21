# Releasing Benchshelf

Benchshelf uses [Semantic Versioning](https://semver.org/) (`vMAJOR.MINOR.PATCH`). Updates are manual downloads from GitHub Releases — there is no network auto-updater.

## Release Workflow (`.github/workflows/release.yml`)

Pushing a version tag matching `v*` (for example `v0.8.0`) triggers `.github/workflows/release.yml`:

1. Prepares locally bundled offline OCR/HEIF/ONNX assets (`pnpm prepare:assets`) and downloads pinned static `ffmpeg`, `qpdf`, and neural background-removal (`u2netp.onnx`) assets (`pnpm fetch:ffmpeg`, `pnpm fetch:qpdf`, `pnpm fetch:models`) for each target OS.
2. Builds desktop installers using `tauri-apps/tauri-action`:
   - **macOS (`macos-15-intel`)**: `.app` & `.dmg` for `aarch64-apple-darwin` (Apple Silicon) and `x86_64-apple-darwin` (Intel).
   - **Windows (`windows-latest`)**: `.msi` & NSIS `-setup.exe` for `x86_64-pc-windows-msvc`.
   - **Linux (`ubuntu-22.04`)**: `.deb` & `.AppImage` for `x86_64-unknown-linux-gnu` (`APPIMAGE_EXTRACT_AND_RUN=1`, `NO_STRIP=true`).
3. Creates a GitHub Release named `Benchshelf vX.Y.Z` with auto-generated release notes and attaches all macOS, Windows, and Linux installers.

## Steps to Cut a Release

1. Update the version in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`.
2. Update `CHANGELOG.md` and `PROGRESS.md` with release notes and verification results.
3. Run all tests, build checks, and the local macOS offline smoke test (`docs/TESTING.md`).
4. Commit and push to `main`.
5. Tag and push:
   ```bash
   git tag -a v0.8.0 -m "Release v0.8.0"
   git push origin v0.8.0
   ```
6. Watch the `Release` workflow in GitHub Actions and verify the macOS `.dmg` (with `hdiutil verify`), Windows `.msi`/`-setup.exe`, and Linux `.deb`/`.AppImage` assets attach cleanly.

## Apple Code Signing & Notarization Secrets (Optional)

If these GitHub repository secrets are **absent**, the workflow still produces clean unsigned `.dmg` builds. When configured, `tauri-action` signs and notarizes the macOS builds automatically:

| Secret Name | Purpose |
| --- | --- |
| `APPLE_CERTIFICATE` | Base64-encoded `.p12` Developer ID Application certificate |
| `APPLE_CERTIFICATE_PASSWORD` | Password for the `.p12` certificate |
| `APPLE_SIGNING_IDENTITY` | Certificate identity string (e.g. `Developer ID Application: Name (TEAMID)`) |
| `APPLE_ID` | Apple ID email used for `notarytool` submission |
| `APPLE_PASSWORD` | App-specific password generated at appleid.apple.com |
| `APPLE_TEAM_ID` | 10-character Apple Developer Team ID |
| `KEYCHAIN_PASSWORD` | Temporary CI keychain password (optional; `tauri-action` generates one if omitted) |
