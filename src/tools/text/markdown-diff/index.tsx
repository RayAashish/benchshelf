import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { computeTextDiff } from "../../../core/engines/diffEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Compare Markdown"
      inputLabel="ORIGINAL DRAFT"
      secondaryInputLabel="UPDATED DRAFT"
      exampleInput={"# Notes\n- Draft point 1\n- Draft point 2"}
      exampleSecondaryInput={"# Notes\n- Revised point 1\n- Draft point 2\n- Point 3"}
      accept={tool.accepts ?? []}
      defaultPreset="lines"
      presets={[
        { value: "lines", label: "Lines" },
        { value: "words", label: "Words" },
      ]}
      run={({ input, secondaryInput, preset }) => {
        if (!input || !secondaryInput) throw new Error("Enter both Markdown versions to compare.");
        const res = computeTextDiff(input, secondaryInput, preset === "words" ? "words" : "lines");
        const formatted = res.segments
          .map(
            (s) =>
              `${s.type === "added" ? "+ " : s.type === "removed" ? "- " : "  "}${s.value.trimEnd()}`
          )
          .join("\n");
        return {
          output: formatted,
          summary: res.identical
            ? "Identical"
            : `+${res.addedCount} added / -${res.removedCount} removed`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "markdown-diff",
  name: "Markdown Diff",
  category: "text",
  description: "Compare two Markdown drafts and see added and removed lines clearly.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown diff", "compare markdown files", "draft comparison"],
  guide: {
    whatItDoes:
      "Highlights line-by-line additions (+) and deletions (-) between two Markdown versions.",
    steps: [
      "Paste original draft in Input 1.",
      "Paste edited draft in Input 2.",
      "Click Compare drafts.",
    ],
    tips: ["Choose Words mode to compare small inline edits within the same paragraph."],
    goodToKnow: "Runs pure offline diffing using bundled diff library.",
  },
  component: ToolView,
};
