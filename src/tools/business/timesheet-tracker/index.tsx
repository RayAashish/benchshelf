import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Total daily hours worked across a 7-day week including overtime pay.",
  steps: [
    "Fill in Monday through Sunday hours.",
    "Enter your hourly pay rate.",
    "Click Run locally to view regular, overtime (1.5x over 40h), and gross total.",
  ],
  tips: [
    "Enter decimal hours cleanly (7.5 = 7 hours 30 minutes).",
    "Overtime triggers automatically above 40 hours per week.",
  ],
  goodToKnow: "All calculations happen strictly offline.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="timesheet-tracker"
      title="Weekly Timesheet Calculator"
      description="Total Monday–Sunday work hours, regular vs overtime hours, and estimated gross pay offline."
    />
  );
}

export const tool: Tool = {
  id: "timesheet-tracker",
  name: "Weekly Timesheet Calculator",
  category: "business",
  description:
    "Total Monday–Sunday work hours, regular vs overtime hours, and estimated gross pay offline.",
  status: "ready",

  keywords: ["timesheet", "work hours", "overtime calculator", "weekly pay"],
  guide: GUIDE,
  component: Component,
};
