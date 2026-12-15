import { useEffect, useState } from "react";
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
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function PdfRotateView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [angle, setAngle] = useState<"90" | "180" | "270">("90");
  const [pageRange, setPageRange] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    filename: string;
    rotatedCount: number;
    totalPages: number;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, angle, pageRange]);

  const handleRotate = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bytes = await readToolboxFileBytes(file);
      const out = await rotatePdfBuffer(bytes, Number(angle) as 90 | 180 | 270, pageRange);
      setResult({
        bytes: out.bytes,
        filename: replaceExtension(file.name, "pdf", "-rotated"),
        rotatedCount: out.rotatedCount,
        totalPages: out.totalPages,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not rotate that PDF.");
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
              title="Drop a PDF here"
              subtitle="Turn sideways or upside-down pages upright"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="ROTATION" />
          <SegmentedChoice<"90" | "180" | "270">
            ariaLabel="PDF rotation angle"
            value={angle}
            onChange={setAngle}
            options={[
              { value: "90", label: "90° Right" },
              { value: "270", label: "90° Left" },
              { value: "180", label: "180°" },
            ]}
          />
        </div>

        <MoreOptions>
          <div>
            <label
              htmlFor="rotate-pages-input"
              className="mb-1.5 block text-sm font-medium text-[var(--text)]"
            >
              Only specific pages (optional, e.g. 1, 3-5)
            </label>
            <input
              id="rotate-pages-input"
              type="text"
              value={pageRange}
              onChange={(e) => setPageRange(e.target.value)}
              placeholder="Leave blank to rotate all pages"
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
            />
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleRotate()} loading={loading} disabled={!file}>
          Rotate PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Rotated ${result.rotatedCount} of ${result.totalPages} pages`}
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
  id: "pdf-rotate",
  name: "Rotate PDF",
  category: "pdf",
  description: "Turn sideways or upside-down PDF pages upright.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "rotate", "turn", "orientation", "pages"],
  guide: {
    whatItDoes: "Rotates all pages or specific page ranges of a PDF by 90°, 180°, or 270°.",
    steps: [
      "Drop your PDF in step 1.",
      "Pick a rotation direction and optional page range (like 1-3, 5).",
      "Press Rotate PDF and save.",
    ],
    tips: ["Leave the page range blank to fix every page in the PDF at once."],
    goodToKnow: "Original PDF remains untouched on disk.",
  },

  component: PdfRotateView,
};

export default tool;
