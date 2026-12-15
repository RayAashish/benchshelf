import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Spacing Calculator"} />;
}

export const tool: Tool = {
  id: "spacing-calculator",
  name: "Spacing Calculator",
  category: "design",
  description: "Spacing Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["spacing-calculator", "spacing", "calculator", "design", "spacing calculator"],
  component: PlannedView,
};

export default tool;
