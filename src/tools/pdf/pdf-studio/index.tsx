import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Studio"} />;
}

export const tool: Tool = {
  id: "pdf-studio",
  name: "PDF Studio",
  category: "pdf",
  description: "PDF Studio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-studio", "pdf", "studio", "pdf studio"],
  component: PlannedView,
};

export default tool;
