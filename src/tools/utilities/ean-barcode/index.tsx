import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"EAN-13 Barcode"} />;
}

export const tool: Tool = {
  id: "ean-barcode",
  name: "EAN-13 Barcode",
  category: "utilities",
  description: "EAN-13 Barcode is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ean-barcode", "ean", "barcode", "utilities", "ean-13 barcode"],
  component: PlannedView,
};

export default tool;
