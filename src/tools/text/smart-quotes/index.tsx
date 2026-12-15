import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Smart Quotes"} />;
}

export const tool: Tool = {
  id: "smart-quotes",
  name: "Smart Quotes",
  category: "text",
  description: "Smart Quotes is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["smart-quotes", "smart", "quotes", "text", "smart quotes"],
  component: PlannedView,
};

export default tool;
