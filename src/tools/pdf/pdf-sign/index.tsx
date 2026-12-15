import { useEffect, useRef, useState } from "react";
import { annotateSignOrRedactPdf } from "../../../core/engines/pdfAdvancedEngine";
import { encodeRgbaToImageBytes } from "../../../core/engines/imageEffectsEngine";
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [pdfFile, setPdfFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [sigImageFile, setSigImageFile] = useState<ToolboxFile | null>(null);
  const [pageNum, setPageNum] = useState("1");
  const [xPt, setXPt] = useState("72");
  const [yPt, setYPt] = useState("120");
  const [widthPt, setWidthPt] = useState("160");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [result, setResult] = useState<{ bytes: Uint8Array; filename: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setPdfFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [pdfFile, sigImageFile, pageNum, xPt, yPt, widthPt]);

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setResult(null);
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handleSign = async () => {
    if (!pdfFile) {
      setError("Please select a PDF to sign first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      let sigBytes: Uint8Array;
      if (sigImageFile) {
        sigBytes = await readToolboxFileBytes(sigImageFile);
      } else if (hasDrawn && canvasRef.current) {
        const c = canvasRef.current;
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("Signature pad unavailable.");
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        sigBytes = await encodeRgbaToImageBytes(imgData.data, c.width, c.height, "png");
      } else {
        throw new Error(
          "Please draw your signature in the pad or upload a transparent PNG signature."
        );
      }

      const rawPdf = await readToolboxFileBytes(pdfFile);
      const w = Math.max(40, Math.min(400, Number(widthPt) || 160));
      const h = Math.round(w * 0.38);
      const out = await annotateSignOrRedactPdf(rawPdf, [
        {
          type: "image",
          pageOneBased: Math.max(1, Number(pageNum) || 1),
          xPt: Math.max(0, Number(xPt) || 72),
          yPt: Math.max(0, Number(yPt) || 120),
          widthPt: w,
          heightPt: h,
          imageBytes: sigBytes,
        },
      ]);
      setResult({ bytes: out.bytes, filename: replaceExtension(pdfFile.name, "pdf", "-signed") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PDF" />
          {!pdfFile ? (
            <DropZone
              compact
              accept={[".pdf"]}
              title="Drop a PDF to sign"
              subtitle="Signed locally without third-party servers"
              onFilesSelected={(files) => files[0] && setPdfFile(files[0])}
            />
          ) : (
            <FileCard file={pdfFile} accept={[".pdf"]} onReplace={setPdfFile} />
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <StepLabel step={2} label="DRAW SIGNATURE OR UPLOAD PNG" />
            <button
              type="button"
              onClick={clearPad}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--muted)]"
            >
              Clear pad
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={480}
            height={180}
            aria-label="Handwritten signature drawing pad"
            onPointerDown={(e) => {
              drawingRef.current = true;
              const ctx = canvasRef.current?.getContext("2d");
              if (!ctx) return;
              const p = getPos(e);
              ctx.strokeStyle = "#111827";
              ctx.lineWidth = 3.5;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              const ctx = canvasRef.current?.getContext("2d");
              if (!ctx) return;
              const p = getPos(e);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
              setHasDrawn(true);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="w-full touch-none rounded-2xl border border-dashed border-[var(--input-border)] bg-white"
          />
          {!sigImageFile ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg"]}
              title="Or drop an existing signature PNG/JPG"
              subtitle="Overrides the pad above when provided"
              onFilesSelected={(files) => files[0] && setSigImageFile(files[0])}
            />
          ) : (
            <FileCard
              file={sigImageFile}
              accept={[".png", ".jpg", ".jpeg"]}
              onReplace={setSigImageFile}
            />
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="text-xs font-medium text-[var(--text)]">
              Page #
              <input
                type="number"
                min={1}
                value={pageNum}
                onChange={(e) => setPageNum(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              X from left (pt)
              <input
                type="number"
                min={0}
                value={xPt}
                onChange={(e) => setXPt(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Y from bottom (pt)
              <input
                type="number"
                min={0}
                value={yPt}
                onChange={(e) => setYPt(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Width (pt)
              <input
                type="number"
                min={40}
                max={400}
                value={widthPt}
                onChange={(e) => setWidthPt(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--input-border)] bg-[var(--surface)] px-2 text-sm"
              />
            </label>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleSign()} loading={loading} disabled={!pdfFile}>
          Sign PDF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline="Signature placed on PDF"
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
  id: "pdf-sign",
  name: "PDF Sign",
  category: "pdf",
  description:
    "Draw your signature or drop a transparent signature PNG directly onto any PDF offline.",
  status: "ready",
  accepts: [".pdf"],
  keywords: ["pdf sign", "sign pdf offline", "handwritten signature pdf", "esign offline"],
  guide: {
    whatItDoes:
      "Lets you sketch a crisp signature on the pad (or drop a PNG from Signature Extractor) and embeds it onto your chosen page and coordinates.",
    steps: [
      "Drop the PDF contract or form.",
      "Sign inside the drawing pad or attach your PNG signature and choose page, X, and Y position.",
      "Click Sign PDF and save.",
    ],
    tips: [
      "Run PDF Flatten (Rasterize mode) afterwards so recipients cannot move the embedded signature image.",
    ],
    goodToKnow:
      "72 points equals 1 inch; X and Y measure upward from the bottom-left corner of the page.",
  },
  component: View,
};

export default tool;
