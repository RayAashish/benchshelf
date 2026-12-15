import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Preview"} />;
}

export const tool: Tool = {
  id: "csv-preview",
  name: "CSV Preview",
  category: "data",
  description: "CSV Preview is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-preview", "csv", "preview", "data", "csv preview"],
  component: PlannedView,
};

export default tool;
