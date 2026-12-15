import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatHexDump } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Inspect hex dump"
      inputLabel="FILE OR TEXT"
      exampleInput={"%PDF-1.7\nBenchshelf"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: formatHexDump(new TextEncoder().encode(input)),
        summary: "Hex dump generated",
      })}
    />
  );
}

export const tool: Tool = {
  id: "hex-viewer",
  name: "Hex Viewer",
  category: "developer",
  description: "Inspect any text or file bytes as a classic offset / hex / ASCII dump.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["hex dump", "hex viewer", "inspect binary offsets"],
  guide: {
    whatItDoes: "Formats raw bytes into a 16-column offset + hex + printable ASCII table.",
    steps: ["Load a file or paste text.", "Click Inspect hex dump."],
    tips: ["Handy for checking BOM headers, line endings, or magic bytes."],
    goodToKnow: "Previews the first 1 KB cleanly without slowing the UI.",
  },
  component: ToolView,
};
