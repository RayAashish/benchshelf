import { generateRandomHexTokens } from "../../../core/engines/securityToolsEngine";
import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate cryptographic random hexadecimal keys and byte strings offline.",
  steps: [
    "Pick 128-bit, 256-bit, or 512-bit byte size.",
    "Optionally toggle uppercase or colon formatting.",
    "Click Generate and copy.",
  ],
  tips: [
    "A 256-bit hex key is 64 hexadecimal characters long.",
    "Use colon separation when matching fingerprint display styles.",
  ],
  goodToKnow: "Generated offline via crypto.getRandomValues().",
};

export function Component() {
  return (
    <TextTransformView
      toolId="random-hex"
      title="Random Hex Generator"
      description="Generate cryptographic hexadecimal keys and tokens for encryption, salts, or IDs."
      actionLabel="Generate"
      allowEmptyPrimaryInput={true}
      inputLabel="NOTES (OPTIONAL)"
      inputPlaceholder="Optional label or leave empty and press Generate..."
      presets={[
        { value: "16", label: "128-bit" },
        { value: "32", label: "256-bit" },
        { value: "64", label: "512-bit" },
      ]}
      paramFields={[
        { id: "count", label: "Number of keys", type: "number", defaultValue: 3 },
        { id: "uppercase", label: "Uppercase HEX", type: "checkbox", defaultValue: false },
        {
          id: "colonSeparated",
          label: "Colon-separated bytes",
          type: "checkbox",
          defaultValue: false,
        },
      ]}
      outputExt="txt"
      run={({ preset, params }) => {
        const list = generateRandomHexTokens({
          byteLength: Number(preset),
          count: Number(params.count ?? 3),
          uppercase: Boolean(params.uppercase),
          colonSeparated: Boolean(params.colonSeparated),
        });
        return { output: list.join("\n"), summary: "Generated " + list.length + " hex token(s)" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "random-hex",
  name: "Random Hex Generator",
  category: "security",
  description: "Generate cryptographic hexadecimal keys and tokens for encryption, salts, or IDs.",
  status: "ready",
  keywords: ["hex", "random hex", "salt", "key", "token", "csprng"],
  guide: GUIDE,
  component: Component,
};
