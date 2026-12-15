import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Binaural Beats"} />;
}

export const tool: Tool = {
  id: "binaural-beats",
  name: "Binaural Beats",
  category: "media",
  description: "Binaural Beats is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["binaural-beats", "binaural", "beats", "media", "binaural beats"],
  component: PlannedView,
};

export default tool;
