import type React from "react";
import { useEffect, useRef } from "react";
import { isTauri } from "../runtime/env";
import { useFileTransfer } from "../runtime/fileContext";
import {
  fromBrowserFile,
  pickFilesWithDialog,
  readToolboxFileText,
  type ToolboxFile,
} from "../runtime/fileTypes";

interface TextFileInputFieldProps {
  id: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  rows?: number;
  accept?: string[];
  monospace?: boolean;
  onFileLoaded?: (file: ToolboxFile) => void;
  exampleText?: string;
}

export function TextFileInputField({
  id,
  value,
  onChange,
  placeholder = "Paste text here or load a file...",
  rows = 6,
  accept,
  monospace = false,
  onFileLoaded,
  exampleText,
}: TextFileInputFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFile } = useFileTransfer();

  useEffect(() => {
    const pending = consumePendingFile();
    if (!pending) return;
    void (async () => {
      try {
        const text = await readToolboxFileText(pending);
        onChange(text);
        onFileLoaded?.(pending);
      } catch {
        // Ignore non-readable pending file
      }
    })();
    // Only run on mount when navigated from home drop-zone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadFile = async (file: ToolboxFile) => {
    const text = await readToolboxFileText(file);
    onChange(text);
    onFileLoaded?.(file);
  };

  const handleLoadClick = async () => {
    if (isTauri()) {
      const picked = await pickFilesWithDialog({ multiple: false, accept });
      if (picked[0]) await loadFile(picked[0]);
      return;
    }
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) void loadFile(fromBrowserFile(f));
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const f = e.dataTransfer?.files?.[0];
    if (f) {
      e.preventDefault();
      void loadFile(fromBrowserFile(f));
    }
  };

  const acceptAttr = accept?.filter((a) => a !== "*").join(",");

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} className="space-y-2">
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className={`w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] ${
          monospace ? "font-mono" : ""
        }`}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleLoadClick()}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Load from file
          </button>
          {exampleText && (
            <button
              type="button"
              onClick={() => onChange(exampleText)}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
            >
              Try an example
            </button>
          )}
        </div>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            Clear
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        aria-label="Load text from file"
        accept={acceptAttr || undefined}
        onChange={handleInputChange}
        className="sr-only"
      />
    </div>
  );
}
