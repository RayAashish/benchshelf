import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { transformLines } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Shuffle lines"
      inputLabel="LIST ITEMS"
      exampleInput={"Item A\nItem B\nItem C\nItem D"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: transformLines(input, "shuffle"),
        summary: "Shuffled lines randomly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "shuffle-lines",
  name: "Shuffle Lines",
  category: "text",
  description: "Randomize the order of lines cleanly using your computer's secure RNG.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["shuffle list", "randomize lines", "mix order text"],
  guide: {
    whatItDoes: "Applies Fisher-Yates shuffling powered by WebCrypto getRandomValues.",
    steps: ["Enter your list items (one per line).", "Click Shuffle lines."],
    tips: ["Click again anytime to generate a fresh random order."],
    goodToKnow: "Unbiased local randomness with zero server seeds.",
  },
  component: ToolView,
};
