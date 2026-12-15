import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Subnet Splitter"} />;
}

export const tool: Tool = {
  id: "cidr-splitter",
  name: "Subnet Splitter",
  category: "developer",
  description: "Subnet Splitter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cidr-splitter", "cidr", "splitter", "developer", "subnet splitter"],
  component: PlannedView,
};

export default tool;
