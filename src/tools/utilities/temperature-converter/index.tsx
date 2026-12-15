import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Temperature Converter"} />;
}

export const tool: Tool = {
  id: "temperature-converter",
  name: "Temperature Converter",
  category: "utilities",
  description: "Temperature Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "temperature-converter",
    "temperature",
    "converter",
    "utilities",
    "temperature converter",
  ],
  component: PlannedView,
};

export default tool;
