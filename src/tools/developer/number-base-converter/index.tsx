import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertNumberBase } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert number base"
      inputLabel="INTEGER VALUE"
      exampleInput="255"
      paramFields={[
        { id: "from", label: "From base (2-36)", type: "number", defaultValue: 10 },
        { id: "to", label: "To base (2-36)", type: "number", defaultValue: 16 },
      ]}
      run={({ input, params }) => {
        const res = convertNumberBase(input, Number(params.from ?? 10), Number(params.to ?? 16));
        return {
          output: res,
          summary: `Base-${params.from ?? 10} -> Base-${params.to ?? 16}: ${res}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "number-base-converter",
  name: "Number Base Converter",
  category: "developer",
  description: "Convert arbitrarily large integers between Binary, Octal, Decimal, and Hex.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["radix converter", "decimal to hex", "hex to binary", "number base"],
  guide: {
    whatItDoes:
      "Uses BigInt arithmetic to convert integers between any radix (2 to 36) without precision loss.",
    steps: ["Enter an integer value.", "Choose From Base and To Base.", "Click Convert base."],
    tips: ["Supports huge 64-bit and 128-bit IDs cleanly."],
    goodToKnow: "Common 0x / 0b prefixes are stripped automatically.",
  },
  component: ToolView,
};
