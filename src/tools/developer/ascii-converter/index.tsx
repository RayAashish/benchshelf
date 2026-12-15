import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { asciiCodesToText, textToAsciiCodes } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert ASCII"
      inputLabel="TEXT OR BYTE CODES"
      exampleInput="Benchshelf"
      defaultPreset="encode-dec"
      presets={[
        { value: "encode-dec", label: "Text -> Dec" },
        { value: "encode-hex", label: "Text -> Hex" },
        { value: "decode-dec", label: "Dec -> Text" },
      ]}
      run={({ input, preset }) => ({
        output:
          preset === "decode-dec"
            ? asciiCodesToText(input, 10)
            : textToAsciiCodes(input, preset === "encode-hex" ? "hex" : "decimal"),
        summary: "ASCII conversion complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "ascii-converter",
  name: "ASCII Converter",
  category: "developer",
  description: "Convert text to decimal, hex, or binary ASCII byte codes and back.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["ascii converter", "text to ascii codes", "ascii numbers to string"],
  guide: {
    whatItDoes:
      "Translates plain UTF-8/ASCII text to byte codes or decodes byte codes back to text.",
    steps: [
      "Paste text or space-separated byte values.",
      "Choose To ASCII or From ASCII mode.",
      "Click Convert.",
    ],
    tips: ["Supports decimal, hex, or binary encodings."],
    goodToKnow: "Byte range validation catches numbers outside 0-255.",
  },
  component: ToolView,
};
