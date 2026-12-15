import { useEffect, useState } from "react";
import {
  annotateSignOrRedactPdf,
  deletePdfPages,
  stampPdfTextOverlays,
  stripPdfMetadata,
} from "../../../core/engines/pdfAdvancedEngine";
import { rotatePdfBuffer } from "../../../core/engines/pdfEngine";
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
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export async function applyPdfEditPipeline(
  rawBytes: Uint8Array,
  opts: {
    deleteRange?: string;
    rotateAngle?: 0 | 90 | 180 | 270;
    stampText?: string;
    watermarkText?: string;
    clearMetadata?: boolean;
  }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  let working = rawBytes;
  let pages = 0;

  if (opts.deleteRange?.trim()) {
    const res = await deletePdfPages(working, opts.deleteRange);
    working = res.bytes;
    pages = res.pageCount;
  }
  if (opts.rotateAngle === 90 || opts.rotateAngle === 180 || opts.rotateAngle === 270) {
    const res = await rotatePdfBuffer(working, opts.rotateAngle);
    working = res.bytes;
    pages = res.totalPages;
  }
  if (opts.stampText?.trim()) {
    const res = await annotateSignOrRedactPdf(working, [
      { type: "text", pageOneBased: 1, xPt: 56, yPt: 760, text: opts.stampText.trim(), size: 13 },
    ]);
    working = res.bytes;
    pages = res.pageCount;
  }
  if (opts.watermarkText?.trim()) {
    const res = await stampPdfTextOverlays(working, {
      kind: "watermark",
      text: opts.watermarkText.trim(),
      opacity: 0.22,
    });
    working = res.bytes;
    pages = res.pageCount;
  }
  if (opts.clearMetadata) {
    const res = await stripPdfMetadata(working);
    working = res.bytes;
    pages = res.pageCount;
  }
  if (pages === 0) {
    const res = await stripPdfMetadata(working);
    return opts.clearMetadata ? res : { bytes: working, pageCount: res.pageCount };
  }
  return { bytes: working, pageCount: pages };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [deleteRange, setDeleteRange] = useState("");
  const [rotateAngle, setRotateAngle] = useState<0 | 90 | 180 | 270>(0);
  const [stampText, setStampText] = useState("");
  const [watermarkText, setWatermarkText] = useState("");
  const [clearMetadata, setClearMetadata] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    pageCount: number;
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
  }, [file, deleteRange, rotateAngle, stampText, watermarkText, clearMetadata]);

  const handleSave = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await applyPdfEditPipeline(raw, {
        deleteRange,
        rotateAngle,
        stampText,
        watermarkText,
        clearMetadata,
      });
      setResult({ ...out, filename: replaceExtension(file.name, "pdf", "-edited") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not edit PDF.");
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
              title="Drop a PDF to edit cleanly"
              subtitle="Combine page removal, rotation, stamps, and metadata cleanup"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <StepLabel step={2} label="EDITS TO APPLY TOGETHER" />
          <label className="block text-xs font-medium text-[var(--text)]">
            Pages to delete (optional, e.g. 2, 4-5)
            <input
              type="text"
              value={deleteRange}
              onChange={(e) => setDeleteRange(e.target.value)}
              placeholder="Leave blank to keep all pages"
              className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Rotate pages
            <select
              value={rotateAngle}
              onChange={(e) => setRotateAngle(Number(e.target.value) as 0 | 90 | 180 | 270)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-3 text-sm"
            >
              <option value={0}>Keep original orientation</option>
              <option value={90}>Rotate 90° clockwise</option>
              <option value={180}>Rotate 180°</option>
              <option value={270}>Rotate 90° counter-clockwise</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Add page-1 note stamp (optional)
            <input
              type="text"
              value={stampText}
              onChange={(e) => setStampText(e.target.value)}
              placeholder="e.g. Approved 2026"
              className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[var(--text)]">
            Watermark text (optional)
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="e.g. INTERNAL"
              className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-3 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 pt-1 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={clearMetadata}
              onChange={(e) => setClearMetadata(e.target.checked)}
            />
            Remove author & creator metadata
          </label>
        </div>

        <PrimaryButton onClick={() => void handleSave()} loading={loading} disabled={!file}>
          Apply edits & export PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Edited PDF ready (${result.pageCount} pages)`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, result.filename, "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-editor",
  name: "PDF Editor",
  category: "pdf",
  description:
    "Apply multiple edits at once: delete pages, rotate, add labels, watermark, and clean metadata.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf editor", "edit pdf offline", "modify pdf pages"],
  guide: {
    whatItDoes:
      "Chains multiple common edits cleanly in one pass so you don't need to re-save between tools.",
    steps: [
      "Drop your PDF document.",
      "Fill in only the edits you want (delete pages, rotation, page-1 stamp, watermark, metadata removal).",
      "Click Apply edits & export PDF and save.",
    ],
    tips: ["Leave optional text boxes blank to skip those steps safely."],
    goodToKnow: "Performs vector transformations without downgrading text legibility.",
  },
  component: View,
};

export default tool;
