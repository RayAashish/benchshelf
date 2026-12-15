import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF To WebP"} />;
}

export const tool: Tool = {
  id: "pdf-to-webp",
  name: "PDF To WebP",
  category: "pdf",
  description: "PDF To WebP is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-to-webp", "pdf", "to", "webp", "pdf to webp"],
  component: PlannedView,
};

export default tool;
