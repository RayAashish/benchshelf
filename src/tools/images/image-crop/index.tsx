import { useEffect, useState } from "react";
import {
  detectImageFormat,
  FORMAT_TO_MIME,
  processImage,
  type ImageFormat,
} from "../../../core/engines/imageEngine";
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

export type CropPreset = "1:1" | "16:9" | "4:3" | "custom";

export function computeCenteredCropRect(
  imgW: number,
  imgH: number,
  ratio: number
): { x: number; y: number; width: number; height: number } {
  if (imgW <= 0 || imgH <= 0 || ratio <= 0) {
    throw new Error("Image size and aspect ratio must be positive.");
  }
  const currentRatio = imgW / imgH;
  if (currentRatio > ratio) {
    const width = Math.max(1, Math.round(imgH * ratio));
    const x = Math.floor((imgW - width) / 2);
    return { x, y: 0, width, height: imgH };
  }
  const height = Math.max(1, Math.round(imgW / ratio));
  const y = Math.floor((imgH - height) / 2);
  return { x: 0, y, width: imgW, height };
}

function ImageCropView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<CropPreset>("1:1");
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const [cropX, setCropX] = useState("0");
  const [cropY, setCropY] = useState("0");
  const [cropW, setCropW] = useState("100");
  const [cropH, setCropH] = useState("100");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    beforeWidth?: number;
    beforeHeight?: number;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
    format: ImageFormat;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
    if (!file || typeof document === "undefined") {
      setDims(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const bytes = await readToolboxFileBytes(file);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        const url = URL.createObjectURL(new Blob([copy.buffer]));
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Could not preview image."));
            el.src = url;
          });
          if (!cancelled) {
            setDims({ width: img.naturalWidth, height: img.naturalHeight });
          }
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch {
        // Defer validation until user clicks Crop
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!dims || preset === "custom") return;
    const ratio = preset === "1:1" ? 1 : preset === "16:9" ? 16 / 9 : 4 / 3;
    const rect = computeCenteredCropRect(dims.width, dims.height, ratio);
    setCropX(String(rect.x));
    setCropY(String(rect.y));
    setCropW(String(rect.width));
    setCropH(String(rect.height));
  }, [dims, preset]);

  const handleCrop = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const fmt = detectImageFormat(inputBytes, file.name) ?? "png";
      const x = Math.max(0, Math.round(Number(cropX) || 0));
      const y = Math.max(0, Math.round(Number(cropY) || 0));
      const w = Math.max(1, Math.round(Number(cropW) || 100));
      const h = Math.max(1, Math.round(Number(cropH) || 100));

      const out = await processImage(inputBytes, file.name, {
        operation: "crop",
        format: fmt,
        cropX: x,
        cropY: y,
        cropWidth: w,
        cropHeight: h,
        quality: 90,
      });

      setResult({
        beforeBytes: inputBytes,
        beforeMime: FORMAT_TO_MIME[fmt],
        beforeWidth: dims?.width,
        beforeHeight: dims?.height,
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-cropped"),
        width: out.width,
        height: out.height,
        format: out.format,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not crop that image.");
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
              title="Drop an image here"
              subtitle="Supports JPG, PNG, and WebP"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="CROP SHAPE" />
          <SegmentedChoice<CropPreset>
            ariaLabel="Crop aspect preset"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "1:1", label: "Square 1:1" },
              { value: "16:9", label: "Wide 16:9" },
              { value: "4:3", label: "Classic 4:3" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </div>

        <MoreOptions defaultOpen={preset === "custom"}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { id: "crop-x", label: "Left (px)", val: cropX, set: setCropX },
              { id: "crop-y", label: "Top (px)", val: cropY, set: setCropY },
              { id: "crop-w", label: "Width (px)", val: cropW, set: setCropW },
              { id: "crop-h", label: "Height (px)", val: cropH, set: setCropH },
            ].map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={field.id}
                  className="mb-1 block text-xs font-medium text-[var(--muted)]"
                >
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  value={field.val}
                  onChange={(e) => {
                    setPreset("custom");
                    field.set(e.target.value);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            ))}
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleCrop()} loading={loading} disabled={!file}>
          Crop
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. Cropped to ${result.width} × ${result.height} px`}
              detail={`File size: ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={result.beforeMime}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              beforeMeta={
                result.beforeWidth && result.beforeHeight
                  ? `${result.beforeWidth} × ${result.beforeHeight} px`
                  : undefined
              }
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-crop",
  name: "Crop image",
  category: "images",
  description: "Trim the edges of an image to a clean aspect ratio or custom box.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["crop", "trim", "square", "aspect", "cut", "image"],
  guide: {
    whatItDoes:
      "Crops a photo to an exact rectangle or clean aspect ratio like square 1:1, 4:3, or 16:9.",
    steps: [
      "Drop your photo in step 1.",
      "Adjust X/Y position and crop width/height (or pick a ratio preset).",
      "Press Crop photo and save the cropped image.",
    ],
    tips: [
      "For passport and ID portrait proportions with an eye guide, try Passport / ID photo maker.",
    ],
    goodToKnow: "Original photo stays untouched on disk.",
  },

  component: ImageCropView,
};

export default tool;
