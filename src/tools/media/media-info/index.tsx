import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Media Inspector"} />;
}

export const tool: Tool = {
  id: "media-info",
  name: "Media Inspector",
  category: "media",
  description: "Media Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["media-info", "media", "info", "media inspector"],
  component: PlannedView,
};

export default tool;
