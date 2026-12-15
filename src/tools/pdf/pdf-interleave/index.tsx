import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Interleave"} />;
}

export const tool: Tool = {
  id: "pdf-interleave",
  name: "PDF Interleave",
  category: "pdf",
  description: "PDF Interleave is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-interleave", "pdf", "interleave", "pdf interleave"],
  component: PlannedView,
};

export default tool;
