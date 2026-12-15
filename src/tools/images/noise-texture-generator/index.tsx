import { useState } from "react";
import {
  encodeRgbaToImageBytes,
  generateProceduralRgba,
} from "../../../core/engines/imageEffectsEngine";
import { formatBytes, saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

export function buildCssPatternCode(
  patternType: "dots" | "grid" | "stripes" | "checker",
  scale: number,
  colorA: string,
  colorB: string
): string {
  const s = Math.max(8, scale);
  if (patternType === "dots") {
    return `background-color: ${colorA};
background-image: radial-gradient(${colorB} 22%, transparent 22%);
background-size: ${s}px ${s}px;`;
  }
  if (patternType === "grid") {
    return `background-color: ${colorA};
background-image: linear-gradient(to right, ${colorB} 2px, transparent 2px), linear-gradient(to bottom, ${colorB} 2px, transparent 2px);
background-size: ${s}px ${s}px;`;
  }
  if (patternType === "stripes") {
    return `background-color: ${colorA};
background-image: repeating-linear-gradient(45deg, ${colorB}, ${colorB} ${Math.round(s / 2)}px, transparent ${Math.round(s / 2)}px, transparent ${s}px);`;
  }
  return `background-color: ${colorA};
background-image: conic-gradient(${colorB} 90deg, ${colorA} 90deg 180deg, ${colorB} 180deg 270deg, ${colorA} 270deg);
background-size: ${s * 2}px ${s * 2}px;`;
}

function View() {
  const [width, setWidth] = useState("1200");
  const [height, setHeight] = useState("675");
  const [colorA, setColorA] = useState("#2F5BEA");
  const colorB = "#8B5CF6";
  const colorC = "#10B981";
  const patternType = "grid" as const;
  const scale = 32;
  const [noiseAmount, setNoiseAmount] = useState(36);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pngBytes, setPngBytes] = useState<Uint8Array | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const w = Math.max(32, Math.min(4096, Number(width) || 1200));
      const h = Math.max(32, Math.min(4096, Number(height) || 675));
      const rgba = generateProceduralRgba("noise", w, h, {
        colorA,
        colorB,
        colorC,
        patternType,
        scale,
        noiseAmount,
      });
      const bytes = await encodeRgbaToImageBytes(rgba, w, h, "png");
      setPngBytes(bytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-4">
          <StepLabel step={1} label="CANVAS DIMENSIONS AND COLOURS" />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Width (px)
              <input
                type="number"
                min={32}
                max={4096}
                value={width}
                onChange={(e) => {
                  setWidth(e.target.value);
                  setPngBytes(null);
                }}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text)]">
              Height (px)
              <input
                type="number"
                min={32}
                max={4096}
                value={height}
                onChange={(e) => {
                  setHeight(e.target.value);
                  setPngBytes(null);
                }}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-[var(--text)]">
            Noise strength ({noiseAmount})
            <input
              type="range"
              min={8}
              max={90}
              step={2}
              value={noiseAmount}
              onChange={(e) => {
                setNoiseAmount(Number(e.target.value));
                setPngBytes(null);
              }}
              className="mt-1 h-2 w-full accent-[var(--accent)]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Colour 1
              <input
                type="color"
                value={colorA}
                onChange={(e) => {
                  setColorA(e.target.value);
                  setPngBytes(null);
                }}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <PrimaryButton onClick={() => void handleGenerate()} loading={loading}>
          Generate PNG
        </PrimaryButton>

        {pngBytes && (
          <ResultBar
            headline="Image generated"
            detail={`${width} × ${height} PNG · ${formatBytes(pngBytes.byteLength)}`}
            actionLabel="Save PNG"
            onAction={() => void saveOutputFile(pngBytes, `${tool.id}.png`, "image/png")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "noise-texture-generator",
  name: "Noise Texture Generator",
  category: "images",
  description: "Build subtle monochromatic film grain and tactile paper noise PNG overlays.",
  status: "ready",
  keywords: ["noise texture", "film noise png", "paper grain", "subtle noise overlay"],
  guide: {
    whatItDoes:
      "Applies subtle tonal grain over a base neutral or coloured canvas for tactile card and slide backgrounds.",
    steps: [
      "Pick your canvas size and base colour.",
      "Adjust Noise strength from subtle paper (18) to heavy grain (70).",
      "Click Generate PNG and save.",
    ],
    tips: [
      "Overlay generated grain over UI gradients at 5–10% opacity in design apps to prevent banding.",
    ],
    goodToKnow: "Outputs lossless PNG cleanly in memory.",
  },
  component: View,
};

export default tool;
