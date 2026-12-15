import { useEffect, useState } from "react";
import { loadPdfDocument, splitPdfBuffer } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  replaceExtension,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  FileCard,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function PdfSplitView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [mode, setMode] = useState<"ranges" | "all">("ranges");
  const [rangeSpec, setRangeSpec] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    isZip: boolean;
    fileCount: number;
    pageCount: number;
    filename: string;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
    setTotalPages(null);
    if (!file) return;
    let cancelled = false;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const doc = await loadPdfDocument(bytes);
        if (!cancelled) {
          const count = doc.getPageCount();
          setTotalPages(count);
          setRangeSpec(count > 1 ? `1-${Math.min(count, 2)}` : "1");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "That file does not look like a PDF.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleSplit = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const out = await splitPdfBuffer(bytes, mode, rangeSpec);
      setResult({
        bytes: out.outputBytes,
        isZip: out.isZip,
        fileCount: out.fileCount,
        pageCount: out.pageCount,
        filename: out.isZip
          ? replaceExtension(file.name, "zip", "-pages")
          : replaceExtension(file.name, "pdf", "-split"),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not split that PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="YOUR FILE"
            rightSlot={
              totalPages !== null ? (
                <span className="text-xs font-medium text-[var(--muted)]">
                  {totalPages} {totalPages === 1 ? "page" : "pages"}
                </span>
              ) : undefined
            }
          />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a PDF here"
              subtitle="Extract specific pages or split every page apart"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="HOW TO SPLIT" />
          <SegmentedChoice<"ranges" | "all">
            ariaLabel="Split mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "ranges", label: "Pick page range" },
              { value: "all", label: "Every page separately" },
            ]}
          />
        </div>

        {mode === "ranges" && (
          <div>
            <label
              htmlFor="split-range-input"
              className="mb-1.5 block text-sm font-medium text-[var(--text)]"
            >
              Pages to keep (for example: 1-3, 5)
            </label>
            <input
              id="split-range-input"
              type="text"
              value={rangeSpec}
              onChange={(e) => {
                setRangeSpec(e.target.value);
                setResult(null);
              }}
              placeholder="1-3, 5"
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
            />
          </div>
        )}

        <PrimaryButton onClick={() => void handleSplit()} loading={loading} disabled={!file}>
          Split PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={
              result.isZip
                ? `Done. Split into ${result.fileCount} PDF files`
                : `Done. Extracted ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`
            }
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel={result.isZip ? "Save ZIP" : "Save PDF"}
            onAction={() =>
              void saveOutputFile(
                result.bytes,
                result.filename,
                result.isZip ? "application/zip" : "application/pdf"
              )
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-split",
  name: "Split PDF",
  category: "pdf",
  description: "Extract selected pages or break a PDF into one file per page.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "split", "extract", "pages", "range", "separate"],
  guide: {
    whatItDoes: "Splits a PDF into individual pages (as a ZIP) or extracts chosen page ranges.",
    steps: [
      "Drop your PDF in step 1.",
      "Pick All pages (individual PDFs) or Custom range (e.g. 1-3, 5).",
      "Press Split PDF and save your extracted file or ZIP.",
    ],
    tips: ["Check page numbers in your PDF viewer first so you extract the exact pages you want."],
    goodToKnow: "Does not alter or delete pages from the source PDF.",
  },

  component: PdfSplitView,
};

export default tool;
