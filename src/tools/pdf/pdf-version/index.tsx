import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Version"} />;
}

export const tool: Tool = {
  id: "pdf-version",
  name: "PDF Version",
  category: "pdf",
  description: "PDF Version is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-version", "pdf", "version", "pdf version"],
  component: PlannedView,
};

export default tool;
