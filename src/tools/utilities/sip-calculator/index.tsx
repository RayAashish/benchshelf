import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SIP Calculator"} />;
}

export const tool: Tool = {
  id: "sip-calculator",
  name: "SIP Calculator",
  category: "utilities",
  description: "SIP Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sip-calculator", "sip", "calculator", "utilities", "sip calculator"],
  component: PlannedView,
};

export default tool;
