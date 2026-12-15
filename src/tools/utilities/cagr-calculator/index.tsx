import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CAGR Calculator"} />;
}

export const tool: Tool = {
  id: "cagr-calculator",
  name: "CAGR Calculator",
  category: "utilities",
  description: "CAGR Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cagr-calculator", "cagr", "calculator", "utilities", "cagr calculator"],
  component: PlannedView,
};

export default tool;
