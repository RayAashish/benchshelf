# Adding a Tool

Toolbox discovers tools automatically from `src/tools/<category>/<slug>/index.tsx`. You never need to edit central router, search, or home files when adding a tool.

## 1. Scaffold the Tool Folder

Run:

```bash
pnpm new-tool <category> <slug>
```

For example:

```bash
pnpm new-tool text reverse-lines
```

This copies `src/tools/_template/` into `src/tools/text/reverse-lines/` with:
- `index.tsx` — tool definition (`Tool`) and UI component
- `reverse-lines.test.ts` — Vitest unit test file
- `README.md` — concise 2–5 line summary

*(If the folder already exists as a planned stub from `tools-manifest.json`, edit the existing files inside that folder and change `status: "planned"` to `status: "ready"`.)*

## 2. Extract Reusable Logic (If Applicable)

- If another tool shares the same engine (check `sharesEngineWith` in `tools-manifest.json` via `jq`), place the pure helper functions in `src/core/engines/` instead of duplicating code.
- If your tool adds a brand-new heavy native capability, add a Rust command under `src-tauri/src/commands/` and register it in `src-tauri/src/lib.rs`.

## 3. Follow the Shared UI Layout

Keep the screen calm, obvious, and free of jargon:

1. Wrap your component in `<ToolLayout title={tool.name} description={tool.description} error={error}>`.
2. Label primary steps with `<StepLabel step={1} label="YOUR FILE" />` and `<StepLabel step={2} label="..." />`.
3. Use `<DropZone />` + `<FileCard />` for files (calling `consumePendingFile()` from `useFileTransfer()` so files dropped on the home screen pre-load automatically).
4. Use `<SegmentedChoice />` for 2–4 plain-language presets, `<PrimaryButton />` for the main action, `<ResultBar />` for the green completion bar with `Save` / `Copy`, and `<MoreOptions />` for any secondary settings.
5. Declare accurate `accepts` extensions so home-screen drag-and-drop suggests your tool for matching files.

## 4. Write Unit Tests & Keep the README Concise

- Add unit tests in `<slug>.test.ts` covering:
  - normal inputs (using real fixtures in `tests/fixtures/` when applicable)
  - empty or invalid inputs (verifying clear error messages)
  - large-input sanity checks
- Keep `<slug>/README.md` to 2–5 lines describing what it does, inputs, and outputs.

## 5. Verify

```bash
pnpm typecheck
pnpm lint
pnpm test:privacy
pnpm vitest run src/tools/<category>/<slug>
```
