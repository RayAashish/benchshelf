import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Loan Calculator"} />;
}

export const tool: Tool = {
  id: "loan-calculator",
  name: "Loan Calculator",
  category: "utilities",
  description: "Loan Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["loan-calculator", "loan", "calculator", "utilities", "loan calculator"],
  component: PlannedView,
};

export default tool;
