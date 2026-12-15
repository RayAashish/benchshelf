import { useEffect, useState } from "react";
import {
  annotateSignOrRedactPdf,
  flattenOrRasterizePdf,
} from "../../../core/engines/pdfAdvancedEngine";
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

interface PdfRedactRect {
  page: number;
  xPt: number;
  yPt: number;
  widthPt: number;
  heightPt: number;
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [rects, setRects] = useState<PdfRedactRect[]>([
    { page: 1, xPt: 72, yPt: 650, widthPt: 220, heightPt: 28 },
  ]);
  const [rasterizeFlatten, setRasterizeFlatten] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    filename: string;
    permanent: boolean;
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
  }, [file, rects, rasterizeFlatten]);

  const handleRedact = async () => {
    if (!file) {
      setError("Please select a PDF document first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const stamped = await annotateSignOrRedactPdf(
        raw,
        rects.map((r) => ({
          type: "redact",
          pageOneBased: r.page,
          xPt: r.xPt,
          yPt: r.yPt,
          widthPt: r.widthPt,
          heightPt: r.heightPt,
        }))
      );
      const finalOut = rasterizeFlatten
        ? await flattenOrRasterizePdf(stamped.bytes, true)
        : stamped;
      setResult({
        bytes: finalOut.bytes,
        filename: replaceExtension(file.name, "pdf", "-redacted"),
        permanent: rasterizeFlatten,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not redact PDF.");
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
              title="Drop a PDF to redact"
              subtitle="Burns out underlying text permanently"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <StepLabel step={2} label="BLACKOUT BOXES (POINTS FROM BOTTOM-LEFT)" />
            <button
              type="button"
              onClick={() =>
                setRects((prev) => [
                  ...prev,
                  { page: 1, xPt: 72, yPt: 580, widthPt: 220, heightPt: 28 },
                ])
              }
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text)]"
            >
              + Add box
            </button>
          </div>
          {rects.map((r, i) => (
            <div
              key={i}
              className="grid grid-cols-6 items-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs"
            >
              <label>
                Page
                <input
                  type="number"
                  min={1}
                  value={r.page}
                  onChange={(e) =>
                    setRects((p) =>
                      p.map((it, idx) => (idx === i ? { ...it, page: Number(e.target.value) } : it))
                    )
                  }
                  className="mt-1 h-9 w-full rounded border border-[var(--input-border)] bg-[var(--bg)] px-2"
                />
              </label>
              <label>
                X (pt)
                <input
                  type="number"
                  value={r.xPt}
                  onChange={(e) =>
                    setRects((p) =>
                      p.map((it, idx) => (idx === i ? { ...it, xPt: Number(e.target.value) } : it))
                    )
                  }
                  className="mt-1 h-9 w-full rounded border border-[var(--input-border)] bg-[var(--bg)] px-2"
                />
              </label>
              <label>
                Y (pt)
                <input
                  type="number"
                  value={r.yPt}
                  onChange={(e) =>
                    setRects((p) =>
                      p.map((it, idx) => (idx === i ? { ...it, yPt: Number(e.target.value) } : it))
                    )
                  }
                  className="mt-1 h-9 w-full rounded border border-[var(--input-border)] bg-[var(--bg)] px-2"
                />
              </label>
              <label>
                Width
                <input
                  type="number"
                  value={r.widthPt}
                  onChange={(e) =>
                    setRects((p) =>
                      p.map((it, idx) =>
                        idx === i ? { ...it, widthPt: Number(e.target.value) } : it
                      )
                    )
                  }
                  className="mt-1 h-9 w-full rounded border border-[var(--input-border)] bg-[var(--bg)] px-2"
                />
              </label>
              <label>
                Height
                <input
                  type="number"
                  value={r.heightPt}
                  onChange={(e) =>
                    setRects((p) =>
                      p.map((it, idx) =>
                        idx === i ? { ...it, heightPt: Number(e.target.value) } : it
                      )
                    )
                  }
                  className="mt-1 h-9 w-full rounded border border-[var(--input-border)] bg-[var(--bg)] px-2"
                />
              </label>
              <button
                type="button"
                onClick={() => setRects((p) => p.filter((_, idx) => idx !== i))}
                disabled={rects.length <= 1}
                className="h-9 rounded border border-[var(--border)] px-2 disabled:opacity-40"
              >
                Remove
              </button>
            </div>
          ))}
          <label className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={rasterizeFlatten}
              onChange={(e) => setRasterizeFlatten(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong>Flatten pages securely (strongly recommended)</strong>
              <span className="block text-xs text-[var(--muted)]">
                Converts each redacted page to flat artwork so hidden text underneath cannot be
                copied out.
              </span>
            </span>
          </label>
        </div>

        <PrimaryButton onClick={() => void handleRedact()} loading={loading} disabled={!file}>
          Redact PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={
              result.permanent ? "Permanently redacted PDF" : "Blackout bars placed (overlay only)"
            }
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
  id: "pdf-redact",
  name: "Redact PDF (secure)",
  category: "pdf",
  description:
    "Cover sensitive sections in solid black boxes and rasterize pages permanently offline.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["redact pdf", "secure pdf blackout", "censor pdf permanently"],
  guide: {
    whatItDoes:
      "Draws opaque black rectangles over specified page coordinates and optionally rasterizes pages so underlying text streams disappear completely.",
    steps: [
      "Drop the PDF document.",
      "Set page and coordinate rectangles covering private details.",
      "Keep 'Flatten pages securely' checked, click Redact PDF, and inspect the saved file carefully.",
    ],
    tips: [
      "Always inspect the saved redacted file with text selection to confirm hidden data cannot be highlighted.",
    ],
    goodToKnow:
      "Unchecking rasterize leaves an opaque overlay box only while vector text beneath still exists in the PDF stream.",
  },
  component: View,
};

export default tool;
