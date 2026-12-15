import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GCD & LCM Calculator"} />;
}

export const tool: Tool = {
  id: "gcd-lcm",
  name: "GCD & LCM Calculator",
  category: "utilities",
  description: "GCD & LCM Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gcd-lcm", "gcd", "lcm", "utilities", "gcd & lcm calculator"],
  component: PlannedView,
};

export default tool;
