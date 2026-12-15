import { useState } from "react";
import { buildGradientCss } from "../../../core/engines/colorEngine";
import type { Tool } from "../../../core/types";
import { MoreOptions, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function GradientGeneratorView() {
  const [kind, setKind] = useState<"linear" | "radial" | "conic">("linear");
  const [angle, setAngle] = useState(135);
  const [startColor, setStartColor] = useState("#2F5BEA");
  const [endColor, setEndColor] = useState("#7CA0FF");
  const [copied, setCopied] = useState(false);

  const cssValue = buildGradientCss(kind, angle, [
    { color: startColor, position: 0 },
    { color: endColor, position: 100 },
  ]);
  const fullCss = `background: ${cssValue};`;

  return (
    <ToolLayout title={tool.name} description={tool.description}>
      <div className="space-y-6">
        <div
          aria-label="Gradient preview"
          className="h-44 w-full rounded-2xl border border-[var(--border)] shadow-[var(--shadow-card)]"
          style={{ background: cssValue }}
        />

        <div>
          <StepLabel step={1} label="COLORS" />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
              <span className="text-sm font-medium text-[var(--text)]">Start</span>
              <input
                aria-label="Start color"
                type="color"
                value={startColor}
                onChange={(e) => {
                  setCopied(false);
                  setStartColor(e.target.value.toUpperCase());
                }}
                className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--input-border)] bg-transparent p-0.5"
              />
            </label>
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
              <span className="text-sm font-medium text-[var(--text)]">End</span>
              <input
                aria-label="End color"
                type="color"
                value={endColor}
                onChange={(e) => {
                  setCopied(false);
                  setEndColor(e.target.value.toUpperCase());
                }}
                className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--input-border)] bg-transparent p-0.5"
              />
            </label>
          </div>
        </div>

        <div>
          <StepLabel step={2} label="STYLE" />
          <SegmentedChoice<"linear" | "radial" | "conic">
            ariaLabel="Gradient type"
            value={kind}
            onChange={(val) => {
              setCopied(false);
              setKind(val);
            }}
            options={[
              { value: "linear", label: "Linear" },
              { value: "radial", label: "Radial" },
              { value: "conic", label: "Conic" },
            ]}
          />
        </div>

        {kind !== "radial" && (
          <MoreOptions label={`Angle (${angle}°)`}>
            <div className="flex items-center gap-4">
              <label htmlFor="gradient-angle" className="text-sm font-medium text-[var(--text)]">
                Angle
              </label>
              <input
                id="gradient-angle"
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => {
                  setCopied(false);
                  setAngle(Number(e.target.value));
                }}
                className="flex-1"
              />
              <span className="w-12 text-right font-mono text-sm text-[var(--muted)]">
                {angle}°
              </span>
            </div>
          </MoreOptions>
        )}

        <ResultBar
          headline="CSS ready"
          detail={fullCss}
          actionLabel={copied ? "Copied" : "Copy CSS"}
          onAction={() => {
            void navigator.clipboard?.writeText(fullCss);
            setCopied(true);
          }}
        />
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "gradient",
  name: "Gradient Generator",
  category: "design",
  description: "Design smooth CSS gradients visually and copy the ready-to-use CSS.",
  status: "ready",
  keywords: ["gradient", "css", "linear", "radial", "colors", "background"],
  guide: {
    whatItDoes:
      "Creates smooth linear or radial CSS gradients and exports the ready-to-paste CSS rule.",
    steps: [
      "Choose two or more colours and pick linear or radial direction.",
      "Adjust angle or colour stops until the preview looks right.",
      "Copy the generated CSS background code.",
    ],
    tips: ["135deg works cleanly for subtle hero cards and buttons."],
    goodToKnow: "Generates standard CSS gradients with no vendor lock-in.",
  },

  component: GradientGeneratorView,
};

export default tool;
