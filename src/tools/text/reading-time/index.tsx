import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Reading Time Estimator"} />;
}

export const tool: Tool = {
  id: "reading-time",
  name: "Reading Time Estimator",
  category: "text",
  description: "Reading Time Estimator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["reading-time", "reading", "time", "text", "reading time estimator"],
  component: PlannedView,
};

export default tool;
