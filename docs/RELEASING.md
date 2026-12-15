# Releasing Toolbox

Toolbox uses [Semantic Versioning](https://semver.org/) (`vMAJOR.MINOR.PATCH`). Updates are manual downloads from GitHub Releases — there is no network auto-updater.

## Release Workflow (`.github/workflows/release.yml`)

Pushing a version tag matching `v*` (for example `v0.1.0`) triggers `.github/workflows/release.yml`:

1. Runs verification checks and downloads pinned static `ffmpeg` sidecar binaries for `aarch64-apple-darwin` (Apple Silicon) and `x86_64-apple-darwin` (Intel).
2. Builds macOS `.app` and `.dmg` installers on `macos-15-intel` (`aarch64-apple-darwin` and `x86_64-apple-darwin`) using `tauri-apps/tauri-action`.
3. Creates a GitHub Release with auto-generated release notes and attaches both macOS `.dmg` artifacts.
4. Windows (`.msi` / `.exe`) and Linux (`.AppImage` / `.deb`) jobs are included in `release.yml` behind the `workflow_dispatch` `enable_cross_platform` switch (`if: ${{ inputs.enable_cross_platform == true }}`) ready to enable in Phase 2.

## Steps to Cut a Release

1. Update the version in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`.
2. Update `CHANGELOG.md` with the release notes.
3. Commit and push to `main`.
4. Tag and push:
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```
5. Watch the `Release` workflow in GitHub Actions and verify the `.dmg` files appear on the GitHub Release page.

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
