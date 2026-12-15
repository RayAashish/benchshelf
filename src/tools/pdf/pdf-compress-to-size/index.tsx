import { useEffect, useState } from "react";
import { compressPdfToTargetSize } from "../../../core/engines/pdfEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatSavingsSummary,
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

function PdfCompressToSizeView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [limitVal, setLimitVal] = useState<number>(500);
  const [limitUnit, setLimitUnit] = useState<"KB" | "MB">("KB");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeSize: number;
    bytes: Uint8Array;
    pageCount: number;
    method: "lossless" | "rasterized";
    filename: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, limitVal, limitUnit]);

  const maxBytes = Math.round(limitVal * (limitUnit === "MB" ? 1024 * 1024 : 1024));

  const handleCompress = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await compressPdfToTargetSize(inputBytes, { maxBytes });
      setResult({
        beforeSize: inputBytes.byteLength,
        bytes: out.bytes,
        pageCount: out.pageCount,
        method: out.method,
        filename: replaceExtension(file.name, "pdf", "-under-limit"),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not compress PDF to that size.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.beforeSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout
      title={tool.name}
      description={tool.description}
      error={error}
      errorHint="Try increasing the size limit or splitting out unused pages first with Split PDF."
    >
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a PDF here"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="MAKE IT UNDER" />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              aria-label="Target PDF limit"
              min={2}
              value={limitVal}
              onChange={(e) => setLimitVal(Math.max(2, Number(e.target.value) || 2))}
              className="min-h-[44px] w-32 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
            <div className="w-40">
              <SegmentedChoice<"KB" | "MB">
                ariaLabel="Size unit"
                value={limitUnit}
                onChange={setLimitUnit}
                options={[
                  { value: "KB", label: "KB" },
                  { value: "MB", label: "MB" },
                ]}
              />
            </div>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleCompress()} loading={loading} disabled={!file}>
          Compress PDF under {limitVal} {limitUnit}
        </PrimaryButton>

        {result && summary && (
          <ResultBar
            headline={summary.headline}
            detail={`${summary.detail} · ${result.pageCount} page(s) · ${
              result.method === "lossless"
                ? "lossless stream compression"
                : "recompressed pages to fit limit"
            }`}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-compress-to-size",
  name: "Compress PDF to size",
  category: "pdf",
  description: "Shrink a PDF to stay under an exact KB or MB upload limit for forms and portals.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".pdf"],
  keywords: ["pdf", "compress", "size", "under", "kb", "mb", "limit", "form", "upload"],
  guide: {
    whatItDoes: "Shrinks a PDF until it fits cleanly under an exact KB or MB upload size limit.",
    steps: [
      "Drop your PDF in step 1.",
      "Type the portal's limit in KB or MB.",
      "Press Compress PDF and inspect the result.",
    ],
    tips: [
      "Lossless compression is tried first so text stays razor sharp.",
      "For heavy image scans, Benchshelf automatically steps down image quality to meet strict limits.",
    ],
    goodToKnow:
      "If a multi-page scanned PDF cannot fit below a very small KB limit, Benchshelf tells you clearly without creating broken files.",
  },
  component: PdfCompressToSizeView,
};

export default tool;
