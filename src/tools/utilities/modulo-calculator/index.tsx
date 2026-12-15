import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Modulo Calculator"} />;
}

export const tool: Tool = {
  id: "modulo-calculator",
  name: "Modulo Calculator",
  category: "utilities",
  description: "Modulo Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["modulo-calculator", "modulo", "calculator", "utilities", "modulo calculator"],
  component: PlannedView,
};

export default tool;
