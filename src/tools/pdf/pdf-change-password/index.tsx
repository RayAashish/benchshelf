import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Change Password"} />;
}

export const tool: Tool = {
  id: "pdf-change-password",
  name: "PDF Change Password",
  category: "pdf",
  description: "PDF Change Password is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-change-password", "pdf", "change", "password", "pdf change password"],
  component: PlannedView,
};

export default tool;
