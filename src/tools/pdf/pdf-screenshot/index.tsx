import { useEffect, useState } from "react";
import { assertPdfBytes, getPdfJs } from "../../../core/engines/pdfEngine";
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

export async function renderSinglePdfPageScreenshot(
  bytes: Uint8Array,
  pageNumber: number,
  scale = 2
): Promise<{ pngBytes: Uint8Array; width: number; height: number; previewUrl: string }> {
  assertPdfBytes(bytes);
  if (typeof document === "undefined") {
    throw new Error("Rendering a PDF screenshot requires a browser or desktop window.");
  }
  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const pdf = await pdfjs.getDocument({ data: copy, useWorkerFetch: false }).promise;
  if (pageNumber < 1 || pageNumber > pdf.numPages) {
    throw new Error(`Page ${pageNumber} is out of range (1-${pdf.numPages}).`);
  }
  const page = await pdf.getPage(pageNumber);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Render failed."))), "image/png");
  });
  return {
    pngBytes: new Uint8Array(await blob.arrayBuffer()),
    width: canvas.width,
    height: canvas.height,
    previewUrl: canvas.toDataURL("image/png"),
  };
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [pageNumber, setPageNumber] = useState("1");
  const [scale, setScale] = useState<"1.5" | "2" | "3">("2");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    pngBytes: Uint8Array;
    width: number;
    height: number;
    previewUrl: string;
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
  }, [file, pageNumber, scale]);

  const handleCapture = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const p = Math.max(1, Number(pageNumber) || 1);
      const res = await renderSinglePdfPageScreenshot(raw, p, Number(scale));
      setResult({
        ...res,
        filename: replaceExtension(file.name, "png", `-page-${p}`),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not capture PDF screenshot.");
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
              title="Drop a PDF page to capture as PNG"
              subtitle="Crisp high-DPI page screenshot"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".pdf"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="PAGE & CLARITY" />
          <label className="block text-xs font-medium text-[var(--text)]">
            Page number to capture
            <input
              type="number"
              min={1}
              value={pageNumber}
              onChange={(e) => setPageNumber(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <SegmentedChoice<"1.5" | "2" | "3">
            ariaLabel="Screenshot sharpness"
            value={scale}
            onChange={setScale}
            options={[
              { value: "1.5", label: "Standard (1.5×)" },
              { value: "2", label: "Retina (2×)" },
              { value: "3", label: "Print crisp (3×)" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleCapture()} loading={loading} disabled={!file}>
          Capture page screenshot
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Screenshot captured"
              detail={`${result.width} × ${result.height} PNG · ${formatBytes(result.pngBytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() => void saveOutputFile(result.pngBytes, result.filename, "image/png")}
            />
            <img
              src={result.previewUrl}
              alt="Captured PDF page"
              className="max-h-80 rounded-2xl border border-[var(--border)] bg-white p-1"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "pdf-screenshot",
  name: "PDF Screenshot",
  category: "pdf",
  description: "Capture any single PDF page as a sharp high-DPI PNG image without full conversion.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf screenshot", "snapshot pdf page", "capture one page pdf png"],
  guide: {
    whatItDoes:
      "Renders a single chosen page of your PDF at up to 3× scale directly into a crisp PNG screenshot.",
    steps: [
      "Drop a PDF document.",
      "Type the page number you want and pick Standard, Retina (2×), or Print crisp (3×).",
      "Click Capture page screenshot and save the PNG.",
    ],
    tips: [
      "Pair with Screenshot Studio or Rounded Corners immediately to dress up PDF cover previews.",
    ],
    goodToKnow: "Renders only the chosen page so huge 200-page PDFs snap fast.",
  },
  component: View,
};

export default tool;
