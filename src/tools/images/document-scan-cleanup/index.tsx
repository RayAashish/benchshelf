import { useEffect, useState } from "react";
import { cleanDocumentScan } from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
import { imagesToPdfBuffers } from "../../../core/engines/pdfEngine";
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
  BeforeAfterPreview,
  DropZone,
  FileCard,
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function DocumentScanCleanupView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [mode, setMode] = useState<"bw" | "grey" | "color">("bw");
  const [brightness, setBrightness] = useState<number>(12);
  const [contrast, setContrast] = useState<number>(1.4);
  const [rotationDeg, setRotationDeg] = useState<"0" | "90" | "180" | "270">("0");
  const [outputFormat, setOutputFormat] = useState<"pdf" | "png" | "jpg">("pdf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    previewBytes: Uint8Array;
    previewMime: string;
    outputBytes: Uint8Array;
    outputMime: string;
    filename: string;
    width: number;
    height: number;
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
  }, [file, mode, brightness, contrast, rotationDeg, outputFormat]);

  const handleClean = async () => {
    if (!file) {
      setError("Please choose a photo of a document or receipt first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const imgFmt = outputFormat === "png" ? "png" : "jpg";
      const cleaned = await cleanDocumentScan(inputBytes, file.name, {
        mode,
        brightness,
        contrast,
        rotationDeg: Number(rotationDeg) as 0 | 90 | 180 | 270,
        format: imgFmt,
      });

      if (outputFormat === "pdf") {
        const pdf = await imagesToPdfBuffers([{ bytes: cleaned.bytes, name: `scan.${imgFmt}` }], {
          pageSize: "a4",
          marginMm: 10,
        });
        setResult({
          beforeBytes: inputBytes,
          previewBytes: cleaned.bytes,
          previewMime: FORMAT_TO_MIME[cleaned.format],
          outputBytes: pdf.bytes,
          outputMime: "application/pdf",
          filename: replaceExtension(file.name, "pdf", "-clean-scan"),
          width: cleaned.width,
          height: cleaned.height,
        });
      } else {
        setResult({
          beforeBytes: inputBytes,
          previewBytes: cleaned.bytes,
          previewMime: FORMAT_TO_MIME[cleaned.format],
          outputBytes: cleaned.bytes,
          outputMime: FORMAT_TO_MIME[cleaned.format],
          filename: replaceExtension(file.name, cleaned.format, "-clean-scan"),
          width: cleaned.width,
          height: cleaned.height,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not clean document scan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR DOCUMENT PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a phone photo of a document"
              subtitle="Receipts, IDs, letters, or whiteboard notes"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="SCAN LOOK & OUTPUT" />
          <SegmentedChoice<"bw" | "grey" | "color">
            ariaLabel="Document cleanup look"
            value={mode}
            onChange={setMode}
            options={[
              { value: "bw", label: "Crisp B&W", hint: "Clean document ink" },
              { value: "grey", label: "Clean greyscale", hint: "Softer shading" },
              { value: "color", label: "Enhanced color", hint: "Keep stamps/ink" },
            ]}
          />

          <SegmentedChoice<"pdf" | "png" | "jpg">
            ariaLabel="Output format"
            value={outputFormat}
            onChange={setOutputFormat}
            options={[
              { value: "pdf", label: "A4 PDF" },
              { value: "png", label: "PNG image" },
              { value: "jpg", label: "JPG image" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                Straighten / Rotate
              </div>
              <SegmentedChoice<"0" | "90" | "180" | "270">
                ariaLabel="Rotate document"
                value={rotationDeg}
                onChange={setRotationDeg}
                options={[
                  { value: "0", label: "0°" },
                  { value: "90", label: "90° CW" },
                  { value: "180", label: "180°" },
                  { value: "270", label: "90° CCW" },
                ]}
              />
            </div>

            <div>
              <label htmlFor="scan-bright" className="mb-1 block text-xs text-[var(--muted)]">
                Brightness lift ({brightness >= 0 ? `+${brightness}` : brightness})
              </label>
              <input
                id="scan-bright"
                type="range"
                min={-30}
                max={40}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="scan-contrast" className="mb-1 block text-xs text-[var(--muted)]">
                Contrast ({contrast.toFixed(1)}×)
              </label>
              <input
                id="scan-contrast"
                type="range"
                min={1}
                max={2.4}
                step={0.1}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleClean()} loading={loading} disabled={!file}>
          Clean document scan
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. Clean ${outputFormat.toUpperCase()} ready`}
              detail={`${result.width} × ${result.height} · ${formatBytes(result.outputBytes.byteLength)}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.outputBytes, result.filename, result.outputMime)
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              afterBytes={result.previewBytes}
              afterMime={result.previewMime}
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "document-scan-cleanup",
  name: "Document scan cleanup",
  category: "images",
  description: "Brighten, rotate, and turn a phone photo of a document into a clean scan or PDF.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["scan", "document", "cleanup", "brighten", "whiteboard", "receipt", "bw", "pdf"],
  guide: {
    whatItDoes:
      "Removes dim shadows from phone photos of documents and saves a sharp black-and-white, greyscale, or colour scan or PDF.",
    steps: [
      "Drop a photo of your printed page, ID, or receipt in step 1.",
      "Pick Crisp B&W, Clean greyscale, or Enhanced color plus your output format (A4 PDF, PNG, or JPG).",
      "Adjust rotation or brightness under More options if needed, then press Clean document scan.",
    ],
    tips: [
      "Use Enhanced color when the page has blue pen signatures or coloured stamps.",
      "Save as A4 PDF when sending scanned forms or tax receipts.",
    ],
    goodToKnow: "Original photos stay untouched; processing happens completely on your computer.",
  },
  component: DocumentScanCleanupView,
};

export default tool;
