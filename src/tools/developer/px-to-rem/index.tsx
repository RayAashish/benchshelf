import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"px ⇄ rem / em Converter"} />;
}

export const tool: Tool = {
  id: "px-to-rem",
  name: "px ⇄ rem / em Converter",
  category: "developer",
  description: "px ⇄ rem / em Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["px-to-rem", "px", "to", "rem", "developer", "px ⇄ rem / em converter"],
  component: PlannedView,
};

export default tool;
