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
  const [radius, setRadius] = useState(32);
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
        "rounded",
        radius
      );
      const bytes = await encodeRgbaToImageBytes(masked, decoded.width, decoded.height, "png");
      setResult({
        beforeBytes: raw,
        bytes,
        filename: replaceExtension(file.name, "png", "-rounded"),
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

        <div>
          <StepLabel step={2} label="CORNER RADIUS" />
          <div className="flex justify-between text-xs">
            <label htmlFor="corner-rad-range" className="font-medium text-[var(--text)]">
              Radius in pixels
            </label>
            <span className="font-mono text-[var(--muted)]">{radius}px</span>
          </div>
          <input
            id="corner-rad-range"
            type="range"
            min={4}
            max={160}
            step={2}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="mt-2 h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <PrimaryButton onClick={() => void handleRun()} loading={loading} disabled={!file}>
          Round corners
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
  id: "rounded-corners",
  name: "Rounded Corners",
  category: "images",
  description:
    "Soften sharp square corners on screenshots and cards with smooth transparent curves.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["rounded corners", "border radius image", "round screenshot corners", "soft corners"],
  guide: {
    whatItDoes:
      "Carves smooth transparent corners around your screenshot, banner, or avatar card at your chosen pixel radius.",
    steps: [
      "Choose a screenshot or card image.",
      "Slide Corner radius from subtle (12px) to pill-curved (120px).",
      "Click Round corners and save the transparent PNG.",
    ],
    tips: ["24-40px corner radius gives desktop app screenshots a modern card feel."],
    goodToKnow: "Automatically exports PNG to preserve smooth corner transparency.",
  },
  component: View,
};

export default tool;
