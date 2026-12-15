import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertNumberBase } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert octal"
      inputLabel="NUMBER"
      exampleInput="493"
      defaultPreset="to-octal"
      presets={[
        { value: "to-octal", label: "Decimal -> Octal" },
        { value: "from-octal", label: "Octal -> Decimal" },
      ]}
      run={({ input, preset }) => ({
        output:
          preset === "from-octal"
            ? convertNumberBase(input, 8, 10)
            : convertNumberBase(input, 10, 8),
        summary: "Octal conversion complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "octal-converter",
  name: "Octal Converter",
  category: "developer",
  description: "Convert decimal, binary, or hex numbers directly into base-8 octal and back.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["octal converter", "decimal to octal", "octal to decimal"],
  guide: {
    whatItDoes: "Converts integers smoothly between decimal and base-8 octal notation.",
    steps: [
      "Enter a number.",
      "Choose Decimal -> Octal or Octal -> Decimal.",
      "Click Convert octal.",
    ],
    tips: ["Useful alongside chmod permissions."],
    goodToKnow: "Uses BigInt for exact large integers.",
  },
  component: ToolView,
};
