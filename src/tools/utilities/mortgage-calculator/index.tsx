import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mortgage Calculator"} />;
}

export const tool: Tool = {
  id: "mortgage-calculator",
  name: "Mortgage Calculator",
  category: "utilities",
  description: "Mortgage Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mortgage-calculator", "mortgage", "calculator", "utilities", "mortgage calculator"],
  component: PlannedView,
};

export default tool;
