import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Time Zone Converter"} />;
}

export const tool: Tool = {
  id: "timezone-converter",
  name: "Time Zone Converter",
  category: "utilities",
  description: "Time Zone Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["timezone-converter", "timezone", "converter", "utilities", "time zone converter"],
  component: PlannedView,
};

export default tool;
