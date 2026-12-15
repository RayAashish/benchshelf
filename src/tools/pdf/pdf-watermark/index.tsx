import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Watermark"} />;
}

export const tool: Tool = {
  id: "pdf-watermark",
  name: "PDF Watermark",
  category: "pdf",
  description: "PDF Watermark is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-watermark", "pdf", "watermark", "pdf watermark"],
  component: PlannedView,
};

export default tool;
