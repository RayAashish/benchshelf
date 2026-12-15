import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GIF Maker Media"} />;
}

export const tool: Tool = {
  id: "gif-maker-media",
  name: "GIF Maker Media",
  category: "media",
  description: "GIF Maker Media is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "gif-maker",
  keywords: ["gif-maker-media", "gif", "maker", "media", "gif maker media"],
  component: PlannedView,
};

export default tool;
