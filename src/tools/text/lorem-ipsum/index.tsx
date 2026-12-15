import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateLoremIpsum } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate placeholder text"
      inputLabel="GENERATOR"
      monospace={false}
      defaultPreset="paragraphs"
      presets={[
        { value: "paragraphs", label: "Paragraphs" },
        { value: "sentences", label: "Sentences" },
        { value: "words", label: "Words" },
      ]}
      paramFields={[{ id: "count", label: "Count", type: "number", defaultValue: 3 }]}
      run={({ preset, params }) => {
        const unit = preset === "sentences" || preset === "words" ? preset : "paragraphs";
        const out = generateLoremIpsum(unit, Number(params.count ?? 3));
        return { output: out, summary: `Generated ${params.count ?? 3} ${unit}` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "lorem-ipsum",
  name: "Lorem Ipsum Generator",
  category: "text",
  description: "Generate clean placeholder paragraphs, sentences, or words for mockups offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["lorem ipsum", "dummy placeholder text", "sample paragraphs"],
  guide: {
    whatItDoes: "Generates clean readable placeholder prose for UI design and layout drafts.",
    steps: [
      "Choose Paragraphs, Sentences, or Words.",
      "Pick how many units (default 3).",
      "Click Generate text.",
    ],
    tips: ["Uses natural English copy so typography proportions match real apps."],
    goodToKnow: "Generates up to 200 units instantly locally.",
  },
  component: ToolView,
};
