import { useEffect, useState } from "react";
import {
  detectImageFormat,
  FORMAT_TO_MIME,
  processImage,
  type ImageFormat,
} from "../../../core/engines/imageEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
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

export type CompressPreset = "smallest" | "balanced" | "best";

export const COMPRESS_QUALITY: Record<CompressPreset, number> = {
  smallest: 52,
  balanced: 78,
  best: 92,
};

export function pickCompressOutputFormat(
  sourceFormat: ImageFormat,
  overrideFormat: "same" | ImageFormat
): ImageFormat {
  return overrideFormat === "same" ? sourceFormat : overrideFormat;
}

function ImageCompressView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [preset, setPreset] = useState<CompressPreset>("balanced");
  const [outputFormat, setOutputFormat] = useState<"same" | ImageFormat>("same");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    bytes: Uint8Array;
    filename: string;
    inputSize: number;
    format: ImageFormat;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, preset, outputFormat]);

  const handleCompress = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const sourceFormat = detectImageFormat(inputBytes, file.name) ?? "jpg";
      const targetFormat = pickCompressOutputFormat(sourceFormat, outputFormat);
      const out = await processImage(inputBytes, file.name, {
        operation: "compress",
        format: targetFormat,
        quality: COMPRESS_QUALITY[preset],
        background: targetFormat === "jpg" ? "#FFFFFF" : undefined,
      });
      setResult({
        beforeBytes: inputBytes,
        beforeMime: FORMAT_TO_MIME[sourceFormat],
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-compressed"),
        inputSize: inputBytes.byteLength,
        format: out.format,
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not compress that image.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result ? formatSavingsSummary(result.inputSize, result.bytes.byteLength) : null;

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FILE" />
          {!file ? (
            <DropZone
              compact
              accept={tool.accepts}
              title="Drop a photo here"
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
          <StepLabel step={2} label="HOW SMALL?" />
          <SegmentedChoice<CompressPreset>
            ariaLabel="Compression strength"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "smallest", label: "Smallest" },
              { value: "balanced", label: "Balanced" },
              { value: "best", label: "Best quality" },
            ]}
          />
        </div>

        <MoreOptions>
          <div>
            <label
              htmlFor="compress-format-select"
              className="mb-1.5 block text-sm font-medium text-[var(--text)]"
            >
              Output format
            </label>
            <select
              id="compress-format-select"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as "same" | ImageFormat)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            >
              <option value="same">Keep original format</option>
              <option value="jpg">JPG (smallest for photos)</option>
              <option value="webp">WebP (modern web)</option>
              <option value="png">PNG (lossless)</option>
            </select>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleCompress()} loading={loading} disabled={!file}>
          Compress
        </PrimaryButton>

        {result && summary && (
          <div className="space-y-4">
            <ResultBar
              headline={summary.headline}
              detail={summary.detail}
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
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-compress",
  name: "Compress image",
  category: "images",
  description: "Make a photo smaller so it is easy to email or upload.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["compress", "shrink", "optimize", "image", "photo", "size", "jpg", "png", "webp"],
  guide: {
    whatItDoes: "Shrinks JPG, PNG, or WebP photo sizes cleanly while keeping clear visual quality.",
    steps: [
      "Drop your photo in step 1.",
      "Pick Smallest, Balanced, or Best quality in step 2.",
      "Press Compress, compare Before/After, and save your smaller file.",
    ],
    tips: [
      "Balanced cuts file size substantially with almost no visible quality change.",
      "For an exact KB limit like 50 KB or 100 KB, use Compress to target size.",
    ],
    goodToKnow: "Never overwrites your original photo — always saves a new compressed copy.",
  },

  component: ImageCompressView,
};

export default tool;
