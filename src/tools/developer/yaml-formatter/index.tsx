import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatYamlText } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format YAML"
      inputLabel="YAML INPUT"
      exampleInput={"app: Benchshelf\nfeatures:\n  - offline\n  - private"}
      accept={tool.accepts ?? []}
      outputExt="yaml"
      run={({ input }) => ({ output: formatYamlText(input, 2), summary: "Valid formatted YAML" })}
    />
  );
}

export const tool: Tool = {
  id: "yaml-formatter",
  name: "YAML Formatter",
  category: "developer",
  description: "Normalize and validate YAML indentation using strict offline YAML parsing.",
  status: "ready",
  tier: "v2",
  accepts: [".yaml", ".yml", ".txt"],
  keywords: ["format yaml", "pretty yml", "check yaml indentation"],
  guide: {
    whatItDoes: "Parses YAML syntax and re-serializes with consistent 2-space indentation.",
    steps: ["Paste YAML or load a .yaml/.yml file.", "Click Format YAML."],
    tips: ["Invalid tabs or bad colons fail cleanly with line error details."],
    goodToKnow: "Powered by the local bundled yaml library.",
  },
  component: ToolView,
};
