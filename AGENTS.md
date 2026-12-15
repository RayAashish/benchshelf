# Benchshelf — Agent Session Guide

## Folder Structure
- `src/app/` — shell, router, home, category views, Welcome tour, About, Help, Privacy, Settings, search, drop-zone routing
- `src/core/` — `registry.ts`, `types.ts`, `theme.ts`, `i18n/`, `search/`, `state/`, `storage/`, shared `ui/` components, shared `engines/`
- `src/tools/<category>/<slug>/` — one self-contained folder per tool (`index.tsx`, `<slug>.test.ts`, `README.md`)
- `src-tauri/src/commands/` — Rust commands (`images.rs`, `files.rs`, `security.rs`, `media.rs`)

## Rules for Future Sessions
1. **To add or implement a tool**: copy `src/tools/_template/` (or run `pnpm new-tool <category> <slug>`) and edit **only** that tool's folder. Never edit files outside it to register a tool — `import.meta.glob` discovers it automatically. Every `ready` tool must include a plain-language `guide`.
2. **Never modify `src/core/` unless explicitly asked.** Reuse existing components in `src/core/ui/` and engines in `src/core/engines/`.
3. **Do not read other tools' code** when working on one tool; check `src/core/types.ts` and `src/tools/_template/` instead.
4. **Never read `tools-manifest.json` whole into context.** Query it with `jq` or scripts (`node scripts/scaffold.mjs`).
5. **Privacy is non-negotiable**: zero runtime network calls, zero telemetry, zero remote fonts/assets, and no auto-updater. Exclude network-bound tools in `docs/EXCLUDED.md` and keep `pnpm test:privacy` passing.
6. **Before finishing**: run `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test:privacy`, `pnpm test`, and `cargo test --manifest-path src-tauri/Cargo.toml`.
