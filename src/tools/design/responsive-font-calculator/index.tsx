import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Responsive Font Calculator"} />;
}

export const tool: Tool = {
  id: "responsive-font-calculator",
  name: "Responsive Font Calculator",
  category: "design",
  description: "Responsive Font Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "responsive-font-calculator",
    "responsive",
    "font",
    "calculator",
    "design",
    "responsive font calculator",
  ],
  component: PlannedView,
};

export default tool;
