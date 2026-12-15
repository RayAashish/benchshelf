import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"UPC-A Barcode"} />;
}

export const tool: Tool = {
  id: "upc-barcode",
  name: "UPC-A Barcode",
  category: "utilities",
  description: "UPC-A Barcode is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["upc-barcode", "upc", "barcode", "utilities", "upc-a barcode"],
  component: PlannedView,
};

export default tool;
