import { useEffect, useState } from "react";
import {
  detectImageFormat,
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
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export function describeRotateAction(action: ImageRotateAction): string {
  switch (action) {
    case "cw90":
      return "Rotated 90° clockwise";
    case "ccw90":
      return "Rotated 90° counter-clockwise";
    case "180":
      return "Rotated 180°";
    case "flip-h":
      return "Flipped horizontally";
    case "flip-v":
      return "Flipped vertically";
  }
}

function ImageRotateView() {
  const { consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [action, setAction] = useState<ImageRotateAction>("cw90");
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
    label: string;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, action]);

  const handleRotate = async () => {
    if (!file) {
      setError("Please choose an image file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const inputBytes = await readToolboxFileBytes(file);
      const fmt = detectImageFormat(inputBytes, file.name) ?? "png";
      const out = await processImage(inputBytes, file.name, {
        operation: "rotate",
        format: fmt,
        rotateAction: action,
        quality: 92,
      });
      setResult({
        beforeBytes: inputBytes,
        beforeMime: FORMAT_TO_MIME[fmt],
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-rotated"),
        width: out.width,
        height: out.height,
        format: out.format,
        label: describeRotateAction(action),
      });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not rotate that image.");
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
          <StepLabel step={2} label="TURN OR FLIP" />
          <SegmentedChoice<ImageRotateAction>
            ariaLabel="Rotation or flip option"
            value={action === "flip-v" ? "flip-h" : action}
            onChange={setAction}
            options={[
              { value: "cw90", label: "90° Right" },
              { value: "ccw90", label: "90° Left" },
              { value: "180", label: "180°" },
              { value: "flip-h", label: "Mirror" },
            ]}
          />
        </div>

        <MoreOptions>
          <button
            type="button"
            onClick={() => setAction("flip-v")}
            className={`min-h-[44px] w-full cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
              action === "flip-v"
                ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            }`}
          >
            Flip upside down (vertical mirror)
          </button>
        </MoreOptions>

        <PrimaryButton onClick={() => void handleRotate()} loading={loading} disabled={!file}>
          Apply
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline={`Done. ${result.label}`}
              detail={`${result.width} × ${result.height} px · ${formatBytes(result.bytes.byteLength)}`}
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
  id: "image-rotate",
  name: "Rotate image",
  category: "images",
  description: "Turn a sideways photo right-side up or mirror it horizontally.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["rotate", "flip", "turn", "orientation", "mirror", "image"],
  guide: {
    whatItDoes:
      "Rotates images 90° clockwise, 90° counter-clockwise, 180°, or flips them horizontally/vertically.",
    steps: [
      "Drop an image in step 1.",
      "Select Rotate 90°, Flip horizontal, or another turn option.",
      "Press Apply and save the turned image.",
    ],
    tips: ["Great for fixing sideways scans before converting them to PDF."],
    goodToKnow: "Runs directly on your computer without losing original files.",
  },

  component: ImageRotateView,
};

export default tool;
