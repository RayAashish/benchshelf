import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertMorseCode } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Translate Morse"
      inputLabel="TEXT OR MORSE"
      exampleInput="SOS LOCAL"
      defaultPreset="encode"
      presets={[
        { value: "encode", label: "Text -> Morse" },
        { value: "decode", label: "Morse -> Text" },
      ]}
      run={({ input, preset }) => ({
        output: convertMorseCode(input, preset === "decode" ? "decode" : "encode"),
        summary: "Morse translation complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "morse-code",
  name: "Morse Code",
  category: "developer",
  description: "Encode messages into international Morse dots/dashes or decode Morse signals back.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["morse code", "dots and dashes translator", "decode morse"],
  guide: {
    whatItDoes: "Translates A-Z and 0-9 into standard ITU Morse signals with '/' between words.",
    steps: [
      "Enter plain words or dots & dashes.",
      "Pick Encode or Decode.",
      "Click Translate Morse.",
    ],
    tips: ["Separate encoded letters with spaces and words with /."],
    goodToKnow: "Offline deterministic ITU table.",
  },
  component: ToolView,
};
