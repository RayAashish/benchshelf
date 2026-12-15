import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Contact Sheet"} />;
}

export const tool: Tool = {
  id: "contact-sheet",
  name: "Contact Sheet",
  category: "images",
  description: "Contact Sheet is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["contact-sheet", "contact", "sheet", "images", "contact sheet"],
  component: PlannedView,
};

export default tool;
