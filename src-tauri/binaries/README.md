# Bundled `ffmpeg` Sidecar Directory

Tauri expects sidecar binaries named `ffmpeg-<target-triple>` here (e.g. `ffmpeg-aarch64-apple-darwin`, `ffmpeg-x86_64-apple-darwin`).

Run `pnpm fetch:ffmpeg` to download the pinned static `ffmpeg` binary (`eugeneware/ffmpeg-static` release `b6.1.1`) for your platform or target architecture.
These binaries are git-ignored so the repository stays lightweight.
