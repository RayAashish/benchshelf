import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"IP Range to CIDR"} />;
}

export const tool: Tool = {
  id: "ip-range-to-cidr",
  name: "IP Range to CIDR",
  category: "developer",
  description: "IP Range to CIDR is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ip-range-to-cidr", "ip", "range", "to", "cidr", "developer", "ip range to cidr"],
  component: PlannedView,
};

export default tool;
