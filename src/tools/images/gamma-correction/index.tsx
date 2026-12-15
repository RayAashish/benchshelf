import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Gamma Correction"} />;
}

export const tool: Tool = {
  id: "gamma-correction",
  name: "Gamma Correction",
  category: "images",
  description: "Gamma Correction is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gamma-correction", "gamma", "correction", "images", "gamma correction"],
  component: PlannedView,
};

export default tool;
