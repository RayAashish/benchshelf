import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Meme Generator"} />;
}

export const tool: Tool = {
  id: "meme-generator",
  name: "Meme Generator",
  category: "images",
  description: "Meme Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["meme-generator", "meme", "generator", "images", "meme generator"],
  component: PlannedView,
};

export default tool;
