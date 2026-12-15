import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Proforma Invoice"} />;
}

export const tool: Tool = {
  id: "proforma-invoice",
  name: "Proforma Invoice",
  category: "business",
  description: "Proforma Invoice is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["proforma-invoice", "proforma", "invoice", "business", "proforma invoice"],
  component: PlannedView,
};

export default tool;
