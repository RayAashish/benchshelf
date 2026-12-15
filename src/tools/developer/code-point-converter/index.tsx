import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Code Point Converter"} />;
}

export const tool: Tool = {
  id: "code-point-converter",
  name: "Code Point Converter",
  category: "developer",
  description: "Code Point Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "code-point-converter",
    "code",
    "point",
    "converter",
    "developer",
    "code point converter",
  ],
  component: PlannedView,
};

export default tool;
