import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Font Pairing"} />;
}

export const tool: Tool = {
  id: "font-pairing",
  name: "Font Pairing",
  category: "design",
  description: "Font Pairing is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["font-pairing", "font", "pairing", "design", "font pairing"],
  component: PlannedView,
};

export default tool;
