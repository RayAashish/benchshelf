import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Margin Calculator"} />;
}

export const tool: Tool = {
  id: "margin",
  name: "Margin Calculator",
  category: "business",
  description: "Margin Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["margin", "business", "margin calculator"],
  component: PlannedView,
};

export default tool;
