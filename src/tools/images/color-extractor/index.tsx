import { useEffect, useState } from "react";
import {
  decodeImageBytesToRgba,
  extractDominantPaletteFromRgba,
  type PaletteSwatch,
} from "../../../core/engines/imageEffectsEngine";
import { useFileTransfer } from "../../../core/runtime/fileContext";
import {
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
  const [count, setCount] = useState(6);
  const [swatches, setSwatches] = useState<PaletteSwatch[]>([]);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFile) {
      const next = consumePendingFile();
      if (next) setFile(next);
    }
  }, [pendingFile, consumePendingFile]);

  useEffect(() => {
    setSwatches([]);
    setError(null);
  }, [file, count]);

  const handleExtract = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const found = extractDominantPaletteFromRgba(decoded.rgba, count);
      setSwatches(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not extract colours.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR PHOTO OR DESIGN" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop an image to inspect colours"
              subtitle="Finds dominant HEX & RGB values locally"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="NUMBER OF COLOURS" />
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="colour-count-range" className="font-medium text-[var(--text)]">
              Swatches to extract
            </label>
            <span className="font-mono text-[var(--muted)]">{count}</span>
          </div>
          <input
            id="colour-count-range"
            type="range"
            min={3}
            max={12}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="mt-2 h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <PrimaryButton onClick={() => void handleExtract()} loading={loading} disabled={!file}>
          Extract colours
        </PrimaryButton>

        {swatches.length > 0 && (
          <div className="space-y-4">
            <ResultBar
              headline={`${swatches.length} dominant colours found`}
              detail={swatches.map((s) => s.hex).join(" · ")}
              actionLabel="Save JSON"
              onAction={() =>
                void saveOutputFile(
                  new TextEncoder().encode(JSON.stringify(swatches, null, 2)),
                  "colors.json",
                  "application/json"
                )
              }
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {swatches.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(s.hex);
                    setCopiedHex(s.hex);
                  }}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left hover:border-[var(--accent)]"
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-lg border border-[var(--border)]"
                    style={{ backgroundColor: s.hex }}
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-sm font-semibold text-[var(--text)]">
                      {copiedHex === s.hex ? "Copied!" : s.hex}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {s.percent}% · rgb({s.r},{s.g},{s.b})
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "color-extractor",
  name: "Color Extractor",
  category: "images",
  description: "Sample dominant HEX and RGB colours from any photo or brand graphic offline.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["color extractor", "pick dominant colors", "hex from image", "brand colors"],
  guide: {
    whatItDoes:
      "Analyzes pixel clusters inside your photo and lists the top dominant HEX and RGB colour values.",
    steps: [
      "Drop a photo, illustration, or UI screenshot.",
      "Select how many swatches you want (3 to 12).",
      "Click Extract colours and click any card to copy its HEX code.",
    ],
    tips: ["Use Save JSON to export the extracted palette with exact RGB values and percentages."],
    goodToKnow: "Transparent pixels are ignored cleanly so logos report only ink colours.",
  },
  component: View,
};

export default tool;
