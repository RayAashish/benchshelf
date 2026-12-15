import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { jsonDiffReport } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Compare JSON"
      inputLabel="ORIGINAL JSON"
      secondaryInputLabel="UPDATED JSON"
      exampleInput={'{"name":"Benchshelf","version":1,"tags":["local"]}'}
      exampleSecondaryInput={'{"name":"Benchshelf","version":2,"tags":["local","offline"]}'}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input, secondaryInput }) => ({
        output: jsonDiffReport(input, secondaryInput),
        summary: "Structural JSON diff complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-diff",
  name: "JSON Diff",
  category: "data",
  description: "Compare two JSON documents structurally and list added, removed, or changed keys.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["compare json", "json diff", "difference between two json"],
  guide: {
    whatItDoes: "Compares two JSON payloads recursively by key path rather than line formatting.",
    steps: [
      "Paste original JSON in Input 1.",
      "Paste updated JSON in Input 2.",
      "Click Compare JSON.",
    ],
    tips: ["Key ordering differences are ignored so you only see true value changes."],
    goodToKnow: "Reports exact paths like user.name or items[0].price.",
  },
  component: ToolView,
};
