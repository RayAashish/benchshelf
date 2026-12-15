import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Delimiter Converter"} />;
}

export const tool: Tool = {
  id: "csv-delimiter-converter",
  name: "CSV Delimiter Converter",
  category: "data",
  description: "CSV Delimiter Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "csv-delimiter-converter",
    "csv",
    "delimiter",
    "converter",
    "data",
    "csv delimiter converter",
  ],
  component: PlannedView,
};

export default tool;
