import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Images"} />;
}

export const tool: Tool = {
  id: "pdf-images",
  name: "PDF Images",
  category: "images",
  description: "PDF Images is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "pdf-to-images",
  keywords: ["pdf-images", "pdf", "images", "pdf images"],
  component: PlannedView,
};

export default tool;
