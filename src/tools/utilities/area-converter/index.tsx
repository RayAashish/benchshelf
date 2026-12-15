import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Area Converter"} />;
}

export const tool: Tool = {
  id: "area-converter",
  name: "Area Converter",
  category: "utilities",
  description: "Area Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["area-converter", "area", "converter", "utilities", "area converter"],
  component: PlannedView,
};

export default tool;
