import { useState } from "react";
import { convertSvgBytesToImage } from "../../../core/engines/imageEffectsEngine";
import { buildPlaceholderSvg } from "../../../core/engines/mockupEngine";
import { formatBytes, saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

function View() {
  const [width, setWidth] = useState("800");
  const [height, setHeight] = useState("450");
  const [bgColor, setBgColor] = useState("#E4E2DC");
  const [fgColor, setFgColor] = useState("#5F5E5A");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pngBytes, setPngBytes] = useState<Uint8Array | null>(null);

  const w = Math.max(16, Math.min(4096, Number(width) || 800));
  const h = Math.max(16, Math.min(4096, Number(height) || 450));
  const svg = buildPlaceholderSvg({ width: w, height: h, bgColor, fgColor, label });

  const handleExportPng = async () => {
    setLoading(true);
    setError(null);
    try {
      const rendered = await convertSvgBytesToImage(svg, { width: w, height: h, format: "png" });
      setPngBytes(rendered.bytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render PNG placeholder.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <StepLabel step={1} label="SIZE AND LABEL" />
            <button
              type="button"
              onClick={() => {
                setWidth("1200");
                setHeight("630");
                setBgColor("#EAEFFE");
                setFgColor("#2F5BEA");
                setLabel("Hero Banner 1200×630");
                setPngBytes(null);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)]"
            >
              Try an example
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[var(--text)]">
              Width (px)
              <input
                type="number"
                min={16}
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
                min={16}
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
            Custom label (defaults to dimensions)
            <input
              type="text"
              placeholder={`${w} × ${h}`}
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                setPngBytes(null);
              }}
              className="mt-1 h-11 w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Fill colour
              <input
                type="color"
                value={bgColor}
                onChange={(e) => {
                  setBgColor(e.target.value);
                  setPngBytes(null);
                }}
                className="h-8 w-10 rounded"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
              Text colour
              <input
                type="color"
                value={fgColor}
                onChange={(e) => {
                  setFgColor(e.target.value);
                  setPngBytes(null);
                }}
                className="h-8 w-10 rounded"
              />
            </label>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div
            className="mx-auto max-h-48 overflow-hidden"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              void saveOutputFile(
                new TextEncoder().encode(svg),
                `placeholder-${w}x${h}.svg`,
                "image/svg+xml"
              )
            }
            className="h-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)]"
          >
            Save SVG
          </button>
          <PrimaryButton onClick={() => void handleExportPng()} loading={loading}>
            Export PNG
          </PrimaryButton>
        </div>

        {pngBytes && (
          <ResultBar
            headline={`${w} × ${h} PNG ready`}
            detail={formatBytes(pngBytes.byteLength)}
            actionLabel="Save PNG"
            onAction={() => void saveOutputFile(pngBytes, `placeholder-${w}x${h}.png`, "image/png")}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "placeholder-image",
  name: "Placeholder Image Generator",
  category: "images",
  description: "Generate clean wireframe or mockup placeholder boxes at exact pixel dimensions.",
  status: "ready",
  keywords: ["placeholder image", "dummy image", "wireframe box", "mock size png"],
  guide: {
    whatItDoes:
      "Generates solid SVG or PNG placeholder boxes labelled with dimensions or custom copy.",
    steps: [
      "Enter width, height, and an optional caption.",
      "Pick fill and text colours (or click Try an example).",
      "Save SVG directly or export a raster PNG.",
    ],
    tips: ["Use SVG placeholders inside prototypes so files weigh under 1 KB."],
    goodToKnow: "Zero external placeholder image servers required.",
  },
  component: View,
};

export default tool;
