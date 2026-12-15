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
      const res = await renderPdfToImages(raw, "png", Number(scale));
      setResult({
        bytes: res.outputBytes,
        isZip: res.isZip,
        pageCount: res.pageCount,
        previewDataUrl: res.previewDataUrl,
        filename: replaceExtension(file.name, res.isZip ? "zip" : "png"),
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
          Render PNGs
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Rendered ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`}
              detail={`${result.isZip ? "ZIP bundle" : "PNG"} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel={result.isZip ? "Save ZIP" : `Save PNG`}
              onAction={() =>
                void saveOutputFile(
                  result.bytes,
                  result.filename,
                  result.isZip ? "application/zip" : "image/png"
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
  id: "pdf-to-png",
  name: "PDF To PNG",
  category: "pdf",
  description: "Export PDF pages into lossless crisp PNG graphics or a ZIP bundle.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf to png", "render pdf as png", "lossless pdf page png"],
  guide: {
    whatItDoes:
      "Rasterizes PDF diagrams, certificates, or slides into lossless PNGs without JPG text haloing.",
    steps: [
      "Drop a PDF document.",
      "Pick screen or crisp print resolution scale.",
      "Click Render PNGs and save.",
    ],
    tips: ["Use 2.5× scale when turning diagrams into slide graphics."],
    goodToKnow: "Every page renders completely offline via bundled pdf.js.",
  },
  component: View,
};

export default tool;
