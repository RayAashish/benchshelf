import { useEffect, useState } from "react";
import { compressImageToTargetSize } from "../../../core/engines/formImageEngine";
import { FORMAT_TO_MIME, type ImageFormat } from "../../../core/engines/imageEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  formatSavingsSummary,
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

function ImageCompressToSizeView() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [targetVal, setTargetVal] = useState<number>(50);
  const [targetUnit, setTargetUnit] = useState<"KB" | "MB">("KB");
  const [minEnabled, setMinEnabled] = useState(false);
  const [minKb, setMinKb] = useState(20);
  const [format, setFormat] = useState<ImageFormat>("jpg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    width: number;
    height: number;
    format: ImageFormat;
    quality: number;
    downscaled: boolean;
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
  }, [file, targetVal, targetUnit, minEnabled, minKb, format]);

  const maxBytes = Math.round(targetVal * (targetUnit === "MB" ? 1024 * 1024 : 1024));

  const handleCompress = async () => {
    if (!file) {
      setError("Please choose an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await compressImageToTargetSize(inputBytes, file.name, {
        maxBytes,
        minBytes: minEnabled ? Math.round(minKb * 1024) : undefined,
        format,
      });
      setResult({
        beforeBytes: inputBytes,
        bytes: out.bytes,
        width: out.width,
        height: out.height,
        format: out.format,
        quality: out.quality,
        downscaled: out.downscaled,
        filename: replaceExtension(file.name, out.format, "-under-limit"),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not compress to that file size.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result
    ? formatSavingsSummary(result.beforeBytes.byteLength, result.bytes.byteLength)
    : null;

  return (
    <ToolLayout
      title={tool.name}
      description={tool.description}
      error={error}
      errorHint="Try raising the KB limit slightly or switching output format to JPG."
    >
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a photo here"
              subtitle="Supports JPG, PNG, WebP, and BMP"
              onFilesSelected={(selected) => selected[0] && setFile(selected[0])}
            />
          ) : (
            <FileCard file={file} accept={tool.accepts} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-3">
          <StepLabel step={2} label="MAKE IT UNDER" />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              aria-label="Target file size"
              min={1}
              value={targetVal}
              onChange={(e) => setTargetVal(Math.max(1, Number(e.target.value) || 1))}
              className="min-h-[44px] w-32 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
            <div className="w-40">
              <SegmentedChoice<"KB" | "MB">
                ariaLabel="Size unit"
                value={targetUnit}
                onChange={setTargetUnit}
                options={[
                  { value: "KB", label: "KB" },
                  { value: "MB", label: "MB" },
                ]}
              />
            </div>
          </div>

          <SegmentedChoice<ImageFormat>
            ariaLabel="Output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpg", label: "JPG (Best for KB limits)" },
              { value: "webp", label: "WebP" },
              { value: "png", label: "PNG" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 text-sm text-[var(--text)]">
              <span>Also enforce a minimum size (e.g. between 20 KB and 50 KB)</span>
              <input
                type="checkbox"
                checked={minEnabled}
                onChange={(e) => setMinEnabled(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            {minEnabled && (
              <div className="flex items-center gap-2">
                <label htmlFor="min-size-kb" className="text-xs text-[var(--muted)]">
                  Minimum (KB):
                </label>
                <input
                  id="min-size-kb"
                  type="number"
                  min={1}
                  value={minKb}
                  onChange={(e) => setMinKb(Math.max(1, Number(e.target.value) || 20))}
                  className="min-h-[40px] w-28 rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                />
              </div>
            )}
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleCompress()} loading={loading} disabled={!file}>
          Compress to {targetVal} {targetUnit}
        </PrimaryButton>

        {result && summary && (
          <div className="space-y-4">
            <ResultBar
              headline={`${summary.headline} (${formatBytes(result.bytes.byteLength)})`}
              detail={`${result.width} × ${result.height} · Quality ${result.quality}%${
                result.downscaled ? " · gently scaled to fit limit" : ""
              }`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/jpeg"}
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
  id: "image-compress-to-size",
  name: "Compress to target size",
  category: "images",
  description: "Shrink a photo cleanly to stay under an exact KB or MB limit for online forms.",
  status: "ready",
  tier: "v2",
  featuredGroup: "forms",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp"],
  keywords: ["compress", "target", "size", "under", "kb", "mb", "limit", "form", "50kb", "100kb"],
  guide: {
    whatItDoes:
      "Finds the highest visual quality that keeps your photo under an exact KB or MB file size limit.",
    steps: [
      "Drop your photo in step 1.",
      "Type your portal's limit (for example 50 KB or 100 KB).",
      "Press Compress and check the final size before saving.",
    ],
    tips: [
      "Choose JPG for government and exam portals — it packs smaller than PNG.",
      "Use More options if a form asks for a range like 20 KB to 50 KB.",
    ],
    goodToKnow:
      "If an exact target is physically impossible at full size, Benchshelf gently scales dimensions down and tells you clearly.",
  },
  component: ImageCompressToSizeView,
};

export default tool;
