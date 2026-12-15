import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract URLs"
      inputLabel="TEXT OR HTML"
      exampleInput="Docs at https://example.com/docs and source at https://github.com/RayAashish/benchshelf."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "urls");
        return { output: res.output, summary: `Found ${res.matches.length} unique URL(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-urls",
  name: "Extract Urls",
  category: "text",
  description: "Pull all unique HTTP and HTTPS website links out of messy text or HTML.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract urls", "grab links from text", "link extractor"],
  guide: {
    whatItDoes: "Finds and deduplicates all web links (such as https://example.com).",
    steps: ["Paste text, HTML, or Markdown.", "Click Extract URLs."],
    tips: ["Pair with URL Cleaner to strip tracking query parameters afterward."],
    goodToKnow: "Links are extracted cleanly as plain strings; Benchshelf never fetches them.",
  },
  component: ToolView,
};
