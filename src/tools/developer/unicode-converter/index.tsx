import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Unicode Converter"} />;
}

export const tool: Tool = {
  id: "unicode-converter",
  name: "Unicode Converter",
  category: "developer",
  description: "Unicode Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["unicode-converter", "unicode", "converter", "developer", "unicode converter"],
  component: PlannedView,
};

export default tool;
