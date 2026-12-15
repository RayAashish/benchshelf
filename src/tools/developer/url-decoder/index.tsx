import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"URL Decoder"} />;
}

export const tool: Tool = {
  id: "url-decoder",
  name: "URL Decoder",
  category: "developer",
  description: "URL Decoder is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "url-codec",
  keywords: ["url-decoder", "url", "decoder", "developer", "url decoder"],
  component: PlannedView,
};

export default tool;
