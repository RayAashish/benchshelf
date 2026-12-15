import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { findRepeatedPhrases } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Find repeated phrases"
      inputLabel="YOUR TEXT"
      exampleInput="Local privacy is vital. Local privacy helps everyone feel safe."
      accept={tool.accepts ?? []}
      monospace={false}
      paramFields={[
        { id: "len", label: "Words per phrase (2-5)", type: "number", defaultValue: 2 },
      ]}
      run={({ input, params }) => ({
        output: findRepeatedPhrases(input, Number(params.len ?? 2)),
        summary: "Phrase scan complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "repeated-phrase-finder",
  name: "Repeated Phrase Finder",
  category: "text",
  description: "Detect repeated two-word and multi-word phrases inside long articles or speeches.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["repeated phrases", "ngram frequency", "duplicate expressions"],
  guide: {
    whatItDoes: "Scans adjacent word phrases (2-4 words long) and reports repeated phrases.",
    steps: [
      "Paste your text.",
      "Choose phrase word length (default 2).",
      "Click Find repeated phrases.",
    ],
    tips: ["Helpful when tightening marketing copy or essays."],
    goodToKnow: "Comparison is case-insensitive.",
  },
  component: ToolView,
};
