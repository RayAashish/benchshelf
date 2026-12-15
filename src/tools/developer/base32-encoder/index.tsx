import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { decodeBase32Text, encodeBase32Text } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Run Base32"
      inputLabel="INPUT TEXT"
      exampleInput="Hello"
      defaultPreset="encode"
      presets={[
        { value: "encode", label: "Encode" },
        { value: "decode", label: "Decode" },
      ]}
      run={({ input, preset }) => ({
        output: preset === "decode" ? decodeBase32Text(input) : encodeBase32Text(input),
        summary: preset === "decode" ? "Decoded Base32" : "Encoded Base32",
      })}
    />
  );
}

export const tool: Tool = {
  id: "base32-encoder",
  name: "Base32 Encoder",
  category: "developer",
  description: "Encode and decode RFC 4648 Base32 strings (used by 2FA secrets) locally.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["base32", "encode base32", "decode totp secret"],
  guide: {
    whatItDoes: "Converts plain text to uppercase Base32 or decodes Base32 back to text.",
    steps: ["Paste text or a Base32 string.", "Pick Encode or Decode.", "Click Run Base32."],
    tips: ["Base32 uses only A-Z and digits 2-7 plus optional '=' padding."],
    goodToKnow: "Standard RFC 4648 encoding strictly offline.",
  },
  component: ToolView,
};
