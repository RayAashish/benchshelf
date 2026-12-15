import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Green Screen Remover"} />;
}

export const tool: Tool = {
  id: "green-screen-remover",
  name: "Green Screen Remover",
  category: "images",
  description: "Green Screen Remover is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "green-screen-remover",
    "green",
    "screen",
    "remover",
    "images",
    "green screen remover",
  ],
  component: PlannedView,
};

export default tool;
