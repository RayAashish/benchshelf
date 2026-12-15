import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Prime Number Checker"} />;
}

export const tool: Tool = {
  id: "prime-checker",
  name: "Prime Number Checker",
  category: "utilities",
  description: "Prime Number Checker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["prime-checker", "prime", "checker", "utilities", "prime number checker"],
  component: PlannedView,
};

export default tool;
