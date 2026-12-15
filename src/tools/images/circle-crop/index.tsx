import { useEffect, useState } from "react";
import {
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
  maskRoundedOrCircleRgba,
} from "../../../core/engines/imageEffectsEngine";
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
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const radius = 32;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    beforeBytes: Uint8Array;
    bytes: Uint8Array;
    filename: string;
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
  }, [file, radius]);

  const handleRun = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const masked = maskRoundedOrCircleRgba(
        decoded.rgba,
        decoded.width,
        decoded.height,
        "circle",
        radius
      );
      const bytes = await encodeRgbaToImageBytes(masked, decoded.width, decoded.height, "png");
      setResult({
        beforeBytes: raw,
        bytes,
        filename: replaceExtension(file.name, "png", "-circle"),
        width: decoded.width,
        height: decoded.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mask corners.");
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
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop an image here"
              subtitle="Transparency stays crisp offline"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          Crop to circle
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Mask applied"
              detail={`${result.width} × ${result.height} PNG · ${formatBytes(result.bytes.byteLength)}`}
              actionLabel="Save PNG"
              onAction={() => void saveOutputFile(result.bytes, result.filename, "image/png")}
            />
            <BeforeAfterPreview
              beforeBytes={result.beforeBytes}
              beforeMime={file?.type || "image/png"}
              afterBytes={result.bytes}
              afterMime="image/png"
              afterMeta={`${result.width} × ${result.height}`}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "circle-crop",
  name: "Circle Crop",
  category: "images",
  description: "Cut a photo or avatar into a clean circle on a transparent PNG background.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["circle crop", "round profile photo", "circular avatar", "transparent circle png"],
  guide: {
    whatItDoes:
      "Masks the image inside an anti-aliased ellipse or circle while making all outside corners transparent PNG alpha.",
    steps: [
      "Drop a portrait or square avatar photo.",
      "Click Crop to circle.",
      "Inspect the preview and save the PNG.",
    ],
    tips: ["Crop square first if you want a true geometric circle rather than a wide oval."],
    goodToKnow: "Saves cleanly as PNG because JPG cannot preserve transparent outer corners.",
  },
  component: View,
};

export default tool;
