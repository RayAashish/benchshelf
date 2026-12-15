import { useState } from "react";
import { convertTimestampInput } from "../../../core/engines/timestamp";
import type { Tool } from "../../../core/types";
import { PrimaryButton, StepLabel, ToolLayout } from "../../../core/ui";

function TimestampView() {
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  let parsed: ReturnType<typeof convertTimestampInput> | null = null;
  let error: string | null = null;

  if (input.trim()) {
    try {
      parsed = convertTimestampInput(input);
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not read that timestamp.";
    }
  }

  const copyField = (key: string, val: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedKey(key);
  };

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="TIMESTAMP OR DATE"
            rightSlot={
              <button
                type="button"
                onClick={() => {
                  setCopiedKey(null);
                  setInput(String(Math.floor(Date.now() / 1000)));
                }}
                className="min-h-[36px] cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                Use current time
              </button>
            }
          />
          <input
            aria-label="Unix timestamp or ISO date"
            type="text"
            value={input}
            onChange={(e) => {
              setCopiedKey(null);
              setInput(e.target.value);
            }}
            placeholder="1700000000 or 2026-06-01T12:00:00Z"
            className="min-h-[48px] w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] px-4 font-mono text-sm text-[var(--text)]"
          />
        </div>

        <PrimaryButton
          onClick={() => {
            setCopiedKey(null);
            setInput(String(Math.floor(Date.now() / 1000)));
          }}
        >
          Set to now
        </PrimaryButton>

        {parsed && (
          <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            {(
              [
                { key: "sec", label: "Unix seconds", val: String(parsed.unixSeconds) },
                { key: "ms", label: "Unix milliseconds", val: String(parsed.unixMillis) },
                { key: "iso", label: "ISO 8601 (UTC)", val: parsed.isoUtc },
                { key: "local", label: "Your local time", val: parsed.localReadable },
                { key: "utc", label: "UTC readable", val: parsed.utcReadable },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--muted)]">{row.label}</div>
                  <div className="truncate font-mono text-sm text-[var(--text)]">{row.val}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyField(row.key, row.val)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                >
                  {copiedKey === row.key ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "timestamp",
  name: "Timestamp Converter",
  category: "developer",
  description: "Convert Unix timestamps (seconds or milliseconds) to human dates and back.",
  status: "ready",
  keywords: ["timestamp", "epoch", "unix", "date", "time", "iso", "utc"],
  guide: {
    whatItDoes:
      "Converts Unix timestamps (seconds or milliseconds) to readable local and UTC dates.",
    steps: [
      "Type a Unix timestamp or ISO date string, or click Set to now.",
      "Read local time, UTC time, ISO 8601, and numeric epochs below.",
      "Click Copy beside any format.",
    ],
    tips: ["Automatically detects both 10-digit seconds and 13-digit millisecond epochs."],
    goodToKnow: "Uses your Mac's system time zone for accurate local display.",
  },

  component: TimestampView,
};

export default tool;
