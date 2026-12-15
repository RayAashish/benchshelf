import { useEffect, useState } from "react";
import { sortLines, type SortMode } from "../../../core/engines/textLines";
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

function SortLinesView() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<SortMode>("az");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ output: string; lineCount: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setCopied(false);
    setError(null);
  }, [input, mode, ignoreCase, removeEmpty]);

  const handleSort = () => {
    setError(null);
    try {
      setResult(sortLines(input, mode, { ignoreCase, removeEmpty }));
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not sort those lines.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR LINES" />
          <TextFileInputField
            id="sort-lines-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            placeholder="Banana&#10;apple&#10;Cherry"

            exampleText={"banana\napple\ncherry\ndate"}
          />
        </div>

        <div>
          <StepLabel step={2} label="ORDER" />
          <SegmentedChoice<SortMode>
            ariaLabel="Sort order"
            value={mode}
            onChange={setMode}
            options={[
              { value: "az", label: "A → Z" },
              { value: "za", label: "Z → A" },
              { value: "numeric", label: "1 → 9" },
              { value: "length", label: "Shortest first" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-2.5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={ignoreCase}
                onChange={(e) => setIgnoreCase(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Ignore uppercase/lowercase differences
            </label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={removeEmpty}
                onChange={(e) => setRemoveEmpty(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Remove blank lines
            </label>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={handleSort} disabled={!input.trim()}>
          Sort lines
        </PrimaryButton>

        {result && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Sorted ${result.lineCount} lines`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(result.output);
                setCopied(true);
              }}
              secondaryActionLabel="Save .txt"
              onSecondaryAction={() =>
                void saveOutputFile(result.output, "sorted.txt", "text/plain")
              }
            />
            <textarea
              readOnly
              aria-label="Sorted lines output"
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
  id: "sort-lines",
  name: "Sort Lines",
  category: "text",
  description: "Sort a list of lines alphabetically, numerically, or by length.",
  status: "ready",
  accepts: [".txt", ".csv"],
  keywords: ["sort", "lines", "alphabetical", "order", "list", "az"],
  guide: {
    whatItDoes: "Sorts lines alphabetically (A–Z or Z–A), naturally by numbers, or by line length.",
    steps: [
      "Paste lines or load a text file in step 1.",
      "Pick ascending, descending, or numeric sort.",
      "Press Sort lines and copy or save.",
    ],
    tips: ["Open More options to trim extra spaces before sorting."],
    goodToKnow: "All text stays strictly inside your session memory.",
  },

  component: SortLinesView,
};

export default tool;
