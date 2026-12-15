import { useEffect, useState } from "react";
import { renderTextOverlayOnImage } from "../../../core/engines/mockupEngine";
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
  const [text, setText] = useState("Made offline");
  const topText = "";
  const bottomText = "";
  const [colorHex, setColorHex] = useState("#1B1B1A");
  const [backgroundHex, setBackgroundHex] = useState("#FFFFFF");
  const xPercent = 50;
  const yPercent = 50;
  const opacity = 0.35;
  const tile = false;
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
  }, [file, text, topText, bottomText, colorHex, backgroundHex, xPercent, yPercent, opacity, tile]);

  const handleRender = async () => {
    if (!file) {
      setError("Please drop an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const out = await renderTextOverlayOnImage(raw, file.type || "image/png", {
        mode: "caption",
        text,
        topText,
        bottomText,
        colorHex,
        backgroundHex,
        xPercent,
        yPercent,
        opacity,
        tile,
      });
      setResult({
        beforeBytes: raw,
        bytes: out.bytes,
        filename: replaceExtension(file.name, "png", "-captioned"),
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add text to image.");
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
              subtitle="Zero upload, pure Canvas text"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="TEXT SETTINGS" />

          <label className="block text-xs font-medium text-[var(--text)]">
            Text label
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Text colour
              <input
                type="color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                className="h-8 w-10 rounded"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Bar colour
              <input
                type="color"
                value={backgroundHex}
                onChange={(e) => setBackgroundHex(e.target.value)}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleRender()} loading={loading} disabled={!file}>
          Render PNG
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Image ready"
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
  id: "add-caption",
  name: "Add Caption",
  category: "images",
  description: "Append a neat caption bar beneath any photo or product shot.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["add caption", "photo caption bar", "subtitle image", "polaroid caption"],
  guide: {
    whatItDoes:
      "Extends the bottom of your image slightly with a solid bar and crisp centred caption text.",
    steps: [
      "Drop a photo or slide graphic.",
      "Type your caption and choose text/background colours.",
      "Click Add caption and save.",
    ],
    tips: ["Clean white footer bars keep dark UI screenshots or photos easy to read."],
    goodToKnow: "Text wraps/scales cleanly across the bar width without hiding image content.",
  },
  component: View,
};

export default tool;
