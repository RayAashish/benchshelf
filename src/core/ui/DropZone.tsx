import type React from "react";
import { useEffect, useRef, useState } from "react";
import { isTauri } from "../runtime/env";
import {
  fromBrowserFile,
  fromNativePath,
  pickFilesWithDialog,
  type ToolboxFile,
} from "../runtime/fileTypes";

interface DropZoneProps {
  onFilesSelected: (files: ToolboxFile[]) => void;
  accept?: string[];
  multiple?: boolean;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  compact?: boolean;
}

export function DropZone({
  onFilesSelected,
  accept,
  multiple = false,
  title = "Drop a file here",
  subtitle = "We will show you the right tools for it",
  buttonLabel = "Choose a file",
  compact = false,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Listen to native OS drag-and-drop events in Tauri webview
  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      try {
        const { getCurrentWebview } = await import("@tauri-apps/api/webview");
        const fn = await getCurrentWebview().onDragDropEvent(async (event) => {
          if (cancelled) return;
          if (event.payload.type === "over" || event.payload.type === "enter") {
            setIsDragging(true);
          } else if (event.payload.type === "leave") {
            setIsDragging(false);
          } else if (event.payload.type === "drop") {
            setIsDragging(false);
            const paths = event.payload.paths ?? [];
            if (paths.length === 0) return;
            const chosenPaths = multiple ? paths : [paths[0]];
            const files = await Promise.all(chosenPaths.map(fromNativePath));
            onFilesSelected(files);
          }
        });
        if (cancelled) {
          fn();
        } else {
          unlisten = fn;
        }
      } catch {
        // Ignore in environments without webview drag-drop API
      }
    })();

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [multiple, onFilesSelected]);

  const acceptAttr = accept?.filter((a) => a !== "*").join(",");

  const handleChooseClick = async () => {
    if (isTauri()) {
      const picked = await pickFilesWithDialog({ multiple, accept });
      if (picked.length > 0) {
        onFilesSelected(picked);
      }
      return;
    }
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).map(fromBrowserFile);
    onFilesSelected(multiple ? files : [files[0]]);
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer?.files ?? []).map(fromBrowserFile);
    if (dropped.length > 0) {
      onFilesSelected(multiple ? dropped : [dropped[0]]);
    }
  };

  return (
    <div
      data-testid="drop-zone"
      data-dropzone-local="true"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed px-6 text-center transition-colors ${
        compact ? "py-7" : "py-11"
      } ${
        isDragging
          ? "border-[var(--accent)] bg-[var(--accent-tint)]"
          : "border-[var(--accent-dashed)] bg-[var(--surface)]"
      }`}
    >
      <p className="text-lg font-semibold text-[var(--text)]">{title}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={() => void handleChooseClick()}
          className="min-h-[48px] cursor-pointer rounded-xl bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          {buttonLabel}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        aria-label={buttonLabel}
        accept={acceptAttr || undefined}
        multiple={multiple}
        onChange={handleInputChange}
        className="sr-only"
      />
    </div>
  );
}
