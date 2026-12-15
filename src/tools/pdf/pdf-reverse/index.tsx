import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Reverse PDF Pages"} />;
}

export const tool: Tool = {
  id: "pdf-reverse",
  name: "Reverse PDF Pages",
  category: "pdf",
  description: "Reverse PDF Pages is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-reverse", "pdf", "reverse", "reverse pdf pages"],
  component: PlannedView,
};

export default tool;
