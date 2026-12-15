import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { encodeHexText } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Encode to hex"
      inputLabel="PLAIN TEXT"
      exampleInput="Benchshelf"
      defaultPreset="spaced"
      presets={[
        { value: "spaced", label: "Spaced bytes" },
        { value: "compact", label: "Compact" },
      ]}
      run={({ input, preset }) => ({
        output: encodeHexText(input, preset !== "compact"),
        summary: "Encoded to hexadecimal",
      })}
    />
  );
}

export const tool: Tool = {
  id: "hex-encoder",
  name: "Hex Encoder",
  category: "developer",
  description: "Convert UTF-8 text into clean hexadecimal byte sequences offline.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["hex encode", "text to hex", "string to hexadecimal"],
  guide: {
    whatItDoes: "Converts UTF-8 text into lowercase hexadecimal byte values.",
    steps: ["Paste or enter text.", "Click Encode to hex."],
    tips: ["Pair with Hex Decoder to reverse anytime."],
    goodToKnow: "Multi-byte UTF-8 characters encode accurately.",
  },
  component: ToolView,
};
