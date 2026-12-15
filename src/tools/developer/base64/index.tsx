import { useEffect, useState } from "react";
import { decodeBase64Text, encodeBase64Text } from "../../../core/engines/codecs";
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

function Base64View() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [input, mode, urlSafe]);

  const handleRun = () => {
    setError(null);
    try {
      setOutput(mode === "encode" ? encodeBase64Text(input, urlSafe) : decodeBase64Text(input));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not process Base64 input.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR TEXT" />
          <TextFileInputField
            id="base64-input"
            value={input}
            onChange={setInput}
            accept={tool.accepts}
            monospace
            placeholder={mode === "encode" ? "Hello, Benchshelf!" : "SGVsbG8sIEJlbmNoc2hlbGYh"}

            exampleText={"Everything works on your computer."}
          />
        </div>

        <div>
          <StepLabel step={2} label="ACTION" />
          <SegmentedChoice<"encode" | "decode">
            ariaLabel="Base64 mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode to Base64" },
              { value: "decode", label: "Decode from Base64" },
            ]}
          />
        </div>

        {mode === "encode" && (
          <MoreOptions>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Use URL-safe Base64 (- and _ without =)
            </label>
          </MoreOptions>
        )}

        <PrimaryButton onClick={handleRun} disabled={!input}>
          {mode === "encode" ? "Encode" : "Decode"}
        </PrimaryButton>

        {output !== null && (
          <div className="space-y-3">
            <ResultBar
              headline={mode === "encode" ? "Done. Encoded" : "Done. Decoded"}
              detail={`${output.length.toLocaleString()} characters`}
              actionLabel={copied ? "Copied" : "Copy"}
              onAction={() => {
                void navigator.clipboard?.writeText(output);
                setCopied(true);
              }}
            />
            <textarea
              readOnly
              aria-label="Base64 output"
              rows={6}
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
  id: "base64",
  name: "Base64 Encoder / Decoder",
  category: "developer",
  description: "Encode text to Base64 or decode Base64 strings back to readable text.",
  status: "ready",
  accepts: [".txt"],
  keywords: ["base64", "encode", "decode", "utf8", "url-safe"],
  guide: {
    whatItDoes:
      "Encodes plain text to Base64 or decodes Base64 strings back to readable UTF-8 text.",
    steps: [
      "Paste plain text or a Base64 string in step 1.",
      "Pick Encode or Decode in step 2.",
      "Press Run and copy or save your result.",
    ],
    tips: ["Supports full Unicode and emoji text cleanly."],
    goodToKnow: "Runs offline on your Mac; Base64 is encoding, not encryption.",
  },

  component: Base64View,
};

export default tool;
