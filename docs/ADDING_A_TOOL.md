# Adding a Tool

Benchshelf discovers tools automatically from `src/tools/<category>/<slug>/index.tsx`. You never need to edit central router, search, or home files when adding a tool.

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

If another tool has `"sharesEngineWith"` pointing to an existing tool, keep it registered as an alias using `aliasOf: "<primary-id>"` instead of building a duplicate UI card.

## 2. Extract Reusable Logic (If Applicable)

- Place pure, shared transformation logic in `src/core/engines/` so sibling tools and tests reuse one engine.
- If your tool adds a brand-new heavy native capability, add a Rust command under `src-tauri/src/commands/` and register it in `src-tauri/src/lib.rs`.
- Never add runtime network calls, remote assets, or unapproved Tauri permissions — see [docs/PRIVACY.md](PRIVACY.md). If a tool inherently requires the network, do not implement it; mark it `excluded` and document why in [docs/EXCLUDED.md](EXCLUDED.md).

## 3. Include the Required `guide` & Follow Shared UI

Every `ready` non-alias tool **must** define `guide` (enforced by CI in `tests/contract.test.ts`):

```ts
guide: {
  whatItDoes: "One plain sentence saying what the tool produces.",
  steps: ["Drop your file in step 1.", "Pick an option.", "Save your result."],
  tips: ["A helpful everyday tip."],
  goodToKnow: "Any limits, format notes, or quality details.",
}
```

Keep the screen calm, obvious, and free of jargon:

1. Wrap your component in `<ToolLayout title={tool.name} description={tool.description} error={error}>` (it renders the header Pin button, the `"Your file stays on this computer."` line, and the collapsible `"How to use this tool"` guide automatically).
2. Label primary steps with `<StepLabel step={1} label="YOUR FILE" />` and `<StepLabel step={2} label="..." />`.
3. Use `<DropZone />` + `<FileCard />` for files (calling `consumePendingFile()` from `useFileTransfer()` so files dropped on the home screen pre-load automatically). Use `<BeforeAfterPreview />` on image transformation tools.
4. For text/data/developer inputs, pass `exampleText` to `<TextFileInputField />` (or add a `"Try an example"` button).
5. Use `<SegmentedChoice />`, `<PrimaryButton />`, `<ResultBar />` (save triggers `"Show in Finder"` automatically in desktop mode), and `<MoreOptions />` for secondary settings.
6. Set `featuredGroup: "forms"` if adding an official-form/application tool on Photos or PDF.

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
pnpm vitest run tests/contract.test.ts tests/search.test.ts src/tools/<category>/<slug>
```
