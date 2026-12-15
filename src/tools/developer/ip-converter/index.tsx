import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"IP Address Converter"} />;
}

export const tool: Tool = {
  id: "ip-converter",
  name: "IP Address Converter",
  category: "developer",
  description: "IP Address Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ip-converter", "ip", "converter", "developer", "ip address converter"],
  component: PlannedView,
};

export default tool;
