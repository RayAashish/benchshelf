import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Extract"} />;
}

export const tool: Tool = {
  id: "pdf-extract",
  name: "PDF Extract",
  category: "pdf",
  description: "PDF Extract is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-extract", "pdf", "extract", "pdf extract"],
  component: PlannedView,
};

export default tool;
