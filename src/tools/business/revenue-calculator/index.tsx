import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Revenue Calculator"} />;
}

export const tool: Tool = {
  id: "revenue-calculator",
  name: "Revenue Calculator",
  category: "business",
  description: "Revenue Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["revenue-calculator", "revenue", "calculator", "business", "revenue calculator"],
  component: PlannedView,
};

export default tool;
