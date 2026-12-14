import { useEffect, useState } from "react";
import { detectImageFormat, processImage } from "../../../core/engines/imageEngine";
import { imagesToPdfBuffers } from "../../../core/engines/pdfEngine";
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
  MultiFileList,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function ImagesToPdfView() {
  const { consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const initial = consumePendingFile();
    return initial ? [initial] : [];
  });
  const [pageSize, setPageSize] = useState<"fit" | "a4" | "letter">("a4");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files, pageSize]);

  const handleConvert = async () => {
    if (files.length === 0) {
      setError("Please add at least one image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const prepared = await Promise.all(
        files.map(async (f) => {
          const bytes = await readToolboxFileBytes(f);
          const fmt = detectImageFormat(bytes, f.name);
          if (fmt && fmt !== "jpg" && fmt !== "png") {
            const converted = await processImage(bytes, f.name, {
              operation: "convert",
              format: "png",
            });
            return { bytes: converted.bytes, name: f.name };
          }
          return { bytes, name: f.name };
        })
      );
      const out = await imagesToPdfBuffers(prepared, pageSize);
      setResult(out);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not create PDF from those images.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGES" />
          {files.length === 0 ? (
            <DropZone
              compact
              multiple
              accept={tool.accepts}
              title="Drop photos or scans here"
              subtitle="Supports JPG, PNG, and WebP"
              buttonLabel="Choose images"
              onFilesSelected={(selected) => setFiles(selected)}
            />
          ) : (
            <MultiFileList
              files={files}
              onChange={setFiles}
              accept={tool.accepts}
              addLabel="Add another image"
            />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PAGE SIZE" />
          <SegmentedChoice<"fit" | "a4" | "letter">
            ariaLabel="PDF page size"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: "a4", label: "A4" },
              { value: "letter", label: "US Letter" },
              { value: "fit", label: "Fit image" },
            ]}
          />
        </div>

        <PrimaryButton
          onClick={() => void handleConvert()}
          loading={loading}
          disabled={files.length === 0}
        >
          Create PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. Created ${result.pageCount}-page PDF`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save PDF"
            onAction={() => void saveOutputFile(result.bytes, "images.pdf", "application/pdf")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "images-to-pdf",
  name: "Images to PDF",
  category: "pdf",
  description: "Combine one or more photos into a neat multi-page PDF.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["images", "jpg", "png", "pdf", "combine", "photos", "scan"],
  component: ImagesToPdfView,
};

export default tool;
