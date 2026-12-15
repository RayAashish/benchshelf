import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { asciiCodesToText, textToAsciiCodes } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert binary"
      inputLabel="TEXT OR 8-BIT BINARY"
      exampleInput="Hi!"
      defaultPreset="encode"
      presets={[
        { value: "encode", label: "Text -> Binary" },
        { value: "decode", label: "Binary -> Text" },
      ]}
      run={({ input, preset }) => ({
        output:
          preset === "decode" ? asciiCodesToText(input, 2) : textToAsciiCodes(input, "binary"),
        summary: "Binary conversion ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "binary-converter",
  name: "Binary Converter",
  category: "developer",
  description: "Convert text to 8-bit binary bytes or convert numbers between binary and decimal.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["binary converter", "text to binary", "binary to text", "base 2"],
  guide: {
    whatItDoes:
      "Converts ASCII/UTF-8 text into 8-bit binary strings and decodes binary groups back to text.",
    steps: [
      "Enter text or 8-bit binary bytes.",
      "Select To Binary or To Text.",
      "Click Convert binary.",
    ],
    tips: ["Separate binary bytes cleanly with spaces like 01001000 01101001."],
    goodToKnow: "Supports arbitrary decimal->binary numbers too.",
  },
  component: ToolView,
};
