# Releasing Benchshelf

Benchshelf uses [Semantic Versioning](https://semver.org/) (`vMAJOR.MINOR.PATCH`). Updates are manual downloads from GitHub Releases — there is no network auto-updater.

## Release Workflow (`.github/workflows/release.yml`)

Pushing a version tag matching `v*` (for example `v0.7.0`) triggers `.github/workflows/release.yml`:

1. Prepares locally bundled offline OCR/HEIF/ONNX assets (`pnpm prepare:assets`) and downloads pinned static `ffmpeg`, `qpdf`, and neural background-removal (`u2netp.onnx`) assets (`pnpm fetch:ffmpeg`, `pnpm fetch:qpdf`, `pnpm fetch:models`) for `aarch64-apple-darwin` (Apple Silicon) and `x86_64-apple-darwin` (Intel).
2. Builds macOS `.app` and `.dmg` installers on `macos-15-intel` (`aarch64-apple-darwin` and `x86_64-apple-darwin`) using `tauri-apps/tauri-action`.
3. Creates a GitHub Release named `Benchshelf vX.Y.Z` with auto-generated release notes and attaches both macOS `.dmg` artifacts.
4. Windows (`.msi` / `.exe`) and Linux (`.AppImage` / `.deb`) jobs are included in `release.yml` behind the `workflow_dispatch` `enable_cross_platform` switch (`if: ${{ inputs.enable_cross_platform == true }}`) ready to enable when requested.

## Steps to Cut a Release

1. Update the version in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`.
2. Update `CHANGELOG.md` and `PROGRESS.md` with release notes and verification results.
3. Run all tests, build checks, and the local macOS offline smoke test (`docs/TESTING.md`).
4. Commit and push to `main`.
5. Tag and push:
   ```bash
   git tag -a v0.7.0 -m "Release v0.7.0"
   git push origin v0.7.0
   ```
6. Watch the `Release` workflow in GitHub Actions and verify both `.dmg` files download and verify cleanly with `hdiutil verify`.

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
