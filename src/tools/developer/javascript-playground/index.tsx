import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="playground"
      playgroundKind="js"
      defaultCode="const base = 24;\nconst scaled = base * 2;\nconsole.log(scaled);"
    />
  );
}

export const tool: Tool = {
  id: "javascript-playground",
  name: "JavaScript Playground",
  category: "developer",
  description:
    "Evaluate arithmetic, Math helpers, variables, and JSON statements cleanly under strict offline CSP.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["js sandbox", "math expression evaluator", "offline js runner"],
  guide: {
    whatItDoes:
      "Evaluates safe variables, arithmetic, Math.*, and console.log statements without eval().",
    steps: ["Write simple JS math or let/const expressions.", "Click Run safely offline."],
    tips: ["Uses a CSP-safe parser with zero eval() or Function() usage."],
    goodToKnow:
      "Complex multi-line loops or DOM calls are outside the CSP-safe expression evaluator.",
  },
  component: ToolView,
};
