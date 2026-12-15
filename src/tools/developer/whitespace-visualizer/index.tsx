import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Reveal whitespace"
      inputLabel="TEXT TO INSPECT"
      exampleInput={"if (ok) {\n\treturn true;  \n}"}
      run={({ input }) => {
        if (!input) throw new Error("Paste some text first.");
        const visualized = input
          .replaceAll("\r", "\\r")
          .replaceAll("\t", "→   ")
          .replaceAll("\u00a0", "[NBSP]")
          .replaceAll(" ", "·")
          .replaceAll("\n", "↵\n");
        return { output: visualized, summary: "Revealed invisible whitespace" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "whitespace-visualizer",
  name: "Whitespace Visualizer",
  category: "developer",
  description:
    "Reveal hidden tabs, trailing spaces, and non-breaking spaces visibly inside pasted text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["show invisible characters", "whitespace visualizer", "find tabs nbsp"],
  guide: {
    whatItDoes:
      "Replaces spaces (·), tabs (→), NBSP ([NBSP]), and line breaks (↵) so hidden whitespace jumps out.",
    steps: ["Paste code or copied text.", "Click Reveal whitespace."],
    tips: ["Catches invisible Python/YAML indentation bugs instantly."],
    goodToKnow: "Helps identify mixed spaces vs tabs cleanly.",
  },
  component: ToolView,
};
