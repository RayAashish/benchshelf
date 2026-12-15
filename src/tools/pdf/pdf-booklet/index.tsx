import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Booklet"} />;
}

export const tool: Tool = {
  id: "pdf-booklet",
  name: "PDF Booklet",
  category: "pdf",
  description: "PDF Booklet is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-booklet", "pdf", "booklet", "pdf booklet"],
  component: PlannedView,
};

export default tool;
