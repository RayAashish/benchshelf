import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Inspector"} />;
}

export const tool: Tool = {
  id: "pdf-inspector",
  name: "PDF Inspector",
  category: "pdf",
  description: "PDF Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-inspector", "pdf", "inspector", "pdf inspector"],
  component: PlannedView,
};

export default tool;
