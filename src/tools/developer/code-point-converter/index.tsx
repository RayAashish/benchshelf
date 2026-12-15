import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { inspectUnicodePoints } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Inspect code points"
      inputLabel="CHARACTERS"
      exampleInput="Benchshelf ✓"
      run={({ input }) => ({ output: inspectUnicodePoints(input), summary: "Code points decoded" })}
    />
  );
}

export const tool: Tool = {
  id: "code-point-converter",
  name: "Code Point Converter",
  category: "developer",
  description: "Convert text to U+XXXX Unicode code point lists and inspect UTF-8 encodings.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["code point", "character to utf8", "u+ notation"],
  guide: {
    whatItDoes: "Displays exact code point IDs and UTF-8 byte encodings for every glyph.",
    steps: ["Enter characters or pasted text.", "Click Inspect code points."],
    tips: ["Also catches hidden zero-width joiners."],
    goodToKnow: "Uses Array.from() so multi-byte glyphs stay whole.",
  },
  component: ToolView,
};
