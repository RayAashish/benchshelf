import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Add Date"} />;
}

export const tool: Tool = {
  id: "pdf-add-date",
  name: "PDF Add Date",
  category: "pdf",
  description: "PDF Add Date is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-add-date", "pdf", "add", "date", "pdf add date"],
  component: PlannedView,
};

export default tool;
