import { useMemo, useState } from "react";
import type { Tool } from "../../../core/types";
import { MoreOptions, StepLabel, ToolLayout } from "../../../core/ui";

export interface RegexMatchResult {
  matches: Array<{ index: number; text: string; groups: string[] }>;
  error: string | null;
}

export function evaluateRegexMatches(
  pattern: string,
  flags: string,
  testText: string
): RegexMatchResult {
  if (!pattern) {
    return { matches: [], error: null };
  }
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags);
  } catch (err) {
    return {
      matches: [],
      error: err instanceof Error ? err.message : "Invalid regular expression.",
    };
  }

  const matches: Array<{ index: number; text: string; groups: string[] }> = [];
  if (!re.global) {
    const m = re.exec(testText);
    if (m) {
      matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
    }
    return { matches, error: null };
  }

  const safetyLimit = 1000;
  let m: RegExpExecArray | null;
  while ((m = re.exec(testText)) !== null && matches.length < safetyLimit) {
    matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
    if (m[0] === "") {
      re.lastIndex++;
    }
  }
  return { matches, error: null };
}

function RegexTesterView() {
  const [pattern, setPattern] = useState("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b");
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(true);
  const [flagM, setFlagM] = useState(false);
  const [testText, setTestText] = useState(
    "Reach out to hello@example.com or support@benchshelf.local for help."
  );

  const flags = `${flagG ? "g" : ""}${flagI ? "i" : ""}${flagM ? "m" : ""}`;
  const { matches, error } = useMemo(
    () => evaluateRegexMatches(pattern, flags, testText),
    [pattern, flags, testText]
  );

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="PATTERN"
            rightSlot={
              <button
                type="button"
                onClick={() => {
                  setPattern("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b");
                  setTestText("Contact hello@example.com or help@benchshelf.local anytime.");
                }}
                className="cursor-pointer rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-tint-text)] hover:opacity-90"
              >
                Try an example
              </button>
            }
          />
          <input
            aria-label="Regular expression pattern"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="e.g. \\d+"
            className="min-h-[48px] w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] px-4 font-mono text-sm text-[var(--text)]"
          />
        </div>

        <MoreOptions label="Flags (g, i, m)">
          <div className="flex flex-wrap gap-4">
            {[
              { id: "g", label: "Global (g) — find all", val: flagG, set: setFlagG },
              { id: "i", label: "Case-insensitive (i)", val: flagI, set: setFlagI },
              { id: "m", label: "Multiline (m)", val: flagM, set: setFlagM },
            ].map((f) => (
              <label
                key={f.id}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[var(--text)]"
              >
                <input
                  type="checkbox"
                  checked={f.val}
                  onChange={(e) => f.set(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                {f.label}
              </label>
            ))}
          </div>
        </MoreOptions>

        <div>
          <StepLabel
            step={2}
            label="TEST TEXT"
            rightSlot={
              <span className="text-xs font-medium text-[var(--muted)]">
                {matches.length} {matches.length === 1 ? "match" : "matches"}
              </span>
            }
          />
          <textarea
            aria-label="Test text"
            rows={6}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-sm text-[var(--text)]"
          />
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-2 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
            Matches
          </div>
          {matches.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No matches found in the test text.</p>
          ) : (
            <ul className="space-y-1.5">
              {matches.map((m, idx) => (
                <li
                  key={`${m.index}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--text)]"
                >
                  <span className="truncate font-semibold">{m.text || "(empty match)"}</span>
                  <span className="shrink-0 text-[var(--muted)]">index {m.index}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "regex-tester",
  name: "Regex Tester",
  category: "developer",
  description: "Test regular expressions against sample text and inspect every match.",
  status: "ready",
  keywords: ["regex", "regexp", "pattern", "match", "test", "regular expression"],
  guide: {
    whatItDoes: "Tests regular expressions against sample text and highlights every match live.",
    steps: [
      "Enter a regex pattern in step 1 (or click Try an example).",
      "Toggle flags like Global (g) or Case-insensitive (i) if needed.",
      "Paste sample text and review highlighted matches below.",
    ],
    tips: ["Hover or read the match list to verify capture groups cleanly."],
    goodToKnow:
      "Safely limits runaway matches while running entirely inside your local browser engine.",
  },

  component: RegexTesterView,
};

export default tool;
