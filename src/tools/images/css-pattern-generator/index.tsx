import { useState } from "react";
import {
  encodeRgbaToImageBytes,
  generateProceduralRgba,
} from "../../../core/engines/imageEffectsEngine";
import { formatBytes, saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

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
  const [colorB, setColorB] = useState("#8B5CF6");
  const colorC = "#10B981";
  const [patternType, setPatternType] = useState<"dots" | "grid" | "stripes" | "checker">("grid");
  const [scale, setScale] = useState(32);
  const noiseAmount = 36;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pngBytes, setPngBytes] = useState<Uint8Array | null>(null);

  const cssSnippet = buildCssPatternCode(patternType, scale, colorA, colorB);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const w = Math.max(32, Math.min(4096, Number(width) || 1200));
      const h = Math.max(32, Math.min(4096, Number(height) || 675));
      const rgba = generateProceduralRgba("pattern", w, h, {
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

          <SegmentedChoice<"dots" | "grid" | "stripes" | "checker">
            ariaLabel="Pattern type"
            value={patternType}
            onChange={(v) => {
              setPatternType(v);
              setPngBytes(null);
            }}
            options={[
              { value: "grid", label: "Grid" },
              { value: "dots", label: "Dots" },
              { value: "stripes", label: "Stripes" },
              { value: "checker", label: "Checker" },
            ]}
          />
          <label className="block text-xs font-medium text-[var(--text)]">
            Tile spacing ({scale}px)
            <input
              type="range"
              min={8}
              max={96}
              step={4}
              value={scale}
              onChange={(e) => {
                setScale(Number(e.target.value));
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

            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Colour 2
              <input
                type="color"
                value={colorB}
                onChange={(e) => {
                  setColorB(e.target.value);
                  setPngBytes(null);
                }}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <StepLabel step={2} label="CSS SNIPPET" />
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]">
            {cssSnippet}
          </pre>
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
  id: "css-pattern-generator",
  name: "CSS Pattern Generator",
  category: "images",
  description:
    "Generate both repeatable CSS `background-image` snippets and matching PNG fallback tiles.",
  status: "ready",
  keywords: [
    "css pattern generator",
    "css grid background",
    "css stripes",
    "repeating css gradient",
  ],
  guide: {
    whatItDoes:
      "Generates zero-image pure CSS repeating patterns (`repeating-linear-gradient` / `radial-gradient`) plus a downloadable PNG tile.",
    steps: [
      "Select Grid, Stripes, Dots, or Checker and tweak spacing and colours.",
      "Copy the ready-to-paste CSS rule or download the matching PNG tile.",
    ],
    tips: ["Pure CSS patterns load instantly with zero extra HTTP requests."],
    goodToKnow: "CSS syntax targets all modern browsers cleanly.",
  },
  component: View,
};

export default tool;
