import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Timesheet to Invoice"} />;
}

export const tool: Tool = {
  id: "invoice-hours",
  name: "Timesheet to Invoice",
  category: "business",
  description: "Timesheet to Invoice is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["invoice-hours", "invoice", "hours", "business", "timesheet to invoice"],
  component: PlannedView,
};

export default tool;
