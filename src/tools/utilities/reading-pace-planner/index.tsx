import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Break down a book or study textbook into calm daily reading goals.",
  steps: [
    "Enter total pages, pages already read, and days remaining.",
    "Click Run locally.",
    "See exact pages/day and estimated daily minutes.",
  ],
  tips: [
    "Update pages read anytime to re-adjust your pace cleanly.",
    "Assumes ~1.8 minutes per standard book page.",
  ],
  goodToKnow: "Pure local arithmetic.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="reading-pace-planner"
      title="Reading Pace Planner"
      description="Plan how many pages and minutes per day you need to finish a book or syllabus on time."
    />
  );
}

export const tool: Tool = {
  id: "reading-pace-planner",
  name: "Reading Pace Planner",
  category: "utilities",
  description:
    "Plan how many pages and minutes per day you need to finish a book or syllabus on time.",
  status: "ready",

  keywords: ["reading planner", "book tracker", "pages per day", "study plan"],
  guide: GUIDE,
  component: Component,
};
