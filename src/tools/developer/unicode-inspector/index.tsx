import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Unicode Inspector"} />;
}

export const tool: Tool = {
  id: "unicode-inspector",
  name: "Unicode Inspector",
  category: "developer",
  description: "Unicode Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["unicode-inspector", "unicode", "inspector", "developer", "unicode inspector"],
  component: PlannedView,
};

export default tool;
