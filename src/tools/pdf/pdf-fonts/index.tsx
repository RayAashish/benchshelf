import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Fonts"} />;
}

export const tool: Tool = {
  id: "pdf-fonts",
  name: "PDF Fonts",
  category: "pdf",
  description: "PDF Fonts is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-fonts", "pdf", "fonts", "pdf fonts"],
  component: PlannedView,
};

export default tool;
