import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Studio"} />;
}

export const tool: Tool = {
  id: "csv-studio",
  name: "CSV Studio",
  category: "data",
  description: "CSV Studio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-studio", "csv", "studio", "data", "csv studio"],
  component: PlannedView,
};

export default tool;
