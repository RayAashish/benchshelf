import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateNanoIds } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate Nano IDs"
      inputLabel="OPTIONS"
      paramFields={[
        { id: "count", label: "How many", type: "number", defaultValue: 5 },
        { id: "len", label: "Length", type: "number", defaultValue: 21 },
      ]}
      run={({ params }) => ({
        output: generateNanoIds(Number(params.count ?? 5), Number(params.len ?? 21)).join("\n"),
        summary: "Generated random Nano IDs",
      })}
    />
  );
}

export const tool: Tool = {
  id: "nanoid-generator",
  name: "Nano ID Generator",
  category: "developer",
  description: "Generate cryptographically random URL-friendly Nano IDs locally.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["nanoid", "short unique id", "random token id"],
  guide: {
    whatItDoes: "Creates collision-resistant Nano IDs using WebCrypto random bytes.",
    steps: ["Pick count and character length.", "Click Generate Nano IDs."],
    tips: ["Default length 21 matches UUID v4 collision safety cleanly."],
    goodToKnow: "Zero server calls; generated strictly in memory.",
  },
  component: ToolView,
};
