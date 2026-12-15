import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="playground"
      playgroundKind="css"
      defaultCode="background: #2f5bea;\ncolor: #ffffff;\nborder-radius: 14px;\npadding: 20px;\nfont-weight: 600;"
    />
  );
}

export const tool: Tool = {
  id: "css-playground",
  name: "CSS Playground",
  category: "developer",
  description: "Test CSS styling rules interactively on a live element without leaving the app.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["css sandbox", "test css styles", "live css box"],
  guide: {
    whatItDoes: "Applies your CSS rules directly onto a safe local preview box.",
    steps: ["Edit CSS rules inside the editor.", "See live updates right below."],
    tips: ["Experiment smoothly with border-radius, gradients, or box-shadow."],
    goodToKnow: "Runs inline scoped styles cleanly under strict local CSP.",
  },
  component: ToolView,
};
