import { useEffect, useState } from "react";
import { cleanSignatureImage } from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME } from "../../../core/engines/imageEngine";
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

function SignatureResizerView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [widthPx, setWidthPx] = useState<number>(300);
  const [heightPx, setHeightPx] = useState<number>(120);
  const [whitenThreshold, setWhitenThreshold] = useState<number>(175);
  const [inkContrast, setInkContrast] = useState<number>(1.8);
  const [maxKb, setMaxKb] = useState<number>(20);
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    width: number;
    height: number;
    format: "jpg" | "png";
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
  }, [file, widthPx, heightPx, whitenThreshold, inkContrast, maxKb, format]);

  const handleProcess = async () => {
    if (!file) {
      setError("Please choose a photo of your signature first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await cleanSignatureImage(inputBytes, file.name, {
        whitenThreshold,
        inkContrast,
        widthPx,
        heightPx,
        dpi: 300,
        maxBytes: maxKb > 0 ? maxKb * 1024 : undefined,
        format,
      });
      setResult({
        beforeBytes: inputBytes,
        bytes: out.bytes,
        width: out.width,
        height: out.height,
        format: out.format === "png" ? "png" : "jpg",
        filename: replaceExtension(file.name, out.format, "-signature"),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not prepare signature image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR SIGNATURE PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a signature photo here"
              subtitle="Signed on plain white paper"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="EXACT SIZE & KB LIMIT" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sig-w" className="mb-1 block text-xs text-[var(--muted)]">
                Width (px)
              </label>
              <input
                id="sig-w"
                type="number"
                min={40}
                value={widthPx}
                onChange={(e) => setWidthPx(Math.max(40, Number(e.target.value) || 300))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sig-h" className="mb-1 block text-xs text-[var(--muted)]">
                Height (px)
              </label>
              <input
                id="sig-h"
                type="number"
                min={20}
                value={heightPx}
                onChange={(e) => setHeightPx(Math.max(20, Number(e.target.value) || 120))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sig-kb" className="mb-1 block text-xs text-[var(--muted)]">
                Under (KB, 0 = none)
              </label>
              <input
                id="sig-kb"
                type="number"
                min={0}
                value={maxKb}
                onChange={(e) => setMaxKb(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </div>
          </div>

          <SegmentedChoice<"jpg" | "png">
            ariaLabel="Output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpg", label: "JPG (Standard for portals)" },
              { value: "png", label: "PNG" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <div>
              <label htmlFor="sig-thresh" className="mb-1 block text-xs text-[var(--muted)]">
                Paper whitening ({whitenThreshold})
              </label>
              <input
                id="sig-thresh"
                type="range"
                min={110}
                max={235}
                value={whitenThreshold}
                onChange={(e) => setWhitenThreshold(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
            <div>
              <label htmlFor="sig-ink" className="mb-1 block text-xs text-[var(--muted)]">
                Ink darkness boost ({inkContrast.toFixed(1)}×)
              </label>
              <input
                id="sig-ink"
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={inkContrast}
                onChange={(e) => setInkContrast(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleProcess()} loading={loading} disabled={!file}>
          Clean &amp; resize signature
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. ${result.width} × ${result.height} px`}
              detail={`${formatBytes(result.bytes.byteLength)}${maxKb > 0 ? ` (under ${maxKb} KB limit)` : ""}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "signature-resizer",
  name: "Signature resizer",
  category: "images",
  description:
    "Clean a signature background to crisp white, resize to exact pixels, and fit a KB limit.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["signature", "sign", "white background", "resize", "kb", "exam", "form"],
  guide: {
    whatItDoes:
      "Turns a phone photo of your signature into a crisp white-background image sized for application forms.",
    steps: [
      "Crop tightly around your signature if needed, then drop it in step 1.",
      "Set the required width, height, and optional KB limit (such as 20 KB).",
      "Press Clean & resize signature and check the preview before saving.",
    ],
    tips: [
      "Sign with black or dark blue pen on unlined white paper in bright even light.",
      "Lower Paper whitening under More options if shadows still show on the page.",
    ],
    goodToKnow:
      "Runs completely on your computer; your signature never touches any external server.",
  },
  component: SignatureResizerView,
};

export default tool;
