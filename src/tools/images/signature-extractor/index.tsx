import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Signature Extractor"} />;
}

export const tool: Tool = {
  id: "signature-extractor",
  name: "Signature Extractor",
  category: "images",
  description: "Signature Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["signature-extractor", "signature", "extractor", "images", "signature extractor"],
  component: PlannedView,
};

export default tool;
