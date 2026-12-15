import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build commit message"
      inputLabel="COMMIT SUMMARY"
      exampleInput="add offline audio waveform visualizer"
      defaultPreset="feat"
      presets={[
        { value: "feat", label: "feat" },
        { value: "fix", label: "fix" },
        { value: "docs", label: "docs" },
        { value: "chore", label: "chore" },
      ]}
      paramFields={[
        {
          id: "scope",
          label: "Optional scope (e.g. pdf, ui)",
          type: "text",
          defaultValue: "media",
        },
      ]}
      run={({ input, preset, params }) => {
        if (!input.trim()) throw new Error("Enter a short commit summary.");
        const sc = String(params.scope ?? "").trim();
        const header = `${preset}${sc ? `(${convertExtraIdentifierCase(sc, "slug")})` : ""}: ${input.trim()}`;
        return { output: `git commit -m "${header}"`, summary: header };
      }}
    />
  );
}

export const tool: Tool = {
  id: "conventional-commit",
  name: "Conventional Commit Builder",
  category: "developer",
  description: "Compose structured Conventional Commit messages (feat:, fix:, docs:) consistently.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["conventional commits", "git commit formatter", "feat fix chore"],
  guide: {
    whatItDoes: "Formats type(scope): summary commit titles following Conventional Commits v1.",
    steps: [
      "Pick type (feat, fix, docs, chore).",
      "Enter optional scope and clear subject line.",
      "Click Build commit message.",
    ],
    tips: ["Keep subject lines concise and imperative (e.g. 'add dark mode')."],
    goodToKnow: "Offline template builder.",
  },
  component: ToolView,
};
