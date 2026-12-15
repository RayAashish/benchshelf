import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Volume Converter"} />;
}

export const tool: Tool = {
  id: "volume-converter",
  name: "Volume Converter",
  category: "utilities",
  description: "Volume Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["volume-converter", "volume", "converter", "utilities", "volume converter"],
  component: PlannedView,
};

export default tool;
