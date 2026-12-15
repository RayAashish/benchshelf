import { useEffect, useState } from "react";
import { jsonToCsv } from "../../../core/engines/dataConvert";
import { saveOutputFile } from "../../../core/runtime/fileTypes";
import type { Tool } from "../../../core/types";
import {
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  TextFileInputField,
  ToolLayout,
} from "../../../core/ui";

function JsonToCsvView() {
  const [input, setInput] = useState("");
  const [delimiter, setDelimiter] = useState<"," | ";" | "\t">(",");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ csv: string; rowCount: number } | null>(null);

  useEffect(() => {
    setResult(null);
    setCopied(false);
    setError(null);
  }, [input, delimiter]);

  const handleConvert = () => {
    setError(null);
    try {
      setResult(jsonToCsv(input, delimiter));
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not convert that JSON.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR JSON" />
          <TextFileInputField
            id="json-csv-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            monospace
            placeholder='[{"name":"Ada","city":"London"}]'

            exampleText={
              '[{"name":"Ada","role":"Engineer"},{"name":"Grace","role":"Compiler Pioneer"}]'
            }
          />
        </div>

        <div>
          <StepLabel step={2} label="SEPARATOR" />
          <SegmentedChoice<"," | ";" | "\t">
            ariaLabel="CSV delimiter"
            value={delimiter}
            onChange={setDelimiter}
            options={[
              { value: ",", label: "Comma (,)" },
              { value: ";", label: "Semicolon (;)" },
              { value: "\t", label: "Tab (TSV)" },
            ]}
          />
        </div>

        <PrimaryButton onClick={handleConvert} disabled={!input.trim()}>
          Convert to CSV
        </PrimaryButton>

        {result && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Built ${result.rowCount} ${result.rowCount === 1 ? "row" : "rows"}`}
              detail="Ready for Excel, Numbers, or Sheets"
              actionLabel="Save .csv"
              onAction={() => void saveOutputFile(result.csv, "data.csv", "text/csv")}
              secondaryActionLabel={copied ? "Copied" : "Copy"}
              onSecondaryAction={() => {
                void navigator.clipboard?.writeText(result.csv);
                setCopied(true);
              }}
            />
            <textarea
              readOnly
              aria-label="Converted CSV output"
              rows={8}
              value={result.csv}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "json-csv",
  name: "JSON to CSV",
  category: "data",
  description: "Convert a JSON array into a CSV table you can open in a spreadsheet.",
  status: "ready",
  accepts: [".json"],
  keywords: ["json", "csv", "tsv", "export", "spreadsheet", "table"],
  guide: {
    whatItDoes: "Flattens an array of JSON objects into a clean CSV spreadsheet file.",
    steps: [
      "Paste a JSON array or load a .json file in step 1.",
      "Choose delimiter options if needed.",
      "Press Convert to CSV and copy or download the .csv file.",
    ],
    tips: ["Works best with an array of flat objects like [{ name: 'Ana', age: 30 }]."],
    goodToKnow: "Values containing commas or line breaks are safely quoted.",
  },

  component: JsonToCsvView,
};

export default tool;
