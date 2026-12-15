import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CPC Calculator"} />;
}

export const tool: Tool = {
  id: "cpc-calculator",
  name: "CPC Calculator",
  category: "business",
  description: "CPC Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cpc-calculator", "cpc", "calculator", "business", "cpc calculator"],
  component: PlannedView,
};

export default tool;
