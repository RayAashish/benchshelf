import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Extra Spaces"} />;
}

export const tool: Tool = {
  id: "remove-extra-spaces",
  name: "Remove Extra Spaces",
  category: "text",
  description: "Remove Extra Spaces is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["remove-extra-spaces", "remove", "extra", "spaces", "text", "remove extra spaces"],
  component: PlannedView,
};

export default tool;
