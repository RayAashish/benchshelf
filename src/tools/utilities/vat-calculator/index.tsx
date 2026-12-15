import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"VAT / GST / Sales Tax"} />;
}

export const tool: Tool = {
  id: "vat-calculator",
  name: "VAT / GST / Sales Tax",
  category: "utilities",
  description: "VAT / GST / Sales Tax is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["vat-calculator", "vat", "calculator", "utilities", "vat / gst / sales tax"],
  component: PlannedView,
};

export default tool;
