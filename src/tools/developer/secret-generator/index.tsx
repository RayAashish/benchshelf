import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateRandomStrings } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate secret"
      inputLabel="STRENGTH & FORMAT"
      defaultPreset="hex64"
      presets={[
        { value: "hex64", label: "256-bit Hex" },
        { value: "hex128", label: "512-bit Hex" },
        { value: "b64", label: "Base64 Token" },
      ]}
      run={({ preset }) => {
        const len = preset === "hex128" ? 128 : preset === "b64" ? 44 : 64;
        const mode = preset === "b64" ? "base64" : "hex";
        return {
          output: generateRandomStrings(len, 1, mode)[0],
          summary: "Generated high-entropy secret",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "secret-generator",
  name: "Secret Key Generator",
  category: "developer",
  description: "Generate 256-bit and 512-bit cryptographic JWT/HMAC signing secrets locally.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["jwt secret", "session key generator", "api signing secret"],
  guide: {
    whatItDoes: "Outputs high-entropy 32-byte or 64-byte secrets in Hex or Base64 cleanly.",
    steps: ["Pick 256-bit or 512-bit Hex/Base64 preset.", "Click Generate secret."],
    tips: ["Never reuse dev sample secrets in production."],
    goodToKnow: "Secrets exist only in your local window until copied.",
  },
  component: ToolView,
};
