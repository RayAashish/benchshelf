import { useEffect, useState } from "react";
import { csvToJson } from "../../../core/engines/dataConvert";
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

function CsvToJsonView() {
  const [input, setInput] = useState("");
  const [formatStyle, setFormatStyle] = useState<"pretty" | "compact">("pretty");
  const [hasHeader, setHasHeader] = useState(true);
  const [delimiter, setDelimiter] = useState<"auto" | "," | ";" | "\t">("auto");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ json: string; rowCount: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setCopied(false);
    setError(null);
  }, [input, formatStyle, hasHeader, delimiter]);

  const handleConvert = () => {
    setError(null);
    try {
      const out = csvToJson(input, {
        pretty: formatStyle === "pretty",
        hasHeader,
        delimiter: delimiter === "auto" ? undefined : delimiter,
      });
      setResult(out);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not convert that CSV.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR CSV" />
          <TextFileInputField
            id="csv-json-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            monospace
            placeholder="name,role,city&#10;Ada,Mathematician,London"

            exampleText={"name,role,city\nAda,Engineer,London\nLinus,Maintainer,Helsinki"}
          />
        </div>

        <div>
          <StepLabel step={2} label="FORMAT" />
          <SegmentedChoice<"pretty" | "compact">
            ariaLabel="JSON output style"
            value={formatStyle}
            onChange={setFormatStyle}
            options={[
              { value: "pretty", label: "Formatted (easy to read)" },
              { value: "compact", label: "Compact (one line)" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-3">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={hasHeader}
                onChange={(e) => setHasHeader(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              First row contains column names
            </label>
            <div>
              <label
                htmlFor="csv-delim"
                className="mb-1 block text-xs font-medium text-[var(--muted)]"
              >
                Separator
              </label>
              <select
                id="csv-delim"
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value as "auto" | "," | ";" | "\t")}
                className="min-h-[44px] w-full rounded-xl border border-[var(--input-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              >
                <option value="auto">Detect automatically</option>
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value={"\t"}>Tab (TSV)</option>
              </select>
            </div>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={handleConvert} disabled={!input.trim()}>
          Convert to JSON
        </PrimaryButton>

        {result && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Converted ${result.rowCount} ${result.rowCount === 1 ? "row" : "rows"}`}
              detail={`${result.json.length.toLocaleString()} characters`}
              actionLabel="Save .json"
              onAction={() => void saveOutputFile(result.json, "data.json", "application/json")}
              secondaryActionLabel={copied ? "Copied" : "Copy"}
              onSecondaryAction={() => {
                void navigator.clipboard?.writeText(result.json);
                setCopied(true);
              }}
            />
            <textarea
              readOnly
              aria-label="Converted JSON output"
              rows={8}
              value={result.json}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "csv-json",
  name: "CSV to JSON",
  category: "data",
  description: "Turn spreadsheet CSV data into clean JSON objects.",
  status: "ready",
  accepts: [".csv", ".tsv"],
  keywords: ["csv", "tsv", "json", "convert", "spreadsheet", "table"],
  guide: {
    whatItDoes: "Turns comma-separated spreadsheet text or CSV files into structured JSON arrays.",
    steps: [
      "Paste CSV text or load a .csv file in step 1.",
      "Choose whether you want formatted JSON or compact JSON.",
      "Press Convert and copy or save the JSON file.",
    ],
    tips: [
      "Use Try an example first to see how headers turn into JSON keys.",
      "Open More options if your file uses semicolons or tabs instead of commas.",
    ],
    goodToKnow: "Assumes the first row holds column headers unless turned off in options.",
  },

  component: CsvToJsonView,
};

export default tool;
