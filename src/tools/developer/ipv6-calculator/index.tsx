import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"IPv6 Calculator"} />;
}

export const tool: Tool = {
  id: "ipv6-calculator",
  name: "IPv6 Calculator",
  category: "developer",
  description: "IPv6 Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ipv6-calculator", "ipv6", "calculator", "developer", "ipv6 calculator"],
  component: PlannedView,
};

export default tool;
