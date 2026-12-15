import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Fraction Calculator"} />;
}

export const tool: Tool = {
  id: "fraction-calculator",
  name: "Fraction Calculator",
  category: "utilities",
  description: "Fraction Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["fraction-calculator", "fraction", "calculator", "utilities", "fraction calculator"],
  component: PlannedView,
};

export default tool;
