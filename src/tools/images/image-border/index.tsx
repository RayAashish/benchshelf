import { useEffect, useState } from "react";
import {
  addBorderRgba,
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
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
  const [borderPx, setBorderPx] = useState(24);
  const [colorHex, setColorHex] = useState("#FFFFFF");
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
  }, [file, borderPx, colorHex]);

  const handleApply = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const framed = addBorderRgba(decoded.rgba, decoded.width, decoded.height, borderPx, colorHex);
      const bytes = await encodeRgbaToImageBytes(framed.rgba, framed.width, framed.height, "png");
      setResult({
        beforeBytes: raw,
        bytes,
        filename: replaceExtension(file.name, "png", "-framed"),
        width: framed.width,
        height: framed.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add image border.");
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
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a photo to frame with a border"
              subtitle="Clean solid mat on every side"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="BORDER WIDTH AND COLOUR" />
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="border-width-range" className="font-medium text-[var(--text)]">
                Border thickness
              </label>
              <span className="font-mono text-[var(--muted)]">{borderPx}px</span>
            </div>
            <input
              id="border-width-range"
              type="range"
              min={2}
              max={200}
              step={2}
              value={borderPx}
              onChange={(e) => setBorderPx(Number(e.target.value))}
              className="mt-1 h-2 w-full accent-[var(--accent)]"
            />
          </div>
          <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]">
            Border colour
            <input
              type="color"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
              className="h-9 w-12 rounded-lg"
            />
          </label>
        </div>

        <PrimaryButton onClick={() => void handleApply()} loading={loading} disabled={!file}>
          Add border
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Border added"
              detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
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
  id: "image-border",
  name: "Image Border",
  category: "images",
  description: "Add a crisp solid gallery border or colour frame around any photo.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["image border", "photo frame", "white border", "padding photo"],
  guide: {
    whatItDoes:
      "Expands the canvas evenly around all four edges of your image and fills the frame with any colour you choose.",
    steps: [
      "Choose an image from your computer.",
      "Set border thickness in pixels and choose a colour.",
      "Click Add border and save.",
    ],
    tips: [
      "A 16–32px white or off-white frame makes dark photos pop neatly in slides and documents.",
    ],
    goodToKnow:
      "Adding a border increases overall pixel width and height by twice the border size.",
  },
  component: View,
};

export default tool;
