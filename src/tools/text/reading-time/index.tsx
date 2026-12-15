import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Estimate reading time"
      inputLabel="ARTICLE OR SCRIPT"
      exampleInput={"Welcome everyone. ".repeat(90)}
      accept={tool.accepts ?? []}
      monospace={false}
      paramFields={[{ id: "wpm", label: "Reading WPM", type: "number", defaultValue: 200 }]}
      run={({ input, params }) => {
        if (!input.trim()) throw new Error("Please enter text first.");
        const s = analyzeText(input);
        const wpm = Math.max(60, Number(params.wpm ?? 200));
        const readSec = Math.round((s.words / wpm) * 60);
        const speakSec = Math.round((s.words / 130) * 60);
        const fmt = (sec: number) => `${Math.floor(sec / 60)}m ${sec % 60}s`;
        return {
          output: `Words: ${s.words}\nSilent read (${wpm} wpm): ${fmt(readSec)}\nSpeaking (130 wpm): ${fmt(speakSec)}`,
          summary: `Read ~ ${fmt(readSec)} · Speak ~ ${fmt(speakSec)}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "reading-time",
  name: "Reading Time Estimator",
  category: "text",
  description: "Estimate silent reading and out-loud speaking duration for speeches and articles.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["reading time", "speaking time calculator", "speech length estimator"],
  guide: {
    whatItDoes: "Estimates reading (~200 wpm) and spoken presentation (~130 wpm) times.",
    steps: [
      "Paste a script or article.",
      "Adjust reading speed if needed.",
      "Click Estimate time.",
    ],
    tips: ["A typical conference talk pacing averages 125-140 words per minute."],
    goodToKnow: "Gives both silent skim time and spoken delivery timing.",
  },
  component: ToolView,
};
