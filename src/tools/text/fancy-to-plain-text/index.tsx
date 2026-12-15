import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Clean to plain text"
      inputLabel="STYLED TEXT"
      exampleInput="𝐇𝐞𝐥𝐥𝐨 𝑊𝑜𝑟𝑙𝑑"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "plain"),
        summary: "Cleaned to plain text",
      })}
    />
  );
}

export const tool: Tool = {
  id: "fancy-to-plain-text",
  name: "Fancy To Plain Text",
  category: "text",
  description: "Strip Unicode fancy fonts, combining marks, and weird styling back to plain text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: [
    "clean fancy text",
    "unicode to ascii",
    "remove strikethrough",
    "plain text normalizer",
  ],
  guide: {
    whatItDoes:
      "Normalizes styled Unicode alphabets via NFKC and strips combining marks like strikethrough.",
    steps: ["Paste decorative Unicode text.", "Click Clean to plain text."],
    tips: ["Useful when pasting stylized names or headings into databases."],
    goodToKnow: "Preserves accented characters properly normalized in NFKC.",
  },
  component: ToolView,
};
