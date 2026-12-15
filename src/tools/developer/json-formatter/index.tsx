import { useEffect, useState } from "react";
import { formatJsonText } from "../../../core/engines/dataConvert";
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

function JsonFormatterView() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"pretty-2" | "pretty-4" | "minify">("pretty-2");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [input, mode]);

  const handleFormat = () => {
    setError(null);
    try {
      const res = formatJsonText(input, mode);
      setOutput(res.formatted);
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not format that JSON.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR JSON" />
          <TextFileInputField
            id="json-formatter-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            monospace
            placeholder='{"hello":"world","items":[1,2,3]}'

            exampleText={'{"app":"Benchshelf","localOnly":true,"tools":["compress","merge"]}'}
          />
        </div>

        <div>
          <StepLabel step={2} label="STYLE" />
          <SegmentedChoice<"pretty-2" | "pretty-4" | "minify">
            ariaLabel="JSON formatting style"
            value={mode}
            onChange={setMode}
            options={[
              { value: "pretty-2", label: "2 spaces" },
              { value: "pretty-4", label: "4 spaces" },
              { value: "minify", label: "Minify" },
            ]}
          />
        </div>

        <PrimaryButton onClick={handleFormat} disabled={!input.trim()}>
          Format JSON
        </PrimaryButton>

        {output !== null && (
          <div className="space-y-3">
            <ResultBar
              headline="Done. Valid JSON"
              detail={`${output.length.toLocaleString()} characters`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(output);
                setCopied(true);
              }}
              secondaryActionLabel="Save .json"
              onSecondaryAction={() =>
                void saveOutputFile(output, "formatted.json", "application/json")
              }
            />
            <textarea
              readOnly
              aria-label="Formatted JSON output"
              rows={9}
              value={output}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "json-formatter",
  name: "JSON Formatter",
  category: "developer",
  description: "Format, indent, minify, and check JSON for errors.",
  status: "ready",
  accepts: [".json"],
  keywords: ["json", "format", "pretty", "beautify", "minify", "validate", "lint"],
  guide: {
    whatItDoes: "Pretty-prints, validates, and minifies JSON data cleanly on your computer.",
    steps: [
      "Paste messy JSON or load a .json file in step 1.",
      "Choose Format (2 spaces), Format (4 spaces), or Minify.",
      "Press Format JSON and copy or save the valid output.",
    ],
    tips: ["Shows clear syntax line messages if a comma or brace is missing."],
    goodToKnow: "Safe for private API payloads or local config dumps.",
  },

  component: JsonFormatterView,
};

export default tool;
