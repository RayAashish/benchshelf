import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Subnet / CIDR Calculator"} />;
}

export const tool: Tool = {
  id: "subnet-calculator",
  name: "Subnet / CIDR Calculator",
  category: "developer",
  description: "Subnet / CIDR Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["subnet-calculator", "subnet", "calculator", "developer", "subnet / cidr calculator"],
  component: PlannedView,
};

export default tool;
