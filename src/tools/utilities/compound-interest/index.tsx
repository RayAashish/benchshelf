import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Compound Interest"} />;
}

export const tool: Tool = {
  id: "compound-interest",
  name: "Compound Interest",
  category: "utilities",
  description: "Compound Interest is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["compound-interest", "compound", "interest", "utilities", "compound interest"],
  component: PlannedView,
};

export default tool;
