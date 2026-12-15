import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Phone Numbers"} />;
}

export const tool: Tool = {
  id: "extract-phone-numbers",
  name: "Extract Phone Numbers",
  category: "text",
  description: "Extract Phone Numbers is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "extract-phone-numbers",
    "extract",
    "phone",
    "numbers",
    "text",
    "extract phone numbers",
  ],
  component: PlannedView,
};

export default tool;
