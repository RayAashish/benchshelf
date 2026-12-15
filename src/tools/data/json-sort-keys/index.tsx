import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { jsonSortKeysDeep } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Sort keys A-Z"
      inputLabel="JSON INPUT"
      exampleInput={'{"zebra":1,"alpha":{"d":4,"b":2,"a":1}}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      run={({ input }) => {
        const parsed = JSON.parse(input);
        return {
          output: JSON.stringify(jsonSortKeysDeep(parsed), null, 2),
          summary: "Sorted object keys alphabetically",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-sort-keys",
  name: "JSON Sort Keys",
  category: "data",
  description: "Sort every object key inside a JSON file alphabetically for clean diffs.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["sort json keys", "alphabetize json", "canonical json order"],
  guide: {
    whatItDoes: "Recursively orders every object's keys alphabetically from A to Z.",
    steps: ["Paste JSON data.", "Click Sort keys."],
    tips: ["Great before committing config files so git diffs stay clean."],
    goodToKnow: "Array element order is preserved; only object keys are sorted.",
  },
  component: ToolView,
};
