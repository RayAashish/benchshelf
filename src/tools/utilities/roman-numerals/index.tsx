import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Roman Numeral Converter"} />;
}

export const tool: Tool = {
  id: "roman-numerals",
  name: "Roman Numeral Converter",
  category: "utilities",
  description: "Roman Numeral Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["roman-numerals", "roman", "numerals", "utilities", "roman numeral converter"],
  component: PlannedView,
};

export default tool;
