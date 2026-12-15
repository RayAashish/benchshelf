import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate your credit-weighted GPA using standard 4.0 letter grades.",
  steps: [
    "Enter one course per line as 'Grade, Credits' (for example 'A-, 3').",
    "Click Run locally.",
    "Copy or save your term summary.",
  ],
  tips: [
    "Supports letter grades A+ through F as well as numeric points 0.0–4.0.",
    "Weights higher-credit lab or seminar courses accurately.",
  ],
  goodToKnow: "Transcript grades stay private on your computer.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="gpa-calculator"
      title="GPA Calculator"
      description="Compute credit-weighted 4.0-scale term GPA from letter grades (A, B+, C) and course credits."
    />
  );
}

export const tool: Tool = {
  id: "gpa-calculator",
  name: "GPA Calculator",
  category: "utilities",
  description:
    "Compute credit-weighted 4.0-scale term GPA from letter grades (A, B+, C) and course credits.",
  status: "ready",

  keywords: ["gpa", "grade point average", "college grades", "credits"],
  guide: GUIDE,
  component: Component,
};
