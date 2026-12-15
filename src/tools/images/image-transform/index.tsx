import { useEffect, useState } from "react";
import { inspectImageFile } from "../../../core/engines/imageEffectsEngine";
import {
  FORMAT_TO_MIME,
  processImage,
  type ImageFormat,
  type ImageRotateAction,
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
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export async function runImageTransform(
  raw: Uint8Array,
  filename: string,
  rotateAction: "none" | ImageRotateAction,
  scalePercent: number,
  format: "auto" | "jpg" | "png" | "webp"
) {
  const info = inspectImageFile(raw, filename);
  let stage = raw;
  let stageFmt: ImageFormat = info.format;
  if (rotateAction !== "none") {
    const r = await processImage(stage, filename, {
      operation: "rotate",
      rotateAction,
      format: "png",
    });
    stage = r.bytes;
    stageFmt = r.format;
  }
  const factor = Math.max(10, Math.min(300, scalePercent)) / 100;
  const targetFmt =
    format === "auto" ? (stageFmt === "bmp" || stageFmt === "gif" ? "png" : stageFmt) : format;
  const baseW = rotateAction === "cw90" || rotateAction === "ccw90" ? info.height : info.width;
  return processImage(stage, `stage.${stageFmt}`, {
    operation: "resize",
    width: Math.max(8, Math.round(baseW * factor)),
    keepAspect: true,
    format: targetFmt,
  });
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [rotateAction, setRotateAction] = useState<"none" | ImageRotateAction>("none");
  const [scalePercent, setScalePercent] = useState(100);
  const [format, setFormat] = useState<"auto" | "jpg" | "png" | "webp">("auto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    filename: string;
    format: ImageFormat;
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
  }, [file, rotateAction, scalePercent, format]);

  const handleApply = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await runImageTransform(raw, file.name, rotateAction, scalePercent, format);
      setResult({
        beforeBytes: raw,
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-transformed"),
        format: out.format,
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not transform image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGE" />
          {!file ? (
            <DropZone
              compact
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              title="Drop an image to transform"
              subtitle="Rotate, flip, scale, and convert together"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="ROTATE, SCALE AND FORMAT" />
          <SegmentedChoice<"none" | ImageRotateAction>
            ariaLabel="Orientation transform"
            value={rotateAction}
            onChange={setRotateAction}
            options={[
              { value: "none", label: "Keep angle" },
              { value: "cw90", label: "90° CW" },
              { value: "180", label: "180°" },
              { value: "flip-h", label: "Mirror H" },
            ]}
          />
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="scale-pct-range" className="font-medium text-[var(--text)]">
                Scale size
              </label>
              <span className="font-mono text-[var(--muted)]">{scalePercent}%</span>
            </div>
            <input
              id="scale-pct-range"
              type="range"
              min={25}
              max={200}
              step={5}
              value={scalePercent}
              onChange={(e) => setScalePercent(Number(e.target.value))}
              className="mt-1 h-2 w-full accent-[var(--accent)]"
            />
          </div>
          <SegmentedChoice<"auto" | "jpg" | "png" | "webp">
            ariaLabel="Output format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "auto", label: "Keep format" },
              { value: "jpg", label: "JPG" },
              { value: "png", label: "PNG" },
              { value: "webp", label: "WebP" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Transform image
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Transform complete"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save"
              onAction={() =>
                void saveOutputFile(result.bytes, result.filename, FORMAT_TO_MIME[result.format])
              }
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/png"}
              afterBytes={result.bytes}
              afterMime={FORMAT_TO_MIME[result.format]}
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-transform",
  name: "Image Transform",
  category: "images",
  description: "Rotate, mirror, scale by percentage, and change file format in one step.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["image transform", "scale percentage", "rotate and resize", "flip scale"],
  guide: {
    whatItDoes:
      "Applies rotation/mirroring, proportional percentage scaling, and optional format conversion all at once.",
    steps: [
      "Drop an image into step 1.",
      "Pick any rotation, drag Scale size (25% to 200%), and pick output format.",
      "Click Transform image and save.",
    ],
    tips: ["Use 50% scale to cut large smartphone dimensions cleanly in half."],
    goodToKnow: "Scaling above 100% enlarges pixels proportionally without inventing sharp detail.",
  },
  component: View,
};

export default tool;
