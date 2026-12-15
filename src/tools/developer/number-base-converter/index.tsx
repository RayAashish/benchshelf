import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Number Base Converter"} />;
}

export const tool: Tool = {
  id: "number-base-converter",
  name: "Number Base Converter",
  category: "developer",
  description: "Number Base Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "number-base-converter",
    "number",
    "base",
    "converter",
    "developer",
    "number base converter",
  ],
  component: PlannedView,
};

export default tool;
