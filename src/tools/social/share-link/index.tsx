import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Share Link Generator"} />;
}

export const tool: Tool = {
  id: "share-link",
  name: "Share Link Generator",
  category: "social",
  description: "Share Link Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["share-link", "share", "link", "social", "share link generator"],
  component: PlannedView,
};

export default tool;
