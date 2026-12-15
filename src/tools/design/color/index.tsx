import { useState } from "react";
import { parseColorString } from "../../../core/engines/colorEngine";
import type { Tool } from "../../../core/types";
import { StepLabel, ToolLayout } from "../../../core/ui";

function ColorConverterView() {
  const [input, setInput] = useState("#2F5BEA");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  let parsed: ReturnType<typeof parseColorString> | null = null;
  let error: string | null = null;
  if (input.trim()) {
    try {
      parsed = parseColorString(input);
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not read that color.";
    }
  }

  const copy = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedKey(key);
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR COLOR" />
          <div className="flex items-center gap-3">
            <input
              aria-label="Pick color visually"
              type="color"
              value={parsed ? parsed.hex : "#2F5BEA"}
              onChange={(e) => {
                setCopiedKey(null);
                setInput(e.target.value.toUpperCase());
              }}
              className="h-12 w-16 shrink-0 cursor-pointer rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-1"
            />
            <input
              aria-label="Color value (HEX, RGB, or HSL)"
              type="text"
              value={input}
              onChange={(e) => {
                setCopiedKey(null);
                setInput(e.target.value);
              }}
              placeholder="#2F5BEA or rgb(47, 91, 234)"
              className="min-h-[48px] w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] px-4 font-mono text-sm text-[var(--text)]"
            />
          </div>
        </div>

        {parsed && (
          <div className="space-y-4">
            <div
              className="flex h-24 items-end justify-between rounded-2xl border border-[var(--border)] p-4"
              style={{ backgroundColor: parsed.hex }}
            >
              <span className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#1B1B1A]">
                Contrast on white: {parsed.contrastOnWhite}:1
              </span>
              <span className="rounded-lg bg-[#151514]/90 px-2.5 py-1 text-xs font-semibold text-[#F2F1ED]">
                Contrast on black: {parsed.contrastOnBlack}:1
              </span>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              {(
                [
                  { key: "hex", label: "HEX", val: parsed.hex },
                  { key: "rgb", label: "RGB", val: parsed.rgbCss },
                  { key: "hsl", label: "HSL", val: parsed.hslCss },
                  {
                    key: "cmyk",
                    label: "CMYK",
                    val: `cmyk(${parsed.cmyk.c}%, ${parsed.cmyk.m}%, ${parsed.cmyk.y}%, ${parsed.cmyk.k}%)`,
                  },
                ] as const
              ).map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div>
                    <div className="text-xs font-medium text-[var(--muted)]">{row.label}</div>
                    <div className="font-mono text-sm text-[var(--text)]">{row.val}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(row.key, row.val)}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                  >
                    {copiedKey === row.key ? "Copied" : "Copy"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "color",
  name: "Color Converter",
  category: "design",
  description: "Convert colors between HEX, RGB, HSL, and CMYK and check contrast.",
  status: "ready",
  keywords: ["color", "hex", "rgb", "hsl", "cmyk", "contrast", "picker"],
  guide: {
    whatItDoes: "Converts colours smoothly between HEX, RGB, and HSL values with instant preview.",
    steps: [
      "Pick a colour using the swatch or type any HEX, RGB, or HSL code.",
      "Inspect the live swatch and converted codes below.",
      "Click Copy next to whichever colour format you need.",
    ],
    tips: ["Short 3-digit hex codes like #36f expand cleanly too."],
    goodToKnow: "Helps match CSS or design colours without searching online tools.",
  },

  component: ColorConverterView,
};

export default tool;
