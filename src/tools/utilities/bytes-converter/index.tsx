import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Bytes Converter"} />;
}

export const tool: Tool = {
  id: "bytes-converter",
  name: "Bytes Converter",
  category: "utilities",
  description: "Bytes Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bytes-converter", "bytes", "converter", "utilities", "bytes converter"],
  component: PlannedView,
};

export default tool;
