import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Binary Converter"} />;
}

export const tool: Tool = {
  id: "binary-converter",
  name: "Binary Converter",
  category: "developer",
  description: "Binary Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["binary-converter", "binary", "converter", "developer", "binary converter"],
  component: PlannedView,
};

export default tool;
