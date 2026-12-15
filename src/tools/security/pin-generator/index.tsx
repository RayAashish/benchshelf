import { generatePins } from "../../../core/engines/securityToolsEngine";
import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Roll cryptographically random numeric PINs for locks, devices, and test accounts.",
  steps: [
    "Pick 4, 6, or 8 digits.",
    "Keep sequential-pattern avoidance checked for safer PINs.",
    "Click Generate and copy one code.",
  ],
  tips: ["Avoid birthdays and repeated digits.", "Prefer 6+ digits whenever a device allows them."],
  goodToKnow: "Generated strictly in memory with crypto.getRandomValues().",
};

export function Component() {
  return (
    <TextTransformView
      toolId="pin-generator"
      title="PIN Generator"
      description="Generate random numeric PIN codes while optionally avoiding sequences or repeated digits."
      actionLabel="Generate"
      allowEmptyPrimaryInput={true}
      inputLabel="NOTES (OPTIONAL)"
      inputPlaceholder="Optional label or leave empty and press Generate..."
      presets={[
        { value: "4", label: "4-digit" },
        { value: "6", label: "6-digit" },
        { value: "8", label: "8-digit" },
      ]}
      paramFields={[
        { id: "count", label: "How many PINs", type: "number", defaultValue: 5 },
        {
          id: "avoidSequential",
          label: "Avoid 1234 / 1111 patterns",
          type: "checkbox",
          defaultValue: true,
        },
      ]}
      outputExt="txt"
      run={({ preset, params }) => {
        const pins = generatePins({
          length: Number(preset),
          count: Number(params.count ?? 5),
          avoidSequential: Boolean(params.avoidSequential),
        });
        return { output: pins.join("\n"), summary: "Generated " + pins.length + " PINs" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "pin-generator",
  name: "PIN Generator",
  category: "security",
  description:
    "Generate random numeric PIN codes while optionally avoiding sequences or repeated digits.",
  status: "ready",
  keywords: ["pin", "numeric pin", "digits", "security code", "random"],
  guide: GUIDE,
  component: Component,
};
