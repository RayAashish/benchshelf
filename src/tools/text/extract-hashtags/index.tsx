import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract hashtags"
      inputLabel="DRAFT TEXT"
      exampleInput="Built with #PrivacyFirst and #LocalSoftware (#RustLang #Tauri)."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "hashtags");
        return { output: res.output, summary: `Found ${res.matches.length} hashtag(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-hashtags",
  name: "Extract Hashtags",
  category: "text",
  description: "Extract unique #hashtags cleanly from social drafts or campaign notes.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract hashtags", "grab tags", "hashtag list"],
  guide: {
    whatItDoes: "Pulls every #tag out of pasted text without duplicates.",
    steps: ["Paste social copy.", "Click Extract hashtags."],
    tips: ["Great for reusing tested tag groups offline."],
    goodToKnow: "Preserves original hashtag capitalization.",
  },
  component: ToolView,
};
