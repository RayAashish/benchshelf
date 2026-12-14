import { CATEGORY_META } from "../core/constants";
import { getToolsForExtension } from "../core/registry";
import { getExtension, type ToolboxFile } from "../core/runtime/fileTypes";
import { FileCard } from "../core/ui";

interface DroppedFileViewProps {
  file: ToolboxFile;
  includePlanned: boolean;
  onReplaceFile: (file: ToolboxFile) => void;
  onPickTool: (toolId: string) => void;
  onBack: () => void;
}

export function DroppedFileView({
  file,
  includePlanned,
  onReplaceFile,
  onPickTool,
  onBack,
}: DroppedFileViewProps) {
  const ext = getExtension(file.name);
  const tools = ext ? getToolsForExtension(ext, { includePlanned }) : [];

  return (
    <main className="mx-auto max-w-[680px] px-5 pt-8 pb-14">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
          Tools for this file
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Pick what you want to do with {file.name}.
        </p>
      </div>

      <div className="mb-6">
        <FileCard file={file} onReplace={onReplaceFile} buttonLabel="Choose another" />
      </div>

      {tools.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm font-medium text-[var(--text)]">
            No file tools matched {ext || "that file type"}.
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Try choosing another file or browse all tools on the home screen.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Back to all tools
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5" data-testid="dropped-tools-list">
          {tools.map((tool) => (
            <li key={tool.id}>
              <button
                type="button"
                onClick={() => onPickTool(tool.id)}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--input-border)] hover:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-[var(--text)]">{tool.name}</span>
                    <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                      {CATEGORY_META[tool.category].title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">{tool.description}</p>
                </div>
                <span className="shrink-0 text-sm font-medium text-[var(--accent-tint-text)]">
                  Use tool
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
