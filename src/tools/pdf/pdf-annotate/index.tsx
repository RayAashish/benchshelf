import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Annotate"} />;
}

export const tool: Tool = {
  id: "pdf-annotate",
  name: "PDF Annotate",
  category: "pdf",
  description: "PDF Annotate is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-annotate", "pdf", "annotate", "pdf annotate"],
  component: PlannedView,
};

export default tool;
