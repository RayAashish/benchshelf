import { useEffect, useState } from "react";
import { processImageWithFilter } from "../../../core/engines/imageEffectsEngine";
import { FORMAT_TO_MIME, processImage } from "../../../core/engines/imageEngine";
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

type TransformOp = "none" | "cw90" | "180" | "ccw90" | "flip-h";
type ExportImageFormat = "jpg" | "png" | "webp";

export interface PhotoEditOptions {
  transform: TransformOp;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  vignette: number;
  format: ExportImageFormat;
}

export async function runPhotoEditPipeline(
  inputBytes: Uint8Array,
  filename: string,
  opts: PhotoEditOptions
): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
  format: ExportImageFormat;
}> {
  let working = inputBytes;
  let workingName = filename;
  if (opts.transform !== "none") {
    const rotated = await processImage(working, workingName, {
      operation: "rotate",
      rotateAction: opts.transform,
      format: "png",
    });
    working = rotated.bytes;
    workingName = "stage.png";
  }
  const filtered = await processImageWithFilter(
    working,
    workingName,
    {
      kind: "multi",
      brightness: opts.brightness,
      contrast: opts.contrast,
      saturation: opts.saturation,
      warmth: opts.warmth,
      vignette: opts.vignette,
    },
    opts.format,
    92
  );
  return filtered;
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [transform, setTransform] = useState<TransformOp>("none");
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(1.05);
  const [saturation, setSaturation] = useState(1.05);
  const [warmth, setWarmth] = useState(0);
  const [vignette, setVignette] = useState(0);
  const [format, setFormat] = useState<ExportImageFormat>("jpg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    beforeMime: string;
    bytes: Uint8Array;
    filename: string;
    width: number;
    height: number;
    format: ExportImageFormat;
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
  }, [file, transform, brightness, contrast, saturation, warmth, vignette, format]);

  const handleApply = async () => {
    if (!file) {
      setError("Please choose a photo first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const out = await runPhotoEditPipeline(inputBytes, file.name, {
        transform,
        brightness,
        contrast,
        saturation,
        warmth,
        vignette,
        format,
      });
      setResult({
        beforeBytes: inputBytes,
        beforeMime: file.type || "image/jpeg",
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-edited"),
        width: out.width,
        height: out.height,
        format: out.format,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not edit that photo.");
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
              accept={[".jpg", ".jpeg", ".png", ".webp"]}
              title="Drop a photo to edit"
              subtitle="Tone, orientation, and format"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="ADJUST TONE AND ORIENTATION" />
          <SegmentedChoice<TransformOp>
            ariaLabel="Orientation"
            value={transform}
            onChange={setTransform}
            options={[
              { value: "none", label: "Original" },
              { value: "cw90", label: "Rotate 90°" },
              { value: "ccw90", label: "Rotate -90°" },
              { value: "flip-h", label: "Mirror" },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-[var(--text)]">
              Brightness ({brightness})
              <input
                type="range"
                min={-60}
                max={60}
                step={2}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Contrast ({contrast.toFixed(2)})
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.05}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Saturation ({saturation.toFixed(2)})
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Warmth ({warmth})
              <input
                type="range"
                min={-50}
                max={50}
                step={2}
                value={warmth}
                onChange={(e) => setWarmth(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
          </div>
        </div>

        <MoreOptions>
          <div className="space-y-4">
            <label className="block text-xs font-medium text-[var(--text)]">
              Vignette ({vignette.toFixed(2)})
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={vignette}
                onChange={(e) => setVignette(Number(e.target.value))}
                className="mt-1 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Save as format</div>
              <SegmentedChoice<ExportImageFormat>
                ariaLabel="Export format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "jpg", label: "JPG" },
                  { value: "png", label: "PNG" },
                  { value: "webp", label: "WebP" },
                ]}
              />
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Export edited photo
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Edited photo ready"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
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
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "photo-editor",
  name: "Photo Editor",
  category: "images",
  description:
    "Rotate, mirror, adjust brightness, contrast, saturation, warmth, and export photos offline.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["photo editor", "edit photo", "brightness", "contrast", "saturation", "rotate mirror"],
  guide: {
    whatItDoes:
      "All-in-one local editor for orientation fixes, tone tuning, subtle vignette, and format export.",
    steps: [
      "Drop or pick a photo.",
      "Choose an orientation fix if needed and tune the brightness, contrast, saturation, and warmth sliders.",
      "Click Export edited photo, inspect before and after, and save.",
    ],
    tips: ["Keep PNG selected under More options when editing graphics with sharp text."],
    goodToKnow: "Non-destructive pipeline leaves your original file untouched.",
  },
  component: View,
};

export default tool;
