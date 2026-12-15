import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Credit Note"} />;
}

export const tool: Tool = {
  id: "credit-note",
  name: "Credit Note",
  category: "business",
  description: "Credit Note is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["credit-note", "credit", "note", "business", "credit note"],
  component: PlannedView,
};

export default tool;
