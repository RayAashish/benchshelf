import { useMemo, useState } from "react";
import { computeTextDiff } from "../../../core/engines/diffEngine";
import type { Tool } from "../../../core/types";
import { SegmentedChoice, StepLabel, ToolLayout } from "../../../core/ui";

function DiffCheckerView() {
  const [original, setOriginal] = useState("Line one\nLine two\nLine three");
  const [modified, setModified] = useState("Line one\nLine 2 (updated)\nLine three\nLine four");
  const [mode, setMode] = useState<"lines" | "words">("lines");

  const diff = useMemo(() => computeTextDiff(original, modified, mode), [original, modified, mode]);

  return (
    <ToolLayout title={tool.name} description={tool.description} wide>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <StepLabel
              step={1}
              label="ORIGINAL TEXT"
              rightSlot={
                <button
                  type="button"
                  onClick={() => {
                    setOriginal("Name: Ada\nRole: Engineer\nMode: Online");
                    setModified(
                      "Name: Ada\nRole: Principal Engineer\nMode: 100% Local\nApp: Benchshelf"
                    );
                  }}
                  className="cursor-pointer rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
                >
                  Try an example
                </button>
              }
            />
            <textarea
              aria-label="Original text"
              rows={7}
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
            />
          </div>
          <div>
            <StepLabel step={2} label="CHANGED TEXT" />
            <textarea
              aria-label="Changed text"
              rows={7}
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
            />
          </div>
        </div>

        <SegmentedChoice<"lines" | "words">
          ariaLabel="Diff comparison mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "lines", label: "Compare by lines" },
            { value: "words", label: "Compare by words" },
          ]}
        />

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-[var(--muted)]">
            <span>DIFFERENCES</span>
            <span>
              {diff.identical
                ? "Both texts are identical"
                : `+${diff.addedCount} added, -${diff.removedCount} removed`}
            </span>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed">
            {diff.segments.map((seg, idx) => {
              if (seg.type === "added") {
                return (
                  <span
                    key={idx}
                    className="bg-[var(--success-surface)] text-[var(--success-text)]"
                  >
                    {seg.value}
                  </span>
                );
              }
              if (seg.type === "removed") {
                return (
                  <span
                    key={idx}
                    className="bg-[var(--error-surface)] text-[var(--error-text)] line-through"
                  >
                    {seg.value}
                  </span>
                );
              }
              return (
                <span key={idx} className="text-[var(--text)]">
                  {seg.value}
                </span>
              );
            })}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "diff-checker",
  name: "Diff Checker",
  category: "developer",
  description: "Compare two blocks of text and highlight every added or removed part.",
  status: "ready",
  accepts: [".txt", ".md"],
  keywords: ["diff", "compare", "text", "changes", "patch"],
  guide: {
    whatItDoes:
      "Compares two blocks of text line by line or word by word and highlights what changed.",
    steps: [
      "Paste original text on the left and updated text on the right.",
      "Pick Compare by lines or Compare by words.",
      "Scan the green additions and red removals below.",
    ],
    tips: ["Use Compare by words to spot tiny edits inside long paragraphs."],
    goodToKnow: "Updates instantly as you edit with zero network calls.",
  },

  component: DiffCheckerView,
};

export default tool;
