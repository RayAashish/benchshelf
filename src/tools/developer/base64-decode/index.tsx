import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Base64 Decode"} />;
}

export const tool: Tool = {
  id: "base64-decode",
  name: "Base64 Decode",
  category: "developer",
  description: "Base64 Decode is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "base64",
  keywords: ["base64-decode", "base64", "decode", "developer", "base64 decode"],
  component: PlannedView,
};

export default tool;
