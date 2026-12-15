import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Lorem Ipsum Generator"} />;
}

export const tool: Tool = {
  id: "lorem-ipsum",
  name: "Lorem Ipsum Generator",
  category: "text",
  description: "Lorem Ipsum Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["lorem-ipsum", "lorem", "ipsum", "text", "lorem ipsum generator"],
  component: PlannedView,
};

export default tool;
