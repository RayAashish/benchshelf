import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractMarkdownLinks } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract Markdown links"
      inputLabel="MARKDOWN"
      exampleInput="Read [Docs](https://example.com/docs) or [Source](https://github.com/RayAashish/benchshelf)."
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: extractMarkdownLinks(input),
        summary: "Extracted Markdown links",
      })}
    />
  );
}

export const tool: Tool = {
  id: "markdown-link-extractor",
  name: "Markdown Link Extractor",
  category: "text",
  description: "List every Markdown [label](url) link from a document for quick link audits.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown links", "extract md urls", "audit links"],
  guide: {
    whatItDoes: "Finds all Markdown inline [label](target) links and outputs 'label -> url' lines.",
    steps: ["Paste Markdown text.", "Click Extract Markdown links."],
    tips: ["Great for reviewing broken or outdated documentation links offline."],
    goodToKnow: "Does not fetch or ping extracted URLs.",
  },
  component: ToolView,
};
