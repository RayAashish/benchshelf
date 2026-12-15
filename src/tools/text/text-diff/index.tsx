import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { computeTextDiff } from "../../../core/engines/diffEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Compare text"
      inputLabel="ORIGINAL TEXT"
      secondaryInputLabel="CHANGED TEXT"
      exampleInput="Benchshelf runs fast and keeps your data local."
      exampleSecondaryInput="Benchshelf runs fast and keeps every file local."
      accept={tool.accepts ?? []}
      defaultPreset="words"
      presets={[
        { value: "words", label: "Words" },
        { value: "lines", label: "Lines" },
      ]}
      run={({ input, secondaryInput, preset }) => {
        if (!input || !secondaryInput) throw new Error("Paste both texts first.");
        const d = computeTextDiff(input, secondaryInput, preset === "lines" ? "lines" : "words");
        const text = d.segments
          .map((s) =>
            s.type === "added" ? `[+${s.value}]` : s.type === "removed" ? `[-${s.value}]` : s.value
          )
          .join("");
        return {
          output: text,
          summary: d.identical
            ? "Texts match identically"
            : `${d.addedCount} added · ${d.removedCount} removed`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "text-diff",
  name: "Text Diff",
  category: "text",
  description: "Compare two blocks of text line-by-line or word-by-word to spot every change.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["compare text", "text diff", "find differences two texts"],
  guide: {
    whatItDoes: "Computes exact line or word differences between two text snippets.",
    steps: [
      "Paste original text in Input 1.",
      "Paste changed text in Input 2.",
      "Click Compare text.",
    ],
    tips: ["Switch to Words mode for proofreading sentence tweaks."],
    goodToKnow: "Identical inputs report cleanly as unchanged.",
  },
  component: ToolView,
};
