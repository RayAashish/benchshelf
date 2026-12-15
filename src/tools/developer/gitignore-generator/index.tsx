import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { GITIGNORE_TEMPLATES } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate .gitignore"
      inputLabel="STACK PRESET"
      defaultPreset="node"
      presets={[
        { value: "node", label: "Node / Web" },
        { value: "rust", label: "Rust" },
        { value: "python", label: "Python" },
        { value: "macos", label: "macOS" },
      ]}
      run={({ preset }) => ({
        output: `${GITIGNORE_TEMPLATES[preset] ?? GITIGNORE_TEMPLATES.node}\n${GITIGNORE_TEMPLATES.macos}`,
        summary: `Generated ${preset} .gitignore`,
      })}
    />
  );
}

export const tool: Tool = {
  id: "gitignore-generator",
  name: "Gitignore Generator",
  category: "developer",
  description: "Create starter .gitignore files for Node, Rust, Python, or macOS projects offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["gitignore generator", "node rust python gitignore", "dotgitignore"],
  guide: {
    whatItDoes: "Outputs clean starter .gitignore rules from bundled local templates.",
    steps: ["Pick your stack template.", "Click Generate .gitignore."],
    tips: ["Combine macOS .DS_Store ignores cleanly with your code language."],
    goodToKnow: "Templates are bundled locally — never downloaded from remote repos.",
  },
  component: ToolView,
};
