import { useEffect, useState } from "react";
import { extractZipArchive, type ExtractedEntry } from "../../../core/engines/zipEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function ZipExtractView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entries, setEntries] = useState<ExtractedEntry[] | null>(null);

  useEffect(() => {
    setEntries(null);
    setError(null);
  }, [file]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please choose a ZIP file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const list = await extractZipArchive(bytes);
      setEntries(list);
    } catch (err) {
      setEntries(null);
      setError(err instanceof Error ? err.message : "Could not open that ZIP archive.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a ZIP file here"
              subtitle="Inspect and save files inside any .zip archive"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Open ZIP
        </PrimaryButton>

        {entries && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Found ${entries.length} ${entries.length === 1 ? "file" : "files"}`}
              detail="Click any file below to save it"
            />
            <ul className="space-y-2">
              {entries.map((entry) => (
                <li
                  key={entry.name}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[var(--text)]">
                      {entry.name}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {formatBytes(entry.bytes.byteLength)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const base = entry.name.split("/").pop() || "extracted-file";
                      void saveOutputFile(entry.bytes, base);
                    }}
                    className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--btn-dark-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-dark-text)] hover:bg-[var(--btn-dark-hover)]"
                  >
                    Save
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "zip-extract",
  name: "Extract ZIP",
  category: "files",
  description: "Inspect what is inside a ZIP file and save any item to your computer.",
  status: "ready",
  accepts: [".zip"],
  keywords: ["zip", "extract", "unzip", "archive", "open", "files"],
  guide: {
    whatItDoes: "Inspects what is inside a ZIP file and safely extracts entries locally.",
    steps: [
      "Drop a .zip archive in step 1.",
      "Review the list of packed files and sizes.",
      "Save individual files cleanly to your chosen folder.",
    ],
    tips: ["Unsafe path-traversal filenames are automatically rejected for safety."],
    goodToKnow: "Safe preview let you inspect zip contents without running anything inside.",
  },

  component: ZipExtractView,
};

export default tool;
