import { useEffect, useState } from "react";
import {
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
  redactBoxesInRgba,
} from "../../../core/engines/imageEffectsEngine";
import { detectSensitiveBoxesOffline } from "../../../core/engines/ocrEngine";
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
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export interface RedactBox {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [boxes, setBoxes] = useState<RedactBox[]>([
    { id: "manual-1", label: "Manual box 1", x: 24, y: 24, width: 200, height: 48 },
  ]);
  const [mode, setMode] = useState<"solid" | "pixelate">("solid");
  const [scanningOcr, setScanningOcr] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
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
    setOcrStatus(null);
  }, [file]);

  const handleAutoDetect = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setScanningOcr(true);
    setError(null);
    setOcrStatus(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const found = await detectSensitiveBoxesOffline(raw, "eng");
      if (found.length === 0) {
        setOcrStatus("No email addresses or 4+ digit numbers detected automatically.");
      } else {
        setBoxes(
          found.map((b, i) => ({
            id: `ocr-${i}`,
            label: `${b.kind}: ${b.text}`,
            x: Math.round(b.x),
            y: Math.round(b.y),
            width: Math.round(b.width),
            height: Math.round(b.height),
          }))
        );
        setOcrStatus(
          `Found ${found.length} sensitive text region${found.length === 1 ? "" : "s"} offline.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not scan image with OCR.");
    } finally {
      setScanningOcr(false);
    }
  };

  const handleApply = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const redacted = redactBoxesInRgba(decoded.rgba, decoded.width, decoded.height, boxes, mode);
      const outBytes = await encodeRgbaToImageBytes(redacted, decoded.width, decoded.height, "png");
      setResult({
        beforeBytes: raw,
        bytes: outBytes,
        filename: replaceExtension(file.name, "png", "-redacted"),
        width: decoded.width,
        height: decoded.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not redact image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR SCREENSHOT OR DOCUMENT PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop an image to redact"
              subtitle="Permanent blackout or mosaic pixels offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StepLabel step={2} label="REDACTION REGIONS" />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!file || scanningOcr}
                onClick={() => void handleAutoDetect()}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)] disabled:opacity-50"
              >
                {scanningOcr ? "Scanning offline…" : "Auto-detect emails & numbers"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setBoxes((prev) => [
                    ...prev,
                    {
                      id: `manual-${Date.now()}`,
                      label: `Box ${prev.length + 1}`,
                      x: 40,
                      y: 40 + prev.length * 48,
                      width: 220,
                      height: 44,
                    },
                  ])
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                + Add box
              </button>
            </div>
          </div>

          {ocrStatus && (
            <p className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--muted)]">
              {ocrStatus}
            </p>
          )}

          <SegmentedChoice<"solid" | "pixelate">
            ariaLabel="Redaction style"
            value={mode}
            onChange={setMode}
            options={[
              { value: "solid", label: "Solid black bar", hint: "Safest blackout" },
              { value: "pixelate", label: "Pixel mosaic", hint: "Censored blocks" },
            ]}
          />

          <div className="space-y-2">
            {boxes.map((b, idx) => (
              <div
                key={b.id}
                className="grid grid-cols-5 items-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs"
              >
                <label className="text-[var(--muted)]">
                  X
                  <input
                    type="number"
                    value={b.x}
                    onChange={(e) =>
                      setBoxes((prev) =>
                        prev.map((item, j) =>
                          j === idx ? { ...item, x: Number(e.target.value) } : item
                        )
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-2 text-[var(--text)]"
                  />
                </label>
                <label className="text-[var(--muted)]">
                  Y
                  <input
                    type="number"
                    value={b.y}
                    onChange={(e) =>
                      setBoxes((prev) =>
                        prev.map((item, j) =>
                          j === idx ? { ...item, y: Number(e.target.value) } : item
                        )
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-2 text-[var(--text)]"
                  />
                </label>
                <label className="text-[var(--muted)]">
                  Width
                  <input
                    type="number"
                    value={b.width}
                    onChange={(e) =>
                      setBoxes((prev) =>
                        prev.map((item, j) =>
                          j === idx ? { ...item, width: Number(e.target.value) } : item
                        )
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-2 text-[var(--text)]"
                  />
                </label>
                <label className="text-[var(--muted)]">
                  Height
                  <input
                    type="number"
                    value={b.height}
                    onChange={(e) =>
                      setBoxes((prev) =>
                        prev.map((item, j) =>
                          j === idx ? { ...item, height: Number(e.target.value) } : item
                        )
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-[var(--input-border)] bg-[var(--bg)] px-2 text-[var(--text)]"
                  />
                </label>
                <button
                  type="button"
                  aria-label={`Remove ${b.label}`}
                  onClick={() => setBoxes((prev) => prev.filter((_, j) => j !== idx))}
                  className="h-9 rounded-lg border border-[var(--border)] px-2 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <PrimaryButton
          onClick={() => void handleApply()}
          loading={loading}
          disabled={!file || boxes.length === 0}
        >
          Redact and export PNG
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Redacted ${boxes.length} region${boxes.length === 1 ? "" : "s"}`}
              detail={`${result.width} × ${result.height} PNG · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() => void saveOutputFile(result.bytes, result.filename, "image/png")}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/png"}
              afterBytes={result.bytes}
              afterMime="image/png"
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-redact",
  name: "Image Redact",
  category: "images",
  description: "Permanently black out sensitive regions or auto-detect emails and numbers offline.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: [
    "image redact",
    "black out screenshot",
    "hide email number",
    "ocr redact",
    "censor text",
  ],
  guide: {
    whatItDoes:
      "Replaces chosen rectangular regions with solid black pixels (or coarse mosaic blocks), with optional offline OCR detection for emails and multi-digit numbers.",
    steps: [
      "Drop a screenshot or document photo.",
      "Click Auto-detect emails & numbers or adjust rectangular box coordinates manually.",
      "Click Redact and export PNG and check the preview before saving.",
    ],
    tips: [
      "Solid black bars are irreversible and safer than blur or light mosaic over typed characters.",
    ],
    goodToKnow:
      "Always inspect the exported preview closely after OCR auto-detection to make sure every sensitive character is covered.",
  },
  component: View,
};

export default tool;
