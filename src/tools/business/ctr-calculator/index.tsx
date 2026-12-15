import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CTR Calculator"} />;
}

export const tool: Tool = {
  id: "ctr-calculator",
  name: "CTR Calculator",
  category: "business",
  description: "CTR Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ctr-calculator", "ctr", "calculator", "business", "ctr calculator"],
  component: PlannedView,
};

export default tool;
