import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Remove Metadata"} />;
}

export const tool: Tool = {
  id: "pdf-remove-metadata",
  name: "PDF Remove Metadata",
  category: "pdf",
  description: "PDF Remove Metadata is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-remove-metadata", "pdf", "remove", "metadata", "pdf remove metadata"],
  component: PlannedView,
};

export default tool;
