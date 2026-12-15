import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { calculateChmod } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate chmod"
      inputLabel="OCTAL (755) OR SYMBOLIC (rwxr-xr-x)"
      exampleInput="755"
      run={({ input }) => {
        const res = calculateChmod(input);
        return {
          output: `Octal: ${res.octal}\nSymbolic: ${res.symbolic}\nCommand: ${res.command}`,
          summary: `chmod ${res.octal} (${res.symbolic})`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "chmod-calculator",
  name: "chmod Calculator",
  category: "developer",
  description: "Convert Unix file permissions between octal codes (755, 644) and rwxr-xr-x flags.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["chmod calculator", "unix permissions", "755 rwxr-xr-x"],
  guide: {
    whatItDoes:
      "Translates 3-digit chmod octal permissions into symbolic strings and terminal commands.",
    steps: [
      "Enter an octal number like 755 or symbolic string like rw-r--r--.",
      "Click Calculate chmod.",
    ],
    tips: ["755 is standard for folders and scripts; 644 is standard for files."],
    goodToKnow: "Covers user, group, and other r/w/x permissions.",
  },
  component: ToolView,
};
