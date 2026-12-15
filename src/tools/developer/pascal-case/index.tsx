import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Pascal Case"} />;
}

export const tool: Tool = {
  id: "pascal-case",
  name: "Pascal Case",
  category: "developer",
  description: "Pascal Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pascal-case", "pascal", "case", "developer", "pascal case"],
  component: PlannedView,
};

export default tool;
