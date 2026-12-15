import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Receipt Generator"} />;
}

export const tool: Tool = {
  id: "receipt-generator",
  name: "Receipt Generator",
  category: "business",
  description: "Receipt Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["receipt-generator", "receipt", "generator", "business", "receipt generator"],
  component: PlannedView,
};

export default tool;
