import { useEffect, useState } from "react";
import { renderPdfToImages } from "../../../core/engines/pdfEngine";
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

function PdfToImagesView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [scale, setScale] = useState<"1" | "1.5" | "2">("1.5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    isZip: boolean;
    pageCount: number;
    filename: string;
    previewDataUrl?: string;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, format, scale]);

  const handleConvert = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const pdfBytes = await readToolboxFileBytes(file);
      const rendered = await renderPdfToImages(pdfBytes, format, Number(scale));
      setResult({
        bytes: rendered.outputBytes,
        isZip: rendered.isZip,
        pageCount: rendered.pageCount,
        filename: rendered.isZip
          ? replaceExtension(file.name, "zip", "-pages")
          : replaceExtension(file.name, format, "-page-1"),
        previewDataUrl: rendered.previewDataUrl,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not convert that PDF to images.");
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
              subtitle="Each page becomes an image file"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="IMAGE FORMAT" />
          <SegmentedChoice<"png" | "jpg">
            ariaLabel="Output image format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "png", label: "PNG (sharp text)" },
              { value: "jpg", label: "JPG (smaller)" },
            ]}
          />
        </div>

        <MoreOptions>
          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
              Resolution
            </div>
            <SegmentedChoice<"1" | "1.5" | "2">
              ariaLabel="Render resolution"
              value={scale}
              onChange={setScale}
              options={[
                { value: "1", label: "Standard (1×)" },
                { value: "1.5", label: "Crisp (1.5×)" },
                { value: "2", label: "High (2×)" },
              ]}
            />
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleConvert()} loading={loading} disabled={!file}>
          Convert to images
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. Rendered ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`}
              detail={`${result.isZip ? "Packed as ZIP · " : ""}${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(
                  result.bytes,
                  result.filename,
                  result.isZip ? "application/zip" : format === "jpg" ? "image/jpeg" : "image/png"
                )
              }
            />
            {result.previewDataUrl && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="mb-2 text-xs font-medium text-[var(--muted)]">Page 1 preview</p>
                <img
                  src={result.previewDataUrl}
                  alt="First rendered PDF page"
                  className="max-h-64 w-auto rounded-lg border border-[var(--border)]"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-to-images",
  name: "PDF to Images",
  category: "images",
  description: "Save every page of a PDF as a PNG or JPG image.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf", "images", "png", "jpg", "render", "export", "pages"],
  guide: {
    whatItDoes:
      "Renders every page of a PDF locally as PNG or JPG images (or a ZIP archive for multi-page PDFs).",
    steps: [
      "Drop a PDF file in step 1.",
      "Pick PNG (crisp text) or JPG (smaller size) and zoom scale.",
      "Press Render pages and save.",
    ],
    tips: ["Multi-page PDFs pack automatically into a tidy ZIP of numbered pages."],
    goodToKnow: "Renders locally using the bundled offline pdf.js engine.",
  },

  component: PdfToImagesView,
};

export default tool;
