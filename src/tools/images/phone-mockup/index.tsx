import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Phone Mockup"} />;
}

export const tool: Tool = {
  id: "phone-mockup",
  name: "Phone Mockup",
  category: "images",
  description: "Phone Mockup is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["phone-mockup", "phone", "mockup", "images", "phone mockup"],
  component: PlannedView,
};

export default tool;
