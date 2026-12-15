import { useEffect, useState } from "react";
import {
  combineImagesRgba,
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
} from "../../../core/engines/imageEffectsEngine";
import { createZipArchive } from "../../../core/engines/zipEngine";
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
  const layout = "grid" as const;
  const [gapPx, setGapPx] = useState(2);
  const [cols, setCols] = useState(4);
  const [bgHex, setBgHex] = useState("#FFFFFF");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    bytes: Uint8Array;
    width: number;
    height: number;
    count: number;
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
  }, [files, layout, gapPx, cols, bgHex]);

  const handleRun = async () => {
    if (files.length === 0) {
      setError("Please add at least one image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const decoded = await Promise.all(
        files.map(async (f) => {
          const raw = await readToolboxFileBytes(f);
          const dec = await decodeImageBytesToRgba(raw, f.name);
          return { rgba: dec.rgba, width: dec.width, height: dec.height, name: f.name };
        })
      );
      const effectiveLayout = "grid";
      const combined = combineImagesRgba(decoded, effectiveLayout, {
        gapPx,
        cols,
        backgroundHex: bgHex,
      });
      const pngBytes = await encodeRgbaToImageBytes(
        combined.rgba,
        combined.width,
        combined.height,
        "png"
      );

      const atlas = { width: combined.width, height: combined.height, frames: combined.rects };
      const zipBytes = await createZipArchive(
        [
          { name: "spritesheet.png", bytes: pngBytes },
          { name: "atlas.json", bytes: new TextEncoder().encode(JSON.stringify(atlas, null, 2)) },
        ],
        "balanced"
      );
      setResult({
        bytes: zipBytes,
        width: combined.width,
        height: combined.height,
        count: combined.rects.length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not combine images.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR IMAGES" />
          <DropZone
            compact
            multiple
            accept={[".png", ".jpg", ".jpeg", ".webp"]}
            title="Drop images in order"
            subtitle="Everything combines locally without uploads"
            onFilesSelected={(picked) => setFiles((prev) => [...prev, ...picked])}
          />
          <div className="mt-3">
            <MultiFileList files={files} onChange={setFiles} />
          </div>
        </div>

        <div className="space-y-4">
          <StepLabel step={2} label="LAYOUT SETTINGS" />

          <div className="flex items-center justify-between gap-4">
            <label htmlFor="grid-cols" className="text-xs font-medium text-[var(--text)]">
              Columns ({cols})
            </label>
            <input
              id="grid-cols"
              type="range"
              min={2}
              max={8}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="h-2 w-48 accent-[var(--accent)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Gap (px): {gapPx}
              <input
                type="range"
                min={0}
                max={64}
                step={2}
                value={gapPx}
                onChange={(e) => setGapPx(Number(e.target.value))}
                className="mt-2 h-2 w-full accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)]">
              Background
              <input
                type="color"
                value={bgHex}
                onChange={(e) => setBgHex(e.target.value)}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <PrimaryButton
          onClick={() => void handleRun()}
          loading={loading}
          disabled={files.length === 0}
        >
          Build sprite sheet ZIP
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Combined ${result.count} images`}
            detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel={"Save ZIP"}
            onAction={() =>
              void saveOutputFile(result.bytes, "sprite-sheet.zip", "application/zip")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "sprite-sheet-generator",
  name: "Sprite Sheet Generator",
  category: "images",
  description:
    "Pack game sprites into one aligned PNG sheet alongside exact JSON frame coordinates.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["sprite sheet", "game sprites", "texture atlas", "spritesheet json"],
  guide: {
    whatItDoes:
      "Arranges your individual sprite PNGs into a grid texture atlas and exports matching JSON bounding-box rectangles.",
    steps: [
      "Drop individual sprite frames (PNG with transparency works best).",
      "Adjust grid columns and padding pixels.",
      "Click Build sprite sheet ZIP to download spritesheet.png + atlas.json.",
    ],
    tips: [
      "Keep 2px padding between sprites to prevent texture bleeding when zoomed inside game engines.",
    ],
    goodToKnow: "All frame names inside atlas.json preserve your original filenames cleanly.",
  },
  component: View,
};

export default tool;
