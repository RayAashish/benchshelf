import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Linkedin Banner Image"} />;
}

export const tool: Tool = {
  id: "linkedin-banner-image",
  name: "Linkedin Banner Image",
  category: "social",
  description: "Linkedin Banner Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "linkedin-banner-image",
    "linkedin",
    "banner",
    "image",
    "social",
    "linkedin banner image",
  ],
  component: PlannedView,
};

export default tool;
