import { generateRandomBase64Tokens } from "../../../core/engines/securityToolsEngine";
import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create high-entropy Base64 secrets and JWT signing keys locally.",
  steps: [
    "Pick key strength (256-bit recommended for JWT/HMAC).",
    "Toggle URL-safe encoding if used in URLs or env configs.",
    "Click Generate and copy.",
  ],
  tips: [
    "32 bytes (256 bits) matches AES-256 and HS256 secret lengths.",
    "Never commit generated production secrets into git.",
  ],
  goodToKnow: "Backed directly by crypto.getRandomValues() — never leaves your device.",
};

export function Component() {
  return (
    <TextTransformView
      toolId="random-base64"
      title="Random Base64 Key"
      description="Generate cryptographic random byte keys formatted in standard or URL-safe Base64."
      actionLabel="Generate"
      allowEmptyPrimaryInput={true}
      inputLabel="NOTES (OPTIONAL)"
      inputPlaceholder="Optional label or leave empty and press Generate..."
      presets={[
        { value: "16", label: "128-bit (16B)" },
        { value: "32", label: "256-bit (32B)" },
        { value: "64", label: "512-bit (64B)" },
      ]}
      paramFields={[
        { id: "count", label: "Number of keys", type: "number", defaultValue: 3 },
        { id: "urlSafe", label: "URL-safe (- and _, no =)", type: "checkbox", defaultValue: true },
      ]}
      outputExt="txt"
      run={({ preset, params }) => {
        const list = generateRandomBase64Tokens({
          byteLength: Number(preset),
          count: Number(params.count ?? 3),
          urlSafe: Boolean(params.urlSafe),
        });
        return {
          output: list.join("\n"),
          summary: "Generated " + list.length + " Base64 secret(s)",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "random-base64",
  name: "Random Base64 Key",
  category: "security",
  description: "Generate cryptographic random byte keys formatted in standard or URL-safe Base64.",
  status: "ready",
  keywords: ["base64 key", "secret", "api key", "csprng", "random bytes", "token"],
  guide: GUIDE,
  component: Component,
};
