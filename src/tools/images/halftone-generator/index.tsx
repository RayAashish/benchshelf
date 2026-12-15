import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Halftone Generator"} />;
}

export const tool: Tool = {
  id: "halftone-generator",
  name: "Halftone Generator",
  category: "images",
  description: "Halftone Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["halftone-generator", "halftone", "generator", "images", "halftone generator"],
  component: PlannedView,
};

export default tool;
