import type React from "react";
import { useRef } from "react";
import { isTauri } from "../runtime/env";
import {
  formatBytes,
  fromBrowserFile,
  pickFilesWithDialog,
  type ToolboxFile,
} from "../runtime/fileTypes";

interface MultiFileListProps {
  files: ToolboxFile[];
  onChange: (files: ToolboxFile[]) => void;
  accept?: string[];
  addLabel?: string;
  allowReorder?: boolean;
}

export function MultiFileList({
  files,
  onChange,
  accept,
  addLabel = "Add more files",
  allowReorder = true,
}: MultiFileListProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const acceptAttr = accept?.filter((a) => a !== "*").join(",");

  const handleAdd = async () => {
    if (isTauri()) {
      const picked = await pickFilesWithDialog({ multiple: true, accept });
      if (picked.length > 0) onChange([...files, ...picked]);
      return;
    }
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(e.target.files ?? []).map(fromBrowserFile);
    if (added.length > 0) {
      onChange([...files, ...added]);
    }
    e.target.value = "";
  };

  const move = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= files.length) return;
    const copy = [...files];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    onChange(copy);
  };

  const remove = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      <ul className="space-y-2">
        {files.map((file, idx) => (
          <li
            key={`${file.name}-${idx}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-card)]"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[var(--text)]">{file.name}</div>
              <div className="text-xs text-[var(--muted)]">{formatBytes(file.size)}</div>
            </div>
            <div className="flex items-center gap-1.5">
              {allowReorder && files.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={`Move ${file.name} up`}
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="min-h-[44px] min-w-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)] disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${file.name} down`}
                    disabled={idx === files.length - 1}
                    onClick={() => move(idx, 1)}
                    className="min-h-[44px] min-w-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)] disabled:opacity-40"
                  >
                    ↓
                  </button>
                </>
              )}
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => remove(idx)}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => void handleAdd()}
        className="min-h-[44px] w-full cursor-pointer rounded-xl border border-dashed border-[var(--input-border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
      >
        + {addLabel}
      </button>

      <input
        ref={inputRef}
        type="file"
        aria-label={addLabel}
        accept={acceptAttr || undefined}
        multiple
        onChange={handleInputChange}
        className="sr-only"
      />
    </div>
  );
}
