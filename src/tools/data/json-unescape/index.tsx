import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatJsonText } from "../../../core/engines/dataConvert";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Unescape"
      inputLabel="ESCAPED STRING"
      exampleInput={String.raw`"{\"name\":\"Benchshelf\",\"local\":true}"`}
      accept={tool.accepts ?? []}
      outputExt="json"
      run={({ input }) => {
        const trimmed = input.trim();
        if (!trimmed) throw new Error("Please paste escaped JSON text.");
        const candidate = trimmed.startsWith('"') ? trimmed : `"${trimmed}"`;
        const parsed = JSON.parse(candidate) as string;
        try {
          return {
            output: formatJsonText(parsed, "pretty-2").formatted,
            summary: "Unescaped and pretty-printed JSON",
          };
        } catch {
          return { output: String(parsed), summary: "Unescaped string" };
        }
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-unescape",
  name: "JSON Unescape",
  category: "data",
  description: "Turn an escaped JSON string literal back into clean unescaped text or JSON.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["unescape json", "decode json string", "remove backslash quotes json"],
  guide: {
    whatItDoes: 'Unescapes \\", \\n, \\t, and \\\\ sequences back into plain text.',
    steps: ["Paste an escaped JSON string.", "Click Unescape."],
    tips: ["Works whether you include outer wrapping quotes or not."],
    goodToKnow: "If the result is valid JSON, you can inspect it immediately in JSON Viewer.",
  },
  component: ToolView,
};
