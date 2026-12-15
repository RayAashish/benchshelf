import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Count characters"
      inputLabel="YOUR TEXT"
      exampleInput="Benchshelf runs 100% locally."
      accept={tool.accepts ?? []}
      monospace={false}
      run={({ input }) => {
        if (!input) throw new Error("Please enter some text first.");
        const s = analyzeText(input);
        const bytes = new TextEncoder().encode(input).byteLength;
        return {
          output: `Characters (with spaces): ${s.characters}\nCharacters (no spaces): ${s.charactersNoSpaces}\nWords: ${s.words}\nLines: ${s.lines}\nUTF-8 Bytes: ${bytes}`,
          summary: `${s.characters} characters (${s.charactersNoSpaces} without spaces)`,
          stats: [
            { label: "Characters", value: s.characters },
            { label: "No Spaces", value: s.charactersNoSpaces },
            { label: "Words", value: s.words },
            { label: "UTF-8 Bytes", value: bytes },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "character-counter",
  name: "Character Counter",
  category: "text",
  description: "Count total characters, characters without spaces, bytes, words, and lines.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["character count", "letter counter", "string length", "byte count utf8"],
  guide: {
    whatItDoes: "Counts characters with spaces, without spaces, words, lines, and UTF-8 bytes.",
    steps: ["Type, paste, or load text.", "Click Count characters."],
    tips: ["Helpful when checking strict form field character limits."],
    goodToKnow: "Counts Unicode characters accurately and computes exact UTF-8 byte length.",
  },
  component: ToolView,
};
