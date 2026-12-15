import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { escapeUnicodeText } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert Unicode"
      inputLabel={String.raw`TEXT OR \uXXXX ESCAPES`}
      exampleInput="Café — 100%"
      defaultPreset="encode"
      presets={[
        { value: "encode", label: String.raw`Escape \uXXXX` },
        { value: "decode", label: "Unescape" },
      ]}
      run={({ input, preset }) => ({
        output: escapeUnicodeText(input, preset === "decode" ? "decode" : "encode"),
        summary: "Unicode escape conversion ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "unicode-converter",
  name: "Unicode Converter",
  category: "developer",
  description: "Encode characters into JavaScript \\uXXXX Unicode escapes or decode them back.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["unicode escape", "uXXXX decoder", "unicode unescape"],
  guide: {
    whatItDoes:
      "Escapes non-ASCII or full text into \\uXXXX literals and decodes \\u{...} sequences back.",
    steps: [
      "Paste text or escaped literals.",
      "Pick Escape or Unescape.",
      "Click Convert Unicode.",
    ],
    tips: ["Handles emoji surrogate/braced code points like \\u{1F600}."],
    goodToKnow: "Pure string transformation in memory.",
  },
  component: ToolView,
};
