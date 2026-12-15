import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Cron Expression Helper"} />;
}

export const tool: Tool = {
  id: "cron-helper",
  name: "Cron Expression Helper",
  category: "developer",
  description: "Cron Expression Helper is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cron-helper", "cron", "helper", "developer", "cron expression helper"],
  component: PlannedView,
};

export default tool;
