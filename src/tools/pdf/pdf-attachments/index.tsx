import { useEffect, useState } from "react";
import { extractPdfAttachmentsNative } from "../../../core/engines/pdfAdvancedEngine";
import { createZipArchive } from "../../../core/engines/zipEngine";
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Array<{ name: string; bytes: Uint8Array }> | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setItems(null);
    setError(null);
  }, [file]);

  const handleScan = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const found = await extractPdfAttachmentsNative(raw);
      setItems(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read PDF attachments.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to check embedded files"
              subtitle="Runs safely via local Rust lopdf"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleScan()} loading={loading} disabled={!file}>
          Find embedded attachments
        </PrimaryButton>

        {items !== null && (
          <div className="space-y-3">
            {items.length === 0 ? (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
                No embedded attachments found in this PDF.
              </p>
            ) : (
              <>
                <ResultBar
                  headline={`Found ${items.length} embedded file${items.length === 1 ? "" : "s"}`}
                  detail="Download individually below or all together"
                  actionLabel="Save all as ZIP"
                  onAction={() => {
                    void (async () => {
                      const zip = await createZipArchive(items, "balanced");
                      await saveOutputFile(zip, "pdf-attachments.zip", "application/zip");
                    })();
                  }}
                />
                <ul className="space-y-2">
                  {items.map((att, idx) => (
                    <li
                      key={`${att.name}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm"
                    >
                      <span className="truncate font-medium text-[var(--text)]">
                        {att.name} ({formatBytes(att.bytes.byteLength)})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void saveOutputFile(att.bytes, att.name, "application/octet-stream")
                        }
                        className="rounded-lg bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)]"
                      >
                        Save
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-attachments",
  name: "PDF Attachments",
  category: "pdf",
  description: "View and save files embedded inside a PDF portfolio or attachment table.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf attachments", "embedded files pdf", "extract pdf attachments"],
  guide: {
    whatItDoes:
      "Scans a PDF's EmbeddedFiles dictionary offline using Rust lopdf and extracts attached files individually or as a ZIP.",
    steps: [
      "Drop a PDF that may carry attachments or invoice XMLs.",
      "Click Find embedded attachments.",
      "Save any individual attachment or Save all as ZIP.",
    ],
    tips: ["Useful for checking e-invoices or CAD attachments bundled inside official PDFs."],
    goodToKnow: "Full attachment extraction runs inside the desktop Rust backend.",
  },
  component: View,
};

export default tool;
