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
      actionLabel="Generate strings"
      inputLabel="CHARACTER SET"
      defaultPreset="alphanumeric"
      presets={[
        { value: "alphanumeric", label: "Alphanumeric" },
        { value: "hex", label: "Hex" },
        { value: "base64", label: "Base64" },
      ]}
      paramFields={[
        { id: "len", label: "Length", type: "number", defaultValue: 24 },
        { id: "count", label: "Batch count", type: "number", defaultValue: 5 },
      ]}
      run={({ preset, params }) => ({
        output: generateRandomStrings(
          Number(params.len ?? 24),
          Number(params.count ?? 5),
          preset as "alphanumeric" | "hex" | "base64"
        ).join("\n"),
        summary: "Generated random strings",
      })}
    />
  );
}

export const tool: Tool = {
  id: "random-string",
  name: "Random String Generator",
  category: "developer",
  description: "Create custom cryptographically random alphanumeric, hex, or Base64 strings.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["random string generator", "api token", "random chars"],
  guide: {
    whatItDoes: "Generates random strings powered by crypto.getRandomValues.",
    steps: [
      "Choose Alphanumeric, Hex, or Base64.",
      "Set length and batch count.",
      "Click Generate strings.",
    ],
    tips: ["Great for salt values or temporary local identifiers."],
    goodToKnow: "Generated locally on your CPU cleanly.",
  },
  component: ToolView,
};
