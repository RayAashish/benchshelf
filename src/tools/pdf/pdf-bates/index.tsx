import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Bates"} />;
}

export const tool: Tool = {
  id: "pdf-bates",
  name: "PDF Bates",
  category: "pdf",
  description: "PDF Bates is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-bates", "pdf", "bates", "pdf bates"],
  component: PlannedView,
};

export default tool;
