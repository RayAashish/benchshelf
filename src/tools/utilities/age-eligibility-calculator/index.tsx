import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Check whether a birth date meets age requirements on a specific cutoff date.",
  steps: [
    "Enter birth date and reference/cutoff date.",
    "Enter any custom minimum age requirement.",
    "Click Run locally to view exact age and eligibility status.",
  ],
  tips: [
    "Leap-day birthdays and exact calendar months are computed accurately.",
    "Ideal for youth sports leagues, exams, or applications with date cutoffs.",
  ],
  goodToKnow: "Dates never leave your computer.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="age-eligibility-calculator"
      title="Age & Eligibility Calculator"
      description="Check exact age on any cutoff date against common school, voting, rental, and custom milestones."
    />
  );
}

export const tool: Tool = {
  id: "age-eligibility-calculator",
  name: "Age & Eligibility Calculator",
  category: "utilities",
  description:
    "Check exact age on any cutoff date against common school, voting, rental, and custom milestones.",
  status: "ready",

  keywords: ["age eligibility", "minimum age cutoff", "date of birth", "milestone"],
  guide: GUIDE,
  component: Component,
};
