import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Restrict"} />;
}

export const tool: Tool = {
  id: "pdf-restrict",
  name: "PDF Restrict",
  category: "pdf",
  description: "PDF Restrict is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-restrict", "pdf", "restrict", "pdf restrict"],
  component: PlannedView,
};

export default tool;
