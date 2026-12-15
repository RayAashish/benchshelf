import { useState } from "react";
import {
  calculatePercentage,
  formatNumber,
  type PercentageMode,
} from "../../../core/engines/calculatorEngine";
import type { Tool } from "../../../core/types";
import { ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function PercentageCalculatorView() {
  const [mode, setMode] = useState<PercentageMode>("percent-of");
  const [a, setA] = useState("20");
  const [b, setB] = useState("150");
  const [copied, setCopied] = useState(false);

  const labels =
    mode === "percent-of"
      ? { first: "Percentage (%)", second: "Of value" }
      : mode === "what-percent"
        ? { first: "Part value", second: "Total value" }
        : { first: "Starting value", second: "New value" };

  let calc: { result: number; summary: string } | null = null;
  let error: string | null = null;
  if (a.trim() && b.trim()) {
    try {
      calc = calculatePercentage(mode, Number(a), Number(b));
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not calculate percentage.";
    }
  }

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="WHAT DO YOU WANT TO FIND?" />
          <SegmentedChoice<PercentageMode>
            ariaLabel="Percentage calculation type"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setCopied(false);
            }}
            options={[
              { value: "percent-of", label: "X% of Y" },
              { value: "what-percent", label: "X is what % of Y" },
              { value: "percent-change", label: "% change X → Y" },
            ]}
          />
        </div>

        <div>
          <StepLabel step={2} label="NUMBERS" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pct-a" className="mb-1 block text-xs font-medium text-[var(--muted)]">
                {labels.first}
              </label>
              <input
                id="pct-a"
                type="number"
                step="any"
                value={a}
                onChange={(e) => {
                  setCopied(false);
                  setA(e.target.value);
                }}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label htmlFor="pct-b" className="mb-1 block text-xs font-medium text-[var(--muted)]">
                {labels.second}
              </label>
              <input
                id="pct-b"
                type="number"
                step="any"
                value={b}
                onChange={(e) => {
                  setCopied(false);
                  setB(e.target.value);
                }}
                className="min-h-[48px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        {calc && (
          <ResultBar
            headline={calc.summary}
            detail={`Exact result: ${formatNumber(calc.result)}`}
            actionLabel={copied ? "Copied" : "Copy result"}
            onAction={() => {
              void navigator.clipboard?.writeText(formatNumber(calc!.result));
              setCopied(true);
            }}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "percentage-calculator",
  name: "Percentage Calculator",
  category: "utilities",
  description: "Work out discounts, percentages of totals, and percentage increases or drops.",
  status: "ready",
  keywords: ["percentage", "percent", "discount", "increase", "decrease", "calculator"],
  guide: {
    whatItDoes:
      "Solves everyday percent questions: X% of Y, what % X is of Y, and percent increase or decrease.",
    steps: [
      "Pick one of the three common percentage calculations.",
      "Enter your two numbers.",
      "Read and copy the rounded result immediately.",
    ],
    tips: ["Useful for quick discounts, tax math, tips, and grade scores."],
    goodToKnow: "Calculates instantaneously on your computer.",
  },

  component: PercentageCalculatorView,
};

export default tool;
