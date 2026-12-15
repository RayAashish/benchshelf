import { useState } from "react";
import type { Tool } from "../../../core/types";
import {
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

export function generateUuidBatch(
  count: number,
  options: { uppercase?: boolean; noHyphens?: boolean } = {}
): string[] {
  const safeCount = Math.max(1, Math.min(100, Math.round(count)));
  const out: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    let uuid: string = crypto.randomUUID();
    if (options.noHyphens) uuid = uuid.replaceAll("-", "");
    if (options.uppercase) uuid = uuid.toUpperCase();
    out.push(uuid);
  }
  return out;
}

function UuidGeneratorView() {
  const [count, setCount] = useState<"1" | "5" | "10" | "25">("1");
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => generateUuidBatch(1));
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    setCopied(false);
    setUuids(generateUuidBatch(Number(count), { uppercase, noHyphens }));
  };

  const textOutput = uuids.join("\n");

  return (
    <ToolLayout title={tool.name} description={tool.description}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="HOW MANY?" />
          <SegmentedChoice<"1" | "5" | "10" | "25">
            ariaLabel="Number of UUIDs to generate"
            value={count}
            onChange={(val) => {
              setCount(val);
              setCopied(false);
              setUuids(generateUuidBatch(Number(val), { uppercase, noHyphens }));
            }}
            options={[
              { value: "1", label: "1 UUID" },
              { value: "5", label: "5 UUIDs" },
              { value: "10", label: "10 UUIDs" },
              { value: "25", label: "25 UUIDs" },
            ]}
          />
        </div>

        <MoreOptions>
          <div className="space-y-2.5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => {
                  const next = e.target.checked;
                  setUppercase(next);
                  setUuids(generateUuidBatch(Number(count), { uppercase: next, noHyphens }));
                }}
                className="h-4 w-4 rounded"
              />
              Uppercase letters (A–F)
            </label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[var(--text)]">
              <input
                type="checkbox"
                checked={noHyphens}
                onChange={(e) => {
                  const next = e.target.checked;
                  setNoHyphens(next);
                  setUuids(generateUuidBatch(Number(count), { uppercase, noHyphens: next }));
                }}
                className="h-4 w-4 rounded"
              />
              Remove hyphens
            </label>
          </div>
        </MoreOptions>

        <PrimaryButton onClick={handleGenerate}>Generate new</PrimaryButton>

        <div className="space-y-3">
          <ResultBar
            headline={`Ready (${uuids.length} ${uuids.length === 1 ? "UUID v4" : "UUIDs"})`}
            detail="Generated locally using your system CSPRNG"
            actionLabel={copied ? "Copied" : "Copy"}
            onAction={() => {
              void navigator.clipboard?.writeText(textOutput);
              setCopied(true);
            }}
          />
          <textarea
            readOnly
            aria-label="Generated UUIDs"
            rows={Math.min(10, Math.max(2, uuids.length))}
            value={textOutput}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-sm text-[var(--text)]"
          />
        </div>
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "uuid-generator",
  name: "UUID Generator",
  category: "developer",
  description: "Generate random Version 4 UUIDs locally without touching a server.",
  status: "ready",
  keywords: ["uuid", "guid", "v4", "id", "random", "unique"],
  guide: {
    whatItDoes: "Creates cryptographically random v4 UUIDs on your computer, one or in bulk.",
    steps: [
      "Choose how many UUIDs you need and pick uppercase or lowercase format.",
      "Press Generate UUIDs.",
      "Copy the full list or save it to a text file.",
    ],
    tips: ["Generate up to hundreds of IDs cleanly for spreadsheets or seed scripts."],
    goodToKnow: "Uses local system randomness with no external API calls.",
  },

  component: UuidGeneratorView,
};

export default tool;
