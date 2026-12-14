# Contributing to Toolbox

Thank you for helping make everyday file and text tools calm, simple, and 100% private.

## Core Principles

1. **Zero network at runtime**: Never add telemetry, analytics, crash reporting, remote fonts, CDNs, or outbound API calls.
2. **Self-contained tools**: Every tool lives in `src/tools/<category>/<slug>/` and must work without editing files outside its folder.
3. **Calm, plain-language UX**: Keep the primary flow free of technical jargon, use the shared `ToolLayout`, `DropZone`/`FileCard`, `SegmentedChoice`, `PrimaryButton`, and `ResultBar` components, and tuck advanced settings under `MoreOptions`.

## Local Setup

```bash
pnpm install
pnpm fetch:ffmpeg
pnpm tauri:dev
```

## Adding or Implementing a Tool

See [docs/ADDING_A_TOOL.md](docs/ADDING_A_TOOL.md) for the step-by-step guide using `pnpm new-tool <category> <slug>`.

If you are implementing a tool marked `"tier": "planned"` in `tools-manifest.json` that specifies `sharesEngineWith`, put reusable pure logic inside `src/core/engines/` and call it from your tool rather than duplicating logic.

## Checks Required Before Opening a PR

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test:privacy
pnpm test
pnpm test:rust
pnpm test:e2e
```
