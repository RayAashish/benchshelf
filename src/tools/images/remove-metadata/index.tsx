import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Metadata"} />;
}

export const tool: Tool = {
  id: "remove-metadata",
  name: "Remove Metadata",
  category: "images",
  description: "Remove Metadata is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["remove-metadata", "remove", "metadata", "images", "remove metadata"],
  component: PlannedView,
};

export default tool;
