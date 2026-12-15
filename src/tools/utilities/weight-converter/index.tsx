import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Weight Converter"} />;
}

export const tool: Tool = {
  id: "weight-converter",
  name: "Weight Converter",
  category: "utilities",
  description: "Weight Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["weight-converter", "weight", "converter", "utilities", "weight converter"],
  component: PlannedView,
};

export default tool;
