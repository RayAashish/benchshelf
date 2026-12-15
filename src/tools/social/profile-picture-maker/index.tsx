import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Profile Picture Maker"} />;
}

export const tool: Tool = {
  id: "profile-picture-maker",
  name: "Profile Picture Maker",
  category: "social",
  description: "Profile Picture Maker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "profile-picture-maker",
    "profile",
    "picture",
    "maker",
    "social",
    "profile picture maker",
  ],
  component: PlannedView,
};

export default tool;
