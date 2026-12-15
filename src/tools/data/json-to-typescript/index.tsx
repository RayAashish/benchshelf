import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON to Typescript"} />;
}

export const tool: Tool = {
  id: "json-to-typescript",
  name: "JSON to Typescript",
  category: "data",
  description: "JSON to Typescript is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-to-typescript", "json", "to", "typescript", "data", "json to typescript"],
  component: PlannedView,
};

export default tool;
