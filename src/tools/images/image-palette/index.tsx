import { useEffect, useState } from "react";
import {
  convertSvgBytesToImage,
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

export function buildPaletteStripSvg(swatches: PaletteSwatch[]): string {
  const count = Math.max(1, swatches.length);
  const width = count * 160;
  const height = 220;
  const rects = swatches
    .map((s, idx) => {
      const x = idx * 160;
      return `<rect x="${x}" y="0" width="160" height="164" fill="${s.hex}"/>
<rect x="${x}" y="164" width="160" height="56" fill="#FFFFFF"/>
<text x="${x + 80}" y="198" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="600" fill="#1B1B1A">${s.hex}</text>`;
    })
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${rects}</svg>`;
}

export function buildCssVariablesSnippet(swatches: PaletteSwatch[]): string {
  return `:root {\n${swatches.map((s, i) => `  --palette-${i + 1}: ${s.hex};`).join("\n")}\n}`;
}

function View() {
  const { pendingFile, consumePendingFile } = useFileTransfer();
  const [file, setFile] = useState<ToolboxFile | null>(() => consumePendingFile());
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    swatches: PaletteSwatch[];
    pngBytes: Uint8Array;
    cssText: string;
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
  }, [file, count]);

  const handleCreate = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await readToolboxFileBytes(file);
      const decoded = await decodeImageBytesToRgba(raw, file.name);
      const swatches = extractDominantPaletteFromRgba(decoded.rgba, count);
      const svg = buildPaletteStripSvg(swatches);
      const png = await convertSvgBytesToImage(svg, { format: "png" });
      setResult({
        swatches,
        pngBytes: png.bytes,
        cssText: buildCssVariablesSnippet(swatches),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate image palette.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR INSPIRATION PHOTO" />
          {!file ? (
            <DropZone
              compact
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              title="Drop a photo to build a visual palette card"
              subtitle="Creates a downloadable swatch strip + CSS variables"
              onFilesSelected={(files) => files[0] && setFile(files[0])}
            />
          ) : (
            <FileCard file={file} accept={[".png", ".jpg", ".jpeg", ".webp"]} onReplace={setFile} />
          )}
        </div>

        <div>
          <StepLabel step={2} label="PALETTE SIZE" />
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="palette-size-range" className="font-medium text-[var(--text)]">
              Colours in palette strip
            </label>
            <span className="font-mono text-[var(--muted)]">{count}</span>
          </div>
          <input
            id="palette-size-range"
            type="range"
            min={3}
            max={8}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="mt-2 h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <PrimaryButton onClick={() => void handleCreate()} loading={loading} disabled={!file}>
          Generate palette strip
        </PrimaryButton>

        {result && (
          <div className="space-y-4">
            <ResultBar
              headline="Palette strip ready"
              detail={`${result.swatches.length} colours · PNG card`}
              actionLabel="Save PNG strip"
              onAction={() =>
                void saveOutputFile(result.pngBytes, "palette-strip.png", "image/png")
              }
            />
            <div className="flex overflow-hidden rounded-2xl border border-[var(--border)]">
              {result.swatches.map((s) => (
                <div key={s.hex} className="flex-1">
                  <div className="h-20" style={{ backgroundColor: s.hex }} />
                  <div className="bg-[var(--surface)] py-2 text-center font-mono text-xs text-[var(--text)]">
                    {s.hex}
                  </div>
                </div>
              ))}
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]">
              {result.cssText}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "image-palette",
  name: "Image Palette",
  category: "images",
  description: "Generate a shareable PNG swatch card and CSS variables from any photo.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["image palette", "color scheme", "moodboard palette", "palette png"],
  guide: {
    whatItDoes:
      "Generates a tidy printable swatch strip PNG with labelled HEX codes plus ready-to-paste CSS `:root` variables.",
    steps: [
      "Drop an inspiration photo or artwork.",
      "Pick 3 to 8 swatch columns.",
      "Click Generate palette strip and save the PNG card.",
    ],
    tips: ["Keep the generated CSS variables block handy for theme files."],
    goodToKnow: "Extracts pixel clusters locally without uploading photos.",
  },
  component: View,
};

export default tool;
