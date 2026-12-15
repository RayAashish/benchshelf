import { useEffect, useState } from "react";
import {
  readImageDimensionsFromHeader,
  readImageDpi,
  setImageDpi,
} from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME, type ImageFormat } from "../../../core/engines/imageEngine";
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

function SetDpiView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [dpi, setDpi] = useState<number>(300);
  const [mode, setMode] = useState<"metadata" | "resample">("metadata");
  const [detectedInfo, setDetectedInfo] = useState<{
    width: number;
    height: number;
    dpi: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    width: number;
    height: number;
    dpi: number;
    format: ImageFormat;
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
  }, [file, dpi, mode]);

  useEffect(() => {
    if (!file) {
      setDetectedInfo(null);
      return;
    }
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const dims = readImageDimensionsFromHeader(bytes);
        const currentDpi = readImageDpi(bytes);
        if (dims) {
          setDetectedInfo({ width: dims.width, height: dims.height, dpi: currentDpi });
        }
      } catch {
        setDetectedInfo(null);
      }
    })();
  }, [file]);

  const handleApply = async () => {
    if (!file) {
      setError("Please choose an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await setImageDpi(inputBytes, file.name, {
        dpi,
        resample: mode === "resample",
        oldDpi: detectedInfo?.dpi ?? 72,
      });
      setResult({
        bytes: out.bytes,
        width: out.width,
        height: out.height,
        dpi: out.dpi,
        format: out.format,
        filename: replaceExtension(file.name, out.format, `-${out.dpi}dpi`),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not update DPI for that image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="YOUR IMAGE"
            rightSlot={
              detectedInfo ? (
                <span className="text-xs text-[var(--muted)]">
                  {detectedInfo.width} × {detectedInfo.height} px · Current DPI:{" "}
                  {detectedInfo.dpi ?? "Unspecified (72)"}
                </span>
              ) : undefined
            }
          />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a JPG or PNG here"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="TARGET DPI" />
          <div className="flex flex-wrap items-center gap-2">
            {[72, 150, 300, 600].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDpi(preset)}
                className={`min-h-[44px] cursor-pointer rounded-xl border px-4 text-sm font-medium transition-colors ${
                  dpi === preset
                    ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-tint-text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {preset} DPI
              </button>
            ))}
            <input
              type="number"
              aria-label="Custom DPI"
              min={1}
              max={2400}
              value={dpi}
              onChange={(e) => setDpi(Math.max(1, Math.min(2400, Number(e.target.value) || 300)))}
              className="min-h-[44px] w-24 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>

          <SegmentedChoice<"metadata" | "resample">
            ariaLabel="DPI mode"
            value={mode}
            onChange={setMode}
            options={[
              {
                value: "metadata",
                label: "Metadata only",
                hint: "Keep exact pixel dimensions",
              },
              {
                value: "resample",
                label: "Resample pixels",
                hint: "Scale pixels to new DPI",
              },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Set DPI to {dpi}
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Done. ${result.dpi} DPI saved (${result.width} × ${result.height} px)`}
            detail={formatBytes(result.bytes.byteLength)}
            actionLabel="Save"
            onAction={() =>
              void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "set-dpi",
  name: "Set DPI",
  category: "images",
  description:
    "Change an image's DPI header without resampling, or resample pixels to the new DPI.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png"],
  keywords: ["dpi", "ppi", "300", "resolution", "print", "metadata", "form", "header"],
  guide: {
    whatItDoes:
      "Updates the dots-per-inch (DPI) metadata of JPG and PNG files for printing and application portals.",
    steps: [
      "Drop your JPG or PNG in step 1.",
      "Pick a preset like 300 DPI or type a custom DPI value.",
      "Choose Metadata only (no pixel blur/loss) or Resample pixels, then save.",
    ],
    tips: [
      "Most portals asking for '200 DPI' or '300 DPI' only check the image header — Metadata only is lossless and instant.",
    ],
    goodToKnow: "Writes standard JFIF APP0 density tags for JPG and pHYs chunks for PNG locally.",
  },
  component: SetDpiView,
};

export default tool;
