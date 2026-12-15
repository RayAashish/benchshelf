import { useEffect, useState } from "react";
import { decodeUrlText, encodeUrlText } from "../../../core/engines/codecs";
import type { Tool } from "../../../core/types";
import {
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function UrlCodecView() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [scope, setScope] = useState<"component" | "full">("component");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    setOutput(null);
    setCopied(false);
    setError(null);
  }, [input, mode, scope]);

  const handleRun = () => {
    setError(null);
    try {
      setOutput(mode === "encode" ? encodeUrlText(input, scope) : decodeUrlText(input, scope));
    } catch (err) {
      setOutput(null);
      setError(err instanceof Error ? err.message : "Could not process that URL text.");
    }
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="YOUR TEXT OR URL"
            rightSlot={
              <button
                type="button"
                onClick={() => setInput("https://example.com/search?q=hello world&tag=a+b")}
                className="cursor-pointer rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
              >
                Try an example
              </button>
            }
          />
          <textarea
            aria-label="URL or text input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            placeholder="https://example.com/search?q=hello world&tag=a+b"
            className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
          />
        </div>

        <div>
          <StepLabel step={2} label="ACTION" />
          <SegmentedChoice<"encode" | "decode">
            ariaLabel="URL encode or decode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
        </div>

        <MoreOptions>
          <SegmentedChoice<"component" | "full">
            ariaLabel="URL encoding scope"
            value={scope}
            onChange={setScope}
            options={[
              { value: "component", label: "Query value (full escape)" },
              { value: "full", label: "Full URL (keep :// & ?)" },
            ]}
          />
        </MoreOptions>

        <PrimaryButton onClick={handleRun} disabled={!input}>
          {mode === "encode" ? "Encode URL" : "Decode URL"}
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
              aria-label="Encoded or decoded URL output"
              rows={4}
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
  id: "url-codec",
  name: "URL Encoder / Decoder",
  category: "developer",
  description: "Safely percent-encode or decode URLs and query parameters.",
  status: "ready",
  keywords: ["url", "encode", "decode", "percent", "uri", "query"],
  guide: {
    whatItDoes:
      "Encodes spaces and special characters for safe URLs or decodes percent-encoded links.",
    steps: [
      "Paste your URL or query text in step 1.",
      "Pick Encode or Decode.",
      "Press the button and copy your clean output.",
    ],
    tips: ["Use More options to keep https:// and ? intact when encoding a full link."],
    goodToKnow: "Helpful for inspecting tracking links or clean webhook parameters offline.",
  },

  component: UrlCodecView,
};

export default tool;
