import { generatePassphrase } from "../../../core/engines/securityToolsEngine";
import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create strong, easy-to-type word passphrases locally using Web Crypto randomness.",
  steps: [
    "Choose how many random words you want.",
    "Pick separator style or capitalization options.",
    "Click Generate and copy your new passphrase.",
  ],
  tips: [
    "5+ random words are dramatically stronger and easier to remember than short messy strings.",
    "Store long passphrases in your password manager rather than reuse them.",
  ],
  goodToKnow:
    "Words are picked with crypto.getRandomValues() rejection sampling — zero network access.",
};

export function Component() {
  return (
    <TextTransformView
      toolId="passphrase"
      title="Passphrase Generator"
      description="Generate memorable multi-word diceware passphrases with offline entropy estimates."
      actionLabel="Generate"
      allowEmptyPrimaryInput={true}
      inputLabel="NOTES (OPTIONAL)"
      inputPlaceholder="Optional label or leave empty and press Generate..."
      presets={[
        { value: "4", label: "4 words" },
        { value: "5", label: "5 words" },
        { value: "7", label: "7 words" },
      ]}
      paramFields={[
        { id: "separator", label: "Separator", type: "text", defaultValue: "-" },
        { id: "capitalize", label: "Capitalize words", type: "checkbox", defaultValue: false },
        {
          id: "includeNumber",
          label: "Add a 2-digit number",
          type: "checkbox",
          defaultValue: true,
        },
      ]}
      outputExt="txt"
      run={({ preset, params }) => {
        const res = generatePassphrase({
          words: Number(preset),
          separator: String(params.separator ?? "-"),
          capitalize: Boolean(params.capitalize),
          includeNumber: Boolean(params.includeNumber),
        });
        return {
          output: res.passphrase,
          summary:
            "Generated " + res.wordCount + "-word passphrase (~" + res.entropyBits + " bits)",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "passphrase",
  name: "Passphrase Generator",
  category: "security",
  description: "Generate memorable multi-word diceware passphrases with offline entropy estimates.",
  status: "ready",
  keywords: ["passphrase", "diceware", "password", "words", "entropy", "security"],
  guide: GUIDE,
  component: Component,
};
