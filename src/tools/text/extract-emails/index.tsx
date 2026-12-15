import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Emails"} />;
}

export const tool: Tool = {
  id: "extract-emails",
  name: "Extract Emails",
  category: "text",
  description: "Extract Emails is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["extract-emails", "extract", "emails", "text", "extract emails"],
  component: PlannedView,
};

export default tool;
