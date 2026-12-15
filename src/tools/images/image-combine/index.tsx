import { useEffect, useState } from "react";
import {
  combineImagesRgba,
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
} from "../../../core/engines/imageEffectsEngine";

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
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [files, setFiles] = useState<ToolboxFile[]>(() => {
    const first = consumePendingFile();
    return first ? [first] : [];
  });
  const [layout, setLayout] = useState<"horizontal" | "vertical" | "grid">("horizontal");
  const [gapPx, setGapPx] = useState(12);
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
      const effectiveLayout = layout;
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

      setResult({
        bytes: pngBytes,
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
          <SegmentedChoice<"horizontal" | "vertical" | "grid">
            ariaLabel="Combine layout"
            value={layout}
            onChange={setLayout}
            options={[
              { value: "horizontal", label: "Side by side" },
              { value: "vertical", label: "Stacked" },
              { value: "grid", label: "Grid" },
            ]}
          />
          {layout === "grid" && (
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
          )}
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
          Combine images
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Combined ${result.count} images`}
            detail={`${result.width} × ${result.height} · ${formatBytes(result.bytes.byteLength)}`}
            actionLabel={"Save PNG"}
            onAction={() => void saveOutputFile(result.bytes, "image-combine.png", "image/png")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-combine",
  name: "Image Combine",
  category: "images",
  description:
    "Merge multiple photos side by side, stacked vertically, or arranged in a neat grid.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["combine images", "merge photos", "join images", "collage grid"],
  guide: {
    whatItDoes:
      "Stitches two or more photos cleanly together with optional spacing and background padding.",
    steps: [
      "Add multiple images in step 1.",
      "Pick Side by side, Stacked vertically, or Grid layout and adjust spacing.",
      "Click Combine images and save.",
    ],
    tips: ["Set spacing to 0px for seamless side-by-side comparisons."],
    goodToKnow: "Smaller images centre automatically along the perpendicular axis.",
  },
  component: View,
};

export default tool;
