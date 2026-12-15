import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ASCII Converter"} />;
}

export const tool: Tool = {
  id: "ascii-converter",
  name: "ASCII Converter",
  category: "developer",
  description: "ASCII Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ascii-converter", "ascii", "converter", "developer", "ascii converter"],
  component: PlannedView,
};

export default tool;
