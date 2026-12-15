import { useEffect, useState } from "react";
import {
  computeAspectDimensions,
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

export type ResizePreset = "half" | "1080" | "1920" | "custom";

export function resolveResizeTarget(
  preset: ResizePreset,
  origWidth: number,
  origHeight: number,
  customWidth?: number,
  customHeight?: number,
  keepAspect = true
): { width: number; height: number } {
  if (preset === "half") {
    return {
      width: Math.max(1, Math.round(origWidth / 2)),
      height: Math.max(1, Math.round(origHeight / 2)),
    };
  }
  if (preset === "1080") {
    return computeAspectDimensions(origWidth, origHeight, 1080, undefined, true);
  }
  if (preset === "1920") {
    return computeAspectDimensions(origWidth, origHeight, 1920, undefined, true);
  }
  return computeAspectDimensions(origWidth, origHeight, customWidth, customHeight, keepAspect);
}

async function readImageDimensions(bytes: Uint8Array): Promise<{ width: number; height: number }> {
  if (typeof document === "undefined") {
    return { width: 1920, height: 1080 };
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy.buffer]));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image dimensions."));
      el.src = url;
    });
    return { width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ImageResizeView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<ResizePreset>("1080");
  const [customWidth, setCustomWidth] = useState("1200");
  const [customHeight, setCustomHeight] = useState("");
  const [keepAspect, setKeepAspect] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
    format: ImageFormat;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, preset, customWidth, customHeight, keepAspect]);

  const handleResize = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const sourceFormat = detectImageFormat(inputBytes, file.name) ?? "png";
      let targetW: number | undefined;
      let targetH: number | undefined;

      if (preset === "half") {
        const dims = await readImageDimensions(inputBytes);
        const resolved = resolveResizeTarget("half", dims.width, dims.height);
        targetW = resolved.width;
        targetH = resolved.height;
      } else if (preset === "1080") {
        targetW = 1080;
      } else if (preset === "1920") {
        targetW = 1920;
      } else {
        const wNum = Number(customWidth);
        const hNum = Number(customHeight);
        if ((!wNum || wNum <= 0) && (!hNum || hNum <= 0)) {
          throw new Error("Please enter a positive width or height in pixels.");
        }
        targetW = wNum > 0 ? Math.round(wNum) : undefined;
        targetH = hNum > 0 ? Math.round(hNum) : undefined;
      }

      const out = await processImage(inputBytes, file.name, {
        operation: "resize",
        format: sourceFormat,
        width: targetW,
        height: targetH,
        keepAspect: preset === "custom" ? keepAspect : true,
        quality: 88,
      });

      setResult({
        beforeBytes: inputBytes,
        beforeMime: FORMAT_TO_MIME[out.format],
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, `-${out.width}x${out.height}`),
        width: out.width,
        height: out.height,
        format: out.format,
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
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop an image here"
              subtitle="Supports JPG, PNG, WebP, and BMP"
              onFilesSelected={(files) => {
                if (files[0]) setFile(files[0]);
              }}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="NEW SIZE" />
          <SegmentedChoice<ResizePreset>
            ariaLabel="Target image size"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "half", label: "50% size" },
              { value: "1080", label: "1080px wide" },
              { value: "1920", label: "1920px wide" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </div>

        {(preset === "custom" || file) && (
          <MoreOptions defaultOpen={preset === "custom"}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="resize-width"
                    className="mb-1 block text-xs font-medium text-[var(--muted)]"
                  >
                    Width (px)
                  </label>
                  <input
                    id="resize-width"
                    type="number"
                    min={1}
                    max={10000}
                    value={customWidth}
                    onChange={(e) => {
                      setPreset("custom");
                      setCustomWidth(e.target.value);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="resize-height"
                    className="mb-1 block text-xs font-medium text-[var(--muted)]"
                  >
                    Height (px, optional)
                  </label>
                  <input
                    id="resize-height"
                    type="number"
                    min={1}
                    max={10000}
                    placeholder="Auto"
                    value={customHeight}
                    onChange={(e) => {
                      setPreset("custom");
                      setCustomHeight(e.target.value);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                </div>
              </div>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={keepAspect}
                  onChange={(e) => setKeepAspect(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--input-border)]"
                />
                Keep original proportions
              </label>
            </div>
          </MoreOptions>
        )}

        <PrimaryButton onClick={() => void handleResize()} loading={loading} disabled={!file}>
          Resize
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. Resized to ${result.width} × ${result.height} px`}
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
              afterMeta={`${result.width} × ${result.height} px`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-resize",
  name: "Resize image",
  category: "images",
  description: "Change the pixel width and height of an image.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp"],
  keywords: ["resize", "scale", "dimensions", "width", "height", "image"],
  guide: {
    whatItDoes:
      "Scales a photo to custom pixel dimensions while optionally keeping its original shape.",
    steps: [
      "Drop an image in step 1.",
      "Enter your target width or height in pixels.",
      "Press Resize image and save your new copy.",
    ],
    tips: ["Need mm, cm, inches, or 300 DPI metadata? Try Resize to exact size."],
    goodToKnow: "Uses high-quality Lanczos resampling on desktop.",
  },

  component: ImageResizeView,
};

export default tool;
