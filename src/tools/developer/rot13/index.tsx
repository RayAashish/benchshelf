import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { applyRot13 } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Apply cipher"
      inputLabel="TEXT"
      exampleInput="Uryyb Orapufurys!"
      paramFields={[
        {
          id: "shift",
          label: "Shift amount (13 = ROT13)",
          type: "number",
          defaultValue: 13,
          advanced: true,
        },
      ]}
      run={({ input, params }) => ({
        output: applyRot13(input, Number(params.shift ?? 13)),
        summary: "Applied letter shift",
      })}
    />
  );
}

export const tool: Tool = {
  id: "rot13",
  name: "Rot13",
  category: "developer",
  description: "Apply classic ROT13 or custom Caesar cipher letter shifts offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["rot13", "caesar cipher", "decode rot13 spoiler"],
  guide: {
    whatItDoes: "Rotates A-Z and a-z by 13 positions (or a custom shift 1-25) cleanly.",
    steps: ["Paste spoiler text or ciphertext.", "Click Apply ROT13."],
    tips: ["ROT13 is symmetric: running it twice restores the original text."],
    goodToKnow:
      "ROT13 is an encoding puzzle, not security encryption; use Encrypt Text for real security.",
  },
  component: ToolView,
};
