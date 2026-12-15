import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { decodeHexText } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Decode hex"
      inputLabel="HEX STRING"
      exampleInput="42 65 6e 63 68 73 68 65 6c 66"
      run={({ input }) => ({ output: decodeHexText(input), summary: "Decoded hex bytes" })}
    />
  );
}

export const tool: Tool = {
  id: "hex-decoder",
  name: "Hex Decoder",
  category: "developer",
  description: "Decode space-separated or compact hexadecimal byte strings back into UTF-8 text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["hex decode", "hex to text", "hexadecimal to ascii"],
  guide: {
    whatItDoes: "Reads pairs of 0-9 / A-F hex nibbles (ignoring 0x or spaces) back to UTF-8 text.",
    steps: ["Paste hexadecimal digits.", "Click Decode hex."],
    tips: ["Works with 0x prefixes, colons, or continuous hex streams cleanly."],
    goodToKnow: "Requires an even number of hex digits.",
  },
  component: ToolView,
};
