import { useEffect, useState } from "react";
import { FORMAT_TO_MIME, processImage, type ImageFormat } from "../../../core/engines/imageEngine";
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

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [axis, setAxis] = useState<"flip-h" | "flip-v">("flip-h");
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
  }, [file, axis]);

  const handleFlip = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await processImage(raw, file.name, { operation: "rotate", rotateAction: axis });
      setResult({
        beforeBytes: raw,
        bytes: out.bytes,
        filename: replaceExtension(file.name, out.format, "-flipped"),
        format: out.format,
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not flip image.");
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
              title="Drop an image to flip"
              subtitle="Mirror horizontally or vertically"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".jpg", ".jpeg", ".png", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="FLIP DIRECTION" />
          <SegmentedChoice<"flip-h" | "flip-v">
            ariaLabel="Flip direction"
            value={axis}
            onChange={setAxis}
            options={[
              { value: "flip-h", label: "Horizontal (left ⇄ right)", hint: "Mirror selfie" },
              { value: "flip-v", label: "Vertical (top ⇅ bottom)", hint: "Upside down" },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => void handleFlip()} loading={loading} disabled={!file}>
          Flip image
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Image flipped"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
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
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-flip",
  name: "Image Flip",
  category: "images",
  description: "Mirror photos left-to-right or top-to-bottom cleanly offline.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["flip image", "mirror photo", "horizontal flip", "vertical flip", "unmirror selfie"],
  guide: {
    whatItDoes:
      "Creates a horizontally or vertically mirrored copy of your photo cleanly without changing its pixel resolution.",
    steps: [
      "Drop a photo or mirrored selfie.",
      "Pick Horizontal or Vertical flip.",
      "Click Flip image and save.",
    ],
    tips: ["Use Horizontal flip when webcam text or signs appear backwards."],
    goodToKnow: "Your original photo stays untouched on disk.",
  },
  component: View,
};

export default tool;
