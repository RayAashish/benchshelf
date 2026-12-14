import type React from "react";
import { useRef } from "react";
import { isTauri } from "../runtime/env";
import {
  formatBytes,
  fromBrowserFile,
  pickFilesWithDialog,
  type ToolboxFile,
} from "../runtime/fileTypes";

interface FileCardProps {
  file: ToolboxFile;
  onReplace: (file: ToolboxFile) => void;
  accept?: string[];
  buttonLabel?: string;
}

export function FileCard({ file, onReplace, accept, buttonLabel = "Change" }: FileCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const acceptAttr = accept?.filter((a) => a !== "*").join(",");

  const handleClick = async () => {
    if (isTauri()) {
      const picked = await pickFilesWithDialog({ multiple: false, accept });
      if (picked[0]) onReplace(picked[0]);
      return;
    }
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onReplace(fromBrowserFile(f));
    e.target.value = "";
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--shadow-card)]">
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-[var(--text)]">{file.name}</div>
        <div className="mt-0.5 text-xs text-[var(--muted)]">{formatBytes(file.size)}</div>
      </div>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
      >
        {buttonLabel}
      </button>
      <input
        ref={inputRef}
        type="file"
        aria-label={`Choose a different file (${buttonLabel})`}
        accept={acceptAttr || undefined}
        onChange={handleChange}
        className="sr-only"
      />
    </div>
  );
}
