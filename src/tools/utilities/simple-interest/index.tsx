import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Simple Interest"} />;
}

export const tool: Tool = {
  id: "simple-interest",
  name: "Simple Interest",
  category: "utilities",
  description: "Simple Interest is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["simple-interest", "simple", "interest", "utilities", "simple interest"],
  component: PlannedView,
};

export default tool;
