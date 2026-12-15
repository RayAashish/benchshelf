import { useEffect, useState } from "react";
import { convertYamlAndJson } from "../../../core/engines/dataConvert";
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

function YamlJsonView() {
  const [input, setInput] = useState("");
  const [direction, setDirection] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [input, direction]);

  const handleConvert = () => {
    setError(null);
    try {
      setOutput(convertYamlAndJson(input, direction));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not convert that input.");
    }
  };

  const targetExt = direction === "yaml-to-json" ? "json" : "yaml";

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR DATA" />
          <TextFileInputField
            id="yaml-json-input"
            value={input}
            onChange={(text) => {
              setInput(text);
              const trimmed = text.trim();
              if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
                setDirection("json-to-yaml");
              }
            }}
            accept={tool.accepts}
            monospace
            placeholder="app: Benchshelf&#10;localOnly: true"

            exampleText={"app: Benchshelf\nprivacy:\n  localOnly: true\n  telemetry: false"}
          />
        </div>

        <div>
          <StepLabel step={2} label="DIRECTION" />
          <SegmentedChoice<"yaml-to-json" | "json-to-yaml">
            ariaLabel="Conversion direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "yaml-to-json", label: "YAML to JSON" },
              { value: "json-to-yaml", label: "JSON to YAML" },
            ]}
          />
        </div>

        <PrimaryButton onClick={handleConvert} disabled={!input.trim()}>
          Convert
        </PrimaryButton>

        {output !== null && (
          <div className="space-y-3">
            <ResultBar
              headline={`Done. Converted to ${targetExt.toUpperCase()}`}
              detail={`${output.split("\n").length} lines`}
              actionLabel={`Save .${targetExt}`}
              onAction={() => void saveOutputFile(output, `converted.${targetExt}`, "text/plain")}
              secondaryActionLabel={copied ? "Copied" : "Copy"}
              onSecondaryAction={() => {
                void navigator.clipboard?.writeText(output);
                setCopied(true);
              }}
            />
            <textarea
              readOnly
              aria-label="Converted YAML or JSON output"
              rows={8}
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
  id: "yaml-json",
  name: "YAML ⇄ JSON",
  category: "data",
  description: "Convert configuration files back and forth between YAML and JSON.",
  status: "ready",
  accepts: [".yaml", ".yml", ".json"],
  keywords: ["yaml", "yml", "json", "config", "convert"],
  guide: {
    whatItDoes: "Converts back and forth between human-readable YAML config files and JSON.",
    steps: [
      "Paste YAML or JSON text (or load a file) in step 1.",
      "Pick YAML to JSON or JSON to YAML.",
      "Press Convert and copy or save the result.",
    ],
    tips: ["Great for checking Docker, Kubernetes, or GitHub Actions config files offline."],
    goodToKnow: "Runs purely in memory on your computer — safe for secret config templates.",
  },

  component: YamlJsonView,
};

export default tool;
