import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Axios Code Generator"} />;
}

export const tool: Tool = {
  id: "axios-generator",
  name: "Axios Code Generator",
  category: "developer",
  description: "Axios Code Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["axios-generator", "axios", "generator", "developer", "axios code generator"],
  component: PlannedView,
};

export default tool;
