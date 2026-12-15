import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Number to Words"} />;
}

export const tool: Tool = {
  id: "number-to-words",
  name: "Number to Words",
  category: "utilities",
  description: "Number to Words is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["number-to-words", "number", "to", "words", "utilities", "number to words"],
  component: PlannedView,
};

export default tool;
