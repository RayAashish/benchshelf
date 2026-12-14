import { useState } from "react";
import type { Tool } from "../../core/types";
import { PrimaryButton, ResultBar, SegmentedChoice, StepLabel, ToolLayout } from "../../core/ui";

const PRESETS = [
  { id: "standard", label: "Standard" },
  { id: "compact", label: "Compact" },
] as const;

export function runTemplateTool(input: string, mode: "standard" | "compact"): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Please enter some text first.");
  }
  return mode === "compact" ? trimmed.replace(/\s+/g, " ") : trimmed;
}

function TemplateToolView() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"standard" | "compact">("standard");
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = () => {
    setError(null);
    try {
      setOutput(runTemplateTool(input, mode));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not process that input.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR INPUT" />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
            placeholder="Paste text here..."
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
          />
        </div>

        <div>
          <StepLabel step={2} label="MODE" />
          <SegmentedChoice<"standard" | "compact">
            ariaLabel="Processing mode"
            value={mode}
            onChange={setMode}
            options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
          />
        </div>

        <PrimaryButton onClick={handleRun}>Run</PrimaryButton>

        {output !== null && (
          <ResultBar
            headline="Done."
            detail={`${output.length} characters`}
            actionLabel="Copy"
            onAction={() => navigator.clipboard?.writeText(output)}
          />
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "__SLUG__",
  name: "__NAME__",
  category: "__CATEGORY__" as Tool["category"],
  description: "One plain-language sentence describing what this tool does.",
  status: "ready",
  keywords: ["__SLUG__"],
  component: TemplateToolView,
};

export default tool;
