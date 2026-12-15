import { useEffect, useState } from "react";
import { createAnimatedGif } from "../../../core/engines/gifEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
  formatBytes,
  readToolboxFileBytes,
  saveOutputFile,
  type ToolboxFile,
} from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  DropZone,
  MultiFileList,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const first = consumePendingFile();
    return first ? [first] : [];
  });
  const [delayMs, setDelayMs] = useState(400);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    frameCount: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFiles((prev) => [...prev, next]);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [files, delayMs]);

  const handleBuild = async () => {
    if (files.length === 0) {
      setError("Please add at least one image frame first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = await Promise.all(
        files.map(async (f) => ({ name: f.name, bytes: await readToolboxFileBytes(f) }))
      );
      const out = await createAnimatedGif(items, delayMs);
      setResult(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create animated GIF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR FRAMES (IN ORDER)" />
          <DropZone
            compact
            multiple
            accept={[".png", ".jpg", ".jpeg", ".webp"]}
            title="Drop images to animate"
            subtitle="Reorder items below if needed"
            onFilesSelected={(picked) => setFiles((prev) => [...prev, ...picked])}
          />
          <div className="mt-3">
            <MultiFileList files={files} onChange={setFiles} />
          </div>
        </div>

        <div>
          <StepLabel step={2} label="FRAME SPEED" />
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="gif-delay-range" className="font-medium text-[var(--text)]">
              Time per frame
            </label>
            <span className="font-mono text-[var(--muted)]">
              {delayMs} ms ({(1000 / delayMs).toFixed(1)} fps)
            </span>
          </div>
          <input
            id="gif-delay-range"
            type="range"
            min={80}
            max={2000}
            step={20}
            value={delayMs}
            onChange={(e) => setDelayMs(Number(e.target.value))}
            className="mt-2 h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <PrimaryButton
          onClick={() => void handleBuild()}
          loading={loading}
          disabled={files.length === 0}
        >
          Create animated GIF
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`GIF ready (${result.frameCount} frames)`}
            detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel="Save GIF"
            onAction={() => void saveOutputFile(result.bytes, "animation.gif", "image/gif")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "gif-maker",
  name: "GIF Maker",
  category: "images",
  description: "Combine multiple PNG, JPG, or WebP photos into a looping animated GIF offline.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["gif maker", "animated gif", "images to gif", "slideshow gif"],
  guide: {
    whatItDoes:
      "Packs your chosen sequence of images into a looping GIF89a animation completely offline.",
    steps: [
      "Add two or more photos or screenshots.",
      "Move frames into order and choose how long each frame stays visible.",
      "Click Create animated GIF and save the `.gif` file.",
    ],
    tips: ["Use 250–500 ms per frame for readable step-by-step product walkthroughs."],
    goodToKnow: "Images of different sizes are scaled to match the dimensions of the first frame.",
  },
  component: View,
};

export default tool;
