import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Timestamp Converter (Developer)"} />;
}

export const tool: Tool = {
  id: "timestamp-converter",
  name: "Timestamp Converter (Developer)",
  category: "developer",
  description: "Timestamp Converter (Developer) is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "timestamp",
  keywords: [
    "timestamp-converter",
    "timestamp",
    "converter",
    "developer",
    "timestamp converter (developer)",
  ],
  component: PlannedView,
};

export default tool;
