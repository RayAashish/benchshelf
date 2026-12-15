import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF N Up"} />;
}

export const tool: Tool = {
  id: "pdf-n-up",
  name: "PDF N Up",
  category: "pdf",
  description: "PDF N Up is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-n-up", "pdf", "n", "up", "pdf n up"],
  component: PlannedView,
};

export default tool;
