import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markup Calculator"} />;
}

export const tool: Tool = {
  id: "markup-calculator",
  name: "Markup Calculator",
  category: "business",
  description: "Markup Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markup-calculator", "markup", "calculator", "business", "markup calculator"],
  component: PlannedView,
};

export default tool;
