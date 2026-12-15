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
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [scale, setScale] = useState<"1.5" | "2" | "2.5">("1.5");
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
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, scale]);

  const handleRender = async () => {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const res = await renderPdfToImages(raw, "jpg", Number(scale));
      setResult({
        bytes: res.outputBytes,
        isZip: res.isZip,
        pageCount: res.pageCount,
        previewDataUrl: res.previewDataUrl,
        filename: replaceExtension(file.name, res.isZip ? "zip" : "jpg"),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render PDF pages.");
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
              title="Drop a PDF to export"
              subtitle="Converts locally without uploading pages"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="RESOLUTION" />
          <SegmentedChoice<"1.5" | "2" | "2.5">
            ariaLabel="Render resolution"
            value={scale}
            onChange={setScale}
            options={[
              { value: "1.5", label: "Standard (1.5×)" },
              { value: "2", label: "Crisp (2×)" },
              { value: "2.5", label: "High-DPI (2.5×)" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleRender()} loading={loading} disabled={!file}>
          Render JPGs
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Rendered ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`}
              detail={`${result.isZip ? "ZIP bundle" : "JPG"} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel={result.isZip ? "Save ZIP" : `Save JPG`}
              onAction={() =>
                void saveOutputFile(
                  result.bytes,
                  result.filename,
                  result.isZip ? "application/zip" : "image/jpeg"
                )
              }
            />
            {result.previewDataUrl && (
              <img
                src={result.previewDataUrl}
                alt="First page preview"
                className="max-h-72 rounded-2xl border border-[var(--border)] bg-white p-1"
              />
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-to-jpg",
  name: "PDF To JPG",
  category: "pdf",
  description:
    "Render each page of a PDF into crisp JPG photos (or a ZIP archive for multi-page PDFs).",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf to jpg", "pdf to jpeg", "save pdf pages as jpg"],
  guide: {
    whatItDoes: "Renders PDF pages at crisp high resolution offline into JPG photos.",
    steps: [
      "Drop a PDF file.",
      "Choose crispness scale (1.5× screen or 2.5× high-DPI).",
      "Click Render JPGs and save the image or ZIP.",
    ],
    tips: ["Single-page PDFs download directly as one JPG without extra unzipping."],
    goodToKnow: "Transparent areas composite onto clean white automatically.",
  },
  component: View,
};

export default tool;
