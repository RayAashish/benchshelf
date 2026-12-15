import { useEffect, useState } from "react";
import {
  decodeImageBytesToRgba,
  encodeRgbaToImageBytes,
  splitRgbaGrid,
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
  FileCard,
  PrimaryButton,
  ResultBar,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ zipBytes: Uint8Array; tileCount: number } | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [file, cols, rows]);

  const handleSplit = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const tiles = splitRgbaGrid(decoded.rgba, decoded.width, decoded.height, cols, rows);
      const files: Array<{ name: string; bytes: Uint8Array }> = [];
      for (const tile of tiles) {
        const png = await encodeRgbaToImageBytes(tile.rgba, tile.width, tile.height, "png");
        files.push({ name: `tile-r${tile.row + 1}-c${tile.col + 1}.png`, bytes: png });
      }
      const zipBytes = await createZipArchive(files, "balanced");
      setResult({ zipBytes, tileCount: tiles.length });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not split image grid.");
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
              title="Drop an image to slice into tiles"
              subtitle="Great for carousel grids and tile maps"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-[var(--text)]">
            Columns ({cols})
            <input
              type="range"
              min={1}
              max={8}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="mt-2 h-2 w-full accent-[var(--accent)]"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Rows ({rows})
            <input
              type="range"
              min={1}
              max={8}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="mt-2 h-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <PrimaryButton onClick={() => void handleSplit()} loading={loading} disabled={!file}>
          Split into {cols * rows} PNG tiles
        </PrimaryButton>

        {result && (
          <ResultBar
            headline={`Split into ${result.tileCount} tiles`}
            detail={`${formatBytes(result.zipBytes.byteLength)} ZIP`}
            actionLabel="Save ZIP"
            onAction={() =>
              void saveOutputFile(result.zipBytes, "image-tiles.zip", "application/zip")
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-split",
  name: "Image Split",
  category: "images",
  description: "Slice any photo or sprite sheet into an even grid of PNG tiles in a ZIP.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["split image", "slice grid", "3x3 grid", "tile cutter", "sprite slicer"],
  guide: {
    whatItDoes:
      "Divides an image cleanly across your chosen column and row counts and packs numbered PNG tiles into a ZIP.",
    steps: [
      "Choose an image or wide panorama.",
      "Pick how many Columns and Rows you want (e.g. 3×3 or 3×1).",
      "Click Split into PNG tiles and save the ZIP.",
    ],
    tips: ["Use 3 columns × 1 row to prepare wide panoramas for multi-slide carousels."],
    goodToKnow: "Tiles remain lossless PNG files inside the ZIP.",
  },
  component: View,
};

export default tool;
