import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Length Converter"} />;
}

export const tool: Tool = {
  id: "length-converter",
  name: "Length Converter",
  category: "utilities",
  description: "Length Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["length-converter", "length", "converter", "utilities", "length converter"],
  component: PlannedView,
};

export default tool;
