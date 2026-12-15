import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { inspectUnicodePoints } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Inspect characters"
      inputLabel="CHARACTERS"
      exampleInput="Aé—π"
      run={({ input }) => ({
        output: inspectUnicodePoints(input),
        summary: `Inspected ${Array.from(input).length} code point(s)`,
      })}
    />
  );
}

export const tool: Tool = {
  id: "unicode-inspector",
  name: "Unicode Inspector",
  category: "developer",
  description:
    "Inspect the exact Unicode code point (U+XXXX), decimal value, and UTF-8 bytes of any symbol.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["unicode inspector", "what character is this", "utf8 hex breakdown", "code point"],
  guide: {
    whatItDoes:
      "Breaks down every character or emoji into U+ code point, decimal value, and UTF-8 hex bytes.",
    steps: ["Paste suspicious or invisible characters.", "Click Inspect characters."],
    tips: ["Great for spotting lookalike homoglyphs or zero-width spaces."],
    goodToKnow: "Supports full astral plane code points cleanly.",
  },
  component: ToolView,
};
