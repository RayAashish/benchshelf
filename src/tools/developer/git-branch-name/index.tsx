import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate branch name"
      inputLabel="ISSUE OR FEATURE TITLE"
      exampleInput="Add offline WAV synthesizer support"
      defaultPreset="feat"
      presets={[
        { value: "feat", label: "feat/" },
        { value: "fix", label: "fix/" },
        { value: "docs", label: "docs/" },
      ]}
      run={({ input, preset }) => {
        const slug = convertExtraIdentifierCase(input, "slug");
        const branch = `${preset}/${slug}`;
        return { output: `git checkout -b ${branch}`, summary: branch };
      }}
    />
  );
}

export const tool: Tool = {
  id: "git-branch-name",
  name: "Git Branch Name Generator",
  category: "developer",
  description: "Turn any issue ID and feature title into a clean hyphenated git branch name.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["git branch name", "slug branch helper", "feature branch generator"],
  guide: {
    whatItDoes: "Turns messy ticket titles into clean lowercase git checkout branch names.",
    steps: [
      "Enter a feature or ticket summary.",
      "Choose feat/fix/chore prefix.",
      "Click Generate branch name.",
    ],
    tips: ["Strips special punctuation automatically."],
    goodToKnow: "Pure slug formatting locally.",
  },
  component: ToolView,
};
