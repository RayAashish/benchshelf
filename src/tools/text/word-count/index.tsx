import { useMemo, useState } from "react";
import { analyzeText } from "../../../core/engines/textLines";
import type { Tool } from "../../../core/types";
import { StepLabel, TextFileInputField, ToolLayout } from "../../../core/ui";

function WordCountView() {
  const [text, setText] = useState("");
  const stats = useMemo(() => analyzeText(text), [text]);

  const cards = [
    { label: "Words", value: stats.words.toLocaleString() },
    { label: "Characters", value: stats.characters.toLocaleString() },
    { label: "No spaces", value: stats.charactersNoSpaces.toLocaleString() },
    { label: "Sentences", value: stats.sentences.toLocaleString() },
    { label: "Paragraphs", value: stats.paragraphs.toLocaleString() },
    { label: "Reading time", value: stats.readingTimeLabel },
  ];

  return (
    <ToolLayout title={tool.name} description={tool.description}>
      <div className="space-y-6">
        <div>
          <StepLabel
            step={1}
            label="YOUR TEXT"
            rightSlot={
              <span className="text-xs font-medium text-[var(--muted)]">
                {stats.lines} {stats.lines === 1 ? "line" : "lines"}
              </span>
            }
          />
          <TextFileInputField
            id="word-count-input"
            value={text}
            onChange={setText}
            accept={tool.accepts}
            rows={8}
            placeholder="Start typing, paste text, or load a .txt / .md file..."

            exampleText={
              "Benchshelf helps you resize photos, merge PDFs, and clean text right on your computer."
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"
            >
              <div className="text-xs font-medium text-[var(--muted)]">{card.label}</div>
              <div className="mt-1 text-xl font-bold text-[var(--text)]">{card.value}</div>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "word-count",
  name: "Word Counter",
  category: "text",
  description: "Count words, characters, sentences, paragraphs, and reading time.",
  status: "ready",
  accepts: [".txt", ".md"],
  keywords: ["word", "count", "character", "reading time", "length", "text"],
  guide: {
    whatItDoes:
      "Counts words, characters, sentences, lines, paragraphs, and estimated reading time offline.",
    steps: [
      "Paste or type text (or load a document text file).",
      "Inspect exact live word, character, and reading-time counters below.",
      "Copy statistics or adjust text until you hit your limit.",
    ],
    tips: ["Use Characters without spaces vs with spaces when matching essay or portal limits."],
    goodToKnow: "Zero analytics — nothing you write leaves your computer.",
  },

  component: WordCountView,
};

export default tool;
