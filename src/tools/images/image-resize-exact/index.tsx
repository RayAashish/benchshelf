import { useEffect, useState } from "react";
import {
  convertPhysicalToPixels,
  readImageDimensionsFromHeader,
  resizeImageExact,
  type FitMode,
  type PhysicalUnit,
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

function ImageResizeExactView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [unit, setUnit] = useState<PhysicalUnit>("px");
  const [widthVal, setWidthVal] = useState<number>(600);
  const [heightVal, setHeightVal] = useState<number>(600);
  const [dpi, setDpi] = useState<number>(300);
  const [lockAspect, setLockAspect] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [fitMode, setFitMode] = useState<FitMode>("fill");
  const [format, setFormat] = useState<ImageFormat>("jpg");
  const [quality, setQuality] = useState<number>(90);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    width: number;
    height: number;
    dpi: number;
    filename: string;
    mime: string;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    if (!file) return;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const dims = readImageDimensionsFromHeader(bytes);
        if (dims && dims.width > 0 && dims.height > 0) {
          setAspectRatio(dims.width / dims.height);
        }
      } catch {
        // Ignore preview read errors
      }
    })();
  }, [file]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, unit, widthVal, heightVal, dpi, fitMode, format, quality]);

  const targetWidthPx = convertPhysicalToPixels(widthVal, unit, dpi);
  const targetHeightPx = convertPhysicalToPixels(heightVal, unit, dpi);

  const handleWidthChange = (nextW: number) => {
    setWidthVal(nextW);
    if (lockAspect && nextW > 0 && aspectRatio > 0) {
      setHeightVal(Number((nextW / aspectRatio).toFixed(unit === "px" ? 0 : 2)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    setHeightVal(nextH);
    if (lockAspect && nextH > 0 && aspectRatio > 0) {
      setWidthVal(Number((nextH * aspectRatio).toFixed(unit === "px" ? 0 : 2)));
    }
  };

  const handleResize = async () => {
    if (!file) {
      setError("Please choose an image first.");
      return;
    }
    if (targetWidthPx <= 0 || targetHeightPx <= 0) {
      setError("Please enter positive width and height values.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await resizeImageExact(inputBytes, file.name, {
        widthPx: targetWidthPx,
        heightPx: targetHeightPx,
        mode: fitMode,
        format,
        dpi,
        quality,
      });
      setResult({
        beforeBytes: inputBytes,
        bytes: out.bytes,
        width: out.width,
        height: out.height,
        dpi: out.dpi,
        filename: replaceExtension(file.name, out.format, `-${out.width}x${out.height}`),
        mime: FORMAT_TO_MIME[out.format],
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not resize that image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a photo here"
              subtitle="Supports JPG, PNG, WebP, BMP, and GIF"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel
            step={2}
            label="EXACT SIZE"
            rightSlot={
              <span
                data-testid="live-pixel-size"
                className="text-xs font-semibold text-[var(--accent-tint-text)]"
              >
                Output: {targetWidthPx} × {targetHeightPx} px @ {dpi} DPI
              </span>
            }
          />

          <SegmentedChoice<PhysicalUnit>
            ariaLabel="Measurement unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "px", label: "px" },
              { value: "mm", label: "mm" },
              { value: "cm", label: "cm" },
              { value: "in", label: "inches" },
            ]}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="exact-w"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Width ({unit})
              </label>
              <input
                id="exact-w"
                type="number"
                min={1}
                step={unit === "px" ? 1 : 0.1}
                value={widthVal}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label
                htmlFor="exact-h"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Height ({unit})
              </label>
              <input
                id="exact-h"
                type="number"
                min={1}
                step={unit === "px" ? 1 : 0.1}
                value={heightVal}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label
                htmlFor="exact-dpi"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                DPI
              </label>
              <input
                id="exact-dpi"
                type="number"
                min={72}
                max={1200}
                value={dpi}
                onChange={(e) => setDpi(Math.max(1, Number(e.target.value) || 300))}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => setLockAspect(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Keep original proportions (lock aspect ratio)</span>
          </label>
        </div>

        <div className="space-y-4">
          <StepLabel step={3} label="HOW IT FITS & FORMAT" />
          <SegmentedChoice<FitMode>
            ariaLabel="Fit mode"
            value={fitMode}
            onChange={setFitMode}
            options={[
              { value: "fill", label: "Fill (crop)", hint: "Exact box, no distortion" },
              { value: "fit", label: "Fit inside", hint: "Keep full photo" },
              { value: "stretch", label: "Stretch", hint: "Exact dimensions" },
            ]}
          />
          <SegmentedChoice<ImageFormat>
            ariaLabel="Output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpg", label: "JPG" },
              { value: "png", label: "PNG" },
              { value: "webp", label: "WebP" },
            ]}
          />
        </div>

        <MoreOptions>
          <div>
            <label
              htmlFor="exact-quality"
              className="mb-1 block text-xs font-medium text-[var(--muted)]"
            >
              Quality ({quality}%)
            </label>
            <input
              id="exact-quality"
              type="range"
              min={40}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleResize()} loading={loading} disabled={!file}>
          Resize photo
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. ${result.width} × ${result.height} px @ ${result.dpi} DPI`}
              detail={formatBytes(result.bytes.byteLength)}
              actionLabel="Save"
              onAction={() => void saveOutputFile(result.bytes, result.filename, result.mime)}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/jpeg"}
              afterBytes={result.bytes}
              afterMime={result.mime}
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-resize-exact",
  name: "Resize to exact size",
  category: "images",
  description:
    "Resize any photo to exact px, mm, cm, or inch dimensions with embedded DPI metadata.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif"],
  keywords: ["resize", "exact", "px", "mm", "cm", "inches", "dpi", "form", "dimensions", "portal"],
  guide: {
    whatItDoes: "Changes a photo to exact pixel or physical print dimensions with a chosen DPI.",
    steps: [
      "Drop your photo in step 1.",
      "Pick px, mm, cm, or inches, enter width, height, and DPI (300 is standard for forms).",
      "Choose Fill (smart center crop), Fit, or Stretch, then press Resize photo and save.",
    ],
    tips: [
      "Keep Fill selected when forms require exact width and height without squishing faces.",
      "Watch the live Output badge to double-check final pixel dimensions before saving.",
    ],
    goodToKnow:
      "Original files are never modified; DPI is saved directly into JPG JFIF and PNG headers.",
  },
  component: ImageResizeExactView,
};

export default tool;
