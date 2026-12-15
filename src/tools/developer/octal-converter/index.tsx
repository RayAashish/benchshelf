import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Octal Converter"} />;
}

export const tool: Tool = {
  id: "octal-converter",
  name: "Octal Converter",
  category: "developer",
  description: "Octal Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["octal-converter", "octal", "converter", "developer", "octal converter"],
  component: PlannedView,
};

export default tool;
