import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertHtmlEntities } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert HTML entities"
      inputLabel="TEXT OR ENTITIES"
      exampleInput='<div class="card">5 < 10 & "safe"</div>'
      defaultPreset="encode"
      presets={[
        { value: "encode", label: "Encode" },
        { value: "decode", label: "Decode" },
      ]}
      run={({ input, preset }) => ({
        output: convertHtmlEntities(input, preset === "decode" ? "decode" : "encode"),
        summary: "Converted HTML entities",
      })}
    />
  );
}

export const tool: Tool = {
  id: "html-entities",
  name: "HTML Entity Encoder",
  category: "developer",
  description:
    "Encode reserved HTML characters (&, <, >, quotes) or decode entities back to plain text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["html entities", "escape html", "unescape &amp; &lt;"],
  guide: {
    whatItDoes:
      "Converts <tag> characters into safe &lt;tag&gt; HTML entities or reverses numeric/named entities.",
    steps: ["Paste text or escaped HTML.", "Choose Encode or Decode.", "Click Convert entities."],
    tips: ["Handles &#dec; and &#xHex; numeric entities too."],
    goodToKnow: "Works strictly offline cleanly.",
  },
  component: ToolView,
};
