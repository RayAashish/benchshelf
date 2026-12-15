import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Quadratic Equation Solver"} />;
}

export const tool: Tool = {
  id: "quadratic-solver",
  name: "Quadratic Equation Solver",
  category: "utilities",
  description: "Quadratic Equation Solver is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["quadratic-solver", "quadratic", "solver", "utilities", "quadratic equation solver"],
  component: PlannedView,
};

export default tool;
