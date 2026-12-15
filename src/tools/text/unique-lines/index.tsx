import { useEffect, useState } from "react";
import { uniqueLines } from "../../../core/engines/textLines";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  TextFileInputField,
  ToolLayout,
} from "../../../core/ui";

function UniqueLinesView() {
  const [input, setInput] = useState("");
  const [matchMode, setMatchMode] = useState<"exact" | "ignore-case">("ignore-case");
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof uniqueLines> | null>(null);

  useEffect(() => {
    setResult(null);
    setCopied(false);
    setError(null);
  }, [input, matchMode, trimLines, removeEmpty]);

  const handleClean = () => {
    setError(null);
    try {
      setResult(
        uniqueLines(input, {
          ignoreCase: matchMode === "ignore-case",
          trimLines,
          removeEmpty,
        })
      );
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not deduplicate those lines.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR LINES" />
          <TextFileInputField
            id="unique-lines-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            placeholder="apple&#10;banana&#10;Apple&#10;cherry"

            exampleText={"apple\nbanana\napple\norange\nbanana"}
          />
        </div>

        <div>
          <StepLabel step={2} label="DUPLICATE MATCHING" />
          <SegmentedChoice<"ignore-case" | "exact">
            ariaLabel="Duplicate matching sensitivity"
            value={matchMode}
            onChange={setMatchMode}
            options={[
              { value: "ignore-case", label: "Ignore upper/lowercase" },
              { value: "exact", label: "Exact match only" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-2.5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={trimLines}
                onChange={(e) => setTrimLines(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Trim extra spaces at start/end of each line
            </label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={removeEmpty}
                onChange={(e) => setRemoveEmpty(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Skip blank lines
            </label>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={handleClean} disabled={!input.trim()}>
          Remove duplicates
        </PrimaryButton>

        {result && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Kept ${result.uniqueCount} unique lines`}
              detail={`Removed ${result.removedCount} duplicate ${result.removedCount === 1 ? "line" : "lines"}`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(result.output);
                setCopied(true);
              }}
              secondaryActionLabel="Save .txt"
              onSecondaryAction={() =>
                void saveOutputFile(result.output, "unique.txt", "text/plain")
              }
            />
            <textarea
              readOnly
              aria-label="Unique lines output"
              rows={6}
              value={result.output}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "unique-lines",
  name: "Remove Duplicate Lines",
  category: "text",
  description: "Keep only unique lines from a list and preserve their original order.",
  status: "ready",
  accepts: [".txt", ".csv"],
  keywords: ["unique", "dedupe", "duplicate", "lines", "clean", "list"],
  guide: {
    whatItDoes:
      "Removes repeated duplicate lines cleanly while telling you how many duplicates were removed.",
    steps: [
      "Paste a list or load a file in step 1.",
      "Choose whether uppercase/lowercase differences count as duplicates.",
      "Press Remove duplicates and copy or save your clean list.",
    ],
    tips: ["Preserves the first occurrence order so your list stays predictable."],
    goodToKnow: "Works quickly even on thousands of lines offline.",
  },

  component: UniqueLinesView,
};

export default tool;
