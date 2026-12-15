import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Barcode Generator"} />;
}

export const tool: Tool = {
  id: "barcode-generator",
  name: "Barcode Generator",
  category: "utilities",
  description: "Barcode Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["barcode-generator", "barcode", "generator", "utilities", "barcode generator"],
  component: PlannedView,
};

export default tool;
