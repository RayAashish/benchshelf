import { useEffect, useState } from "react";
import { convertCase, type CaseMode } from "../../../core/engines/caseConvert";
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

function CaseConverterView() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CaseMode>("title");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [input, mode]);

  const handleConvert = () => {
    setError(null);
    try {
      setOutput(convertCase(input, mode));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not convert text case.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR TEXT" />
          <TextFileInputField
            id="case-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            placeholder="the quick brown fox jumps over the lazy dog"

            exampleText={"hello benchshelf world from your local mac"}
          />
        </div>

        <div>
          <StepLabel step={2} label="STYLE" />
          <SegmentedChoice<CaseMode>
            ariaLabel="Target text case"
            value={mode === "camel" || mode === "snake" || mode === "kebab" ? "title" : mode}
            onChange={setMode}
            options={[
              { value: "sentence", label: "Sentence case" },
              { value: "lower", label: "lowercase" },
              { value: "upper", label: "UPPERCASE" },
              { value: "title", label: "Title Case" },
            ]}
          />
        </div>

        <MoreOptions label="More styles (camelCase, snake_case, kebab-case)">
          <SegmentedChoice<CaseMode>
            ariaLabel="Developer case styles"
            value={mode}
            onChange={setMode}
            options={[
              { value: "camel", label: "camelCase" },
              { value: "snake", label: "snake_case" },
              { value: "kebab", label: "kebab-case" },
            ]}
          />
        </MoreOptions>

        <PrimaryButton onClick={handleConvert} disabled={!input.trim()}>
          Convert case
        </PrimaryButton>

        {output !== null && (
          <div className="space-y-3">
            <ResultBar
              headline="Done."
              detail={`${output.length} characters`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(output);
                setCopied(true);
              }}
            />
            <textarea
              readOnly
              aria-label="Converted text output"
              rows={5}
              value={output}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--text)]"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "case-converter",
  name: "Case Converter",
  category: "text",
  description: "Switch text between Sentence case, UPPERCASE, lowercase, Title Case, and more.",
  status: "ready",
  accepts: [".txt", ".md"],
  keywords: ["case", "uppercase", "lowercase", "title", "sentence", "camel", "snake", "kebab"],
  guide: {
    whatItDoes:
      "Changes text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, and snake_case.",
    steps: [
      "Paste text or load a file in step 1.",
      "Pick the letter casing style you want in step 2.",
      "Copy or save the converted text.",
    ],
    tips: ["Try an example to preview all case conversions immediately."],
    goodToKnow: "Runs instantaneously on your computer.",
  },

  component: CaseConverterView,
};

export default tool;
